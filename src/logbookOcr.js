const TESSERACT_ESM = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.esm.min.js';
const PDFJS_ESM = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';

// The owner block sits on the right side of a Kenyan log book.
const OWNER_BOX = [0.45, 0.4, 0.97, 0.56];

// Ways to clean the name line before reading it again. The name is used only
// when every way gives the same reading. Otherwise the field stays empty.
const NAME_PASSES = [
  { threshold: 95, minArea: 0.11, maxDot: 0.07 },
  { threshold: 105, minArea: 0.16, maxDot: 0.07 },
  { threshold: 115, minArea: 0.16, maxDot: 0.09 },
];

const NOT_NAMES = new Set([
  'REPUBLIC', 'KENYA', 'GOVERNMENT', 'TRAFFIC', 'CERTIFICATE', 'REGISTRATION',
  'IMPORTANT', 'OWNER', 'OWNERS', 'REGISTERED', 'VEHICLE', 'VEHICLES',
  'INSURANCE', 'ADDRESS', 'SIGNATURE', 'OFFICIAL', 'PARTICULARS', 'TRANSFER',
  'SALOON', 'PETROL', 'DIESEL', 'WHITE', 'NAIROBI', 'MOMBASA', 'KISUMU',
]);

function isPdf(file) {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width));
  canvas.height = Math.max(1, Math.ceil(height));
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

async function pdfToCanvases(file) {
  const pdfjsLib = await import(/* @vite-ignore */ PDFJS_ESM);
  pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  try {
    const page = await pdf.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });

    const scale = Math.min(3, Math.max(1.5, 1800 / Math.max(1, baseViewport.width)));
    const viewport = page.getViewport({ scale });
    const full = makeCanvas(viewport.width, viewport.height);
    await page.render({ canvasContext: full.context, viewport }).promise;

    // Render the owner block again at a bigger scale, so small names read better.
    const width = baseViewport.width;
    const height = baseViewport.height;
    const rect = [width * OWNER_BOX[0], height * OWNER_BOX[1], width * OWNER_BOX[2], height * OWNER_BOX[3]];
    const cropScale = Math.min(10, Math.max(4, 2800 / Math.max(1, rect[2] - rect[0])));
    const crop = makeCanvas((rect[2] - rect[0]) * cropScale, (rect[3] - rect[1]) * cropScale);
    crop.context.translate(-rect[0] * cropScale, -rect[1] * cropScale);
    await page.render({ canvasContext: crop.context, viewport: page.getViewport({ scale: cropScale }) }).promise;

    return { full: full.canvas, owner: crop.canvas };
  } finally {
    await pdf.destroy();
  }
}

async function imageToCanvases(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const width = bitmap.width;
    const height = bitmap.height;
    const full = makeCanvas(width, height);
    full.context.drawImage(bitmap, 0, 0);

    const rect = [width * OWNER_BOX[0], height * OWNER_BOX[1], width * OWNER_BOX[2], height * OWNER_BOX[3]];
    const cropScale = Math.min(8, Math.max(1, 2400 / Math.max(1, rect[2] - rect[0])));
    const crop = makeCanvas((rect[2] - rect[0]) * cropScale, (rect[3] - rect[1]) * cropScale);
    crop.context.drawImage(
      bitmap,
      rect[0], rect[1], rect[2] - rect[0], rect[3] - rect[1],
      0, 0, crop.canvas.width, crop.canvas.height,
    );
    return { full: full.canvas, owner: crop.canvas };
  } finally {
    if (typeof bitmap.close === 'function') bitmap.close();
  }
}

function dropPinLines(text) {
  return String(text || '')
    .split('\n')
    .filter((line) => !/^\W*pi[a-z]\b/i.test(line.trim()))
    .join('\n');
}

// Remove every owner name that OCR read. A wrong name is worse than no name.
// A short "Box No." line stops the parser from taking the next line as a name.
function blankNameValues(text) {
  const lines = String(text || '').split('\n');
  const out = [];
  for (const line of lines) {
    const match = /\bN?ame\b\s*:?/i.exec(line);
    if (match) {
      out.push(line.slice(0, match.index + match[0].length));
      out.push('Box No.');
    } else {
      out.push(line);
    }
  }
  return out.join('\n');
}

// Mark ink pixels (dark in all colour channels) so the coloured watermark drops out.
function binarize(image, threshold) {
  const { data, width, height } = image;
  const mask = new Uint8Array(width * height);
  for (let i = 0, p = 0; i < data.length; i += 4, p += 1) {
    const darkest = Math.max(data[i], data[i + 1], data[i + 2]);
    if (darkest < threshold) mask[p] = 1;
  }
  return mask;
}

// Remove small dots (stamp marks and scan noise) and keep the letter strokes.
function despeckle(mask, width, height, minArea, maxDot) {
  const out = new Uint8Array(width * height);
  const seen = new Uint8Array(width * height);
  const stack = [];
  for (let start = 0; start < mask.length; start += 1) {
    if (!mask[start] || seen[start]) continue;
    stack.length = 0;
    stack.push(start);
    seen[start] = 1;
    const pixels = [];
    let minX = width;
    let maxX = 0;
    let minY = height;
    let maxY = 0;
    while (stack.length) {
      const p = stack.pop();
      pixels.push(p);
      const x = p % width;
      const y = (p - x) / width;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const q = ny * width + nx;
          if (mask[q] && !seen[q]) {
            seen[q] = 1;
            stack.push(q);
          }
        }
      }
    }
    const componentWidth = maxX - minX + 1;
    const componentHeight = maxY - minY + 1;
    if (pixels.length < minArea) continue;
    if (componentWidth <= maxDot && componentHeight <= maxDot) continue;
    for (const p of pixels) out[p] = 1;
  }
  return out;
}

function maskToPixels(mask, width, height, pad) {
  const outWidth = width + pad * 2;
  const outHeight = height + pad * 2;
  const data = new Uint8ClampedArray(outWidth * outHeight * 4);
  data.fill(255);
  for (let p = 0; p < mask.length; p += 1) {
    if (!mask[p]) continue;
    const x = (p % width) + pad;
    const y = Math.floor(p / width) + pad;
    const i = (y * outWidth + x) * 4;
    data[i] = 0;
    data[i + 1] = 0;
    data[i + 2] = 0;
    data[i + 3] = 255;
  }
  return { data, width: outWidth, height: outHeight };
}

export function buildNameImages(image, labelHeight) {
  return NAME_PASSES.map((pass) => {
    const minArea = Math.max(9, Math.round((labelHeight * pass.minArea) ** 2));
    const maxDot = Math.max(2, Math.round(labelHeight * pass.maxDot));
    const mask = despeckle(binarize(image, pass.threshold), image.width, image.height, minArea, maxDot);
    return maskToPixels(mask, image.width, image.height, Math.round(image.height * 0.15));
  });
}

export function cleanNameReading(text) {
  return String(text || '')
    .toUpperCase()
    .replace(/[^A-Z'&\- ]+/g, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^['&\-]+|['&\-]+$/g, ''))
    .filter(Boolean);
}

export function isPlausibleName(words) {
  if (words.length < 2 || words.length > 6) return false;
  if (!words.every((word) => word.length >= 2 && word.length <= 20 && !NOT_NAMES.has(word))) return false;
  return words.join('').length >= 5;
}

function pixelsToCanvas(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d');
  context.putImageData(new ImageData(image.data, image.width, image.height), 0, 0);
  return canvas;
}

async function readOwnerName(canvas, blocks, worker) {
  const lines = (blocks || []).flatMap((block) => (block.paragraphs || []).flatMap((paragraph) => paragraph.lines || []));
  let label = null;
  for (const line of lines) {
    const found = (line.words || []).find((word) => /^n?ame\b/i.test(String(word.text || '').trim()));
    if (found) {
      label = found;
      break;
    }
  }
  if (!label || !label.bbox) return '';

  const labelHeight = Math.max(8, label.bbox.y1 - label.bbox.y0);
  const padY = Math.round(labelHeight * 0.4);
  const y0 = Math.max(0, Math.round(label.bbox.y0 - padY));
  const y1 = Math.min(canvas.height, Math.round(label.bbox.y1 + padY));
  const x0 = Math.max(0, Math.min(canvas.width - 1, Math.round(label.bbox.x1 + labelHeight * 0.1)));
  const x1 = Math.min(canvas.width, Math.round(canvas.width * 0.98));
  const width = x1 - x0;
  const height = y1 - y0;
  if (width < labelHeight * 2 || height < labelHeight) return '';

  const image = canvas.getContext('2d').getImageData(x0, y0, width, height);
  const images = buildNameImages(image, labelHeight);
  const readings = [];
  await worker.setParameters({ tessedit_pageseg_mode: '7' });
  for (const variant of images) {
    const { data } = await worker.recognize(pixelsToCanvas(variant));
    const confidence = Number(data.confidence) || 0;
    const words = cleanNameReading(data.text);
    if (confidence < 45 || !isPlausibleName(words)) return '';
    readings.push(words.join(' '));
  }
  if (readings.length !== images.length) return '';
  if (readings.some((reading) => reading !== readings[0])) return '';
  return readings[0];
}

export async function readLogBookText(file) {
  const canvases = isPdf(file) ? await pdfToCanvases(file) : await imageToCanvases(file);
  const tesseract = await import(/* @vite-ignore */ TESSERACT_ESM);
  // The CDN ESM build exposes createWorker on the default export.
  const createWorker = tesseract.createWorker || tesseract.default?.createWorker;
  if (typeof createWorker !== 'function') throw new Error('Log book reader could not load.');
  const worker = await createWorker('eng');
  try {
    const { data } = await worker.recognize(canvases.full);
    const fullText = blankNameValues(data.text || '');
    let ownerText = '';
    let ownerName = '';
    try {
      const { data: ownerData } = await worker.recognize(canvases.owner, {}, { text: true, blocks: true });
      ownerText = blankNameValues(dropPinLines(ownerData.text || '').trim());
      ownerName = await readOwnerName(canvases.owner, ownerData.blocks, worker);
    } catch {
      ownerText = '';
      ownerName = '';
    }
    if (ownerName) ownerText = `${ownerText}\nName: ${ownerName}`.trim();
    if (!ownerText) return fullText;
    // Put the owner text before the "Important" footer, so the footer cannot win.
    const footer = fullText.search(/\bImportant\b/i);
    if (footer > 0) return `${fullText.slice(0, footer)}\n${ownerText}\n${fullText.slice(footer)}`;
    return `${fullText}\n${ownerText}`;
  } finally {
    await worker.terminate();
  }
}
