const TESSERACT_ESM = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.esm.min.js';
const PDFJS_ESM = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';

// The owner block sits on the right side of a Kenyan log book.
const OWNER_BOX = [0.45, 0.4, 0.97, 0.56];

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
    const cropScale = Math.min(10, Math.max(4, 2100 / Math.max(1, rect[2] - rect[0])));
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
    const cropScale = Math.min(8, Math.max(1, 2100 / Math.max(1, rect[2] - rect[0])));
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

export async function readLogBookText(file) {
  const canvases = isPdf(file) ? await pdfToCanvases(file) : await imageToCanvases(file);
  const tesseract = await import(/* @vite-ignore */ TESSERACT_ESM);
  // The CDN ESM build exposes createWorker on the default export.
  const createWorker = tesseract.createWorker || tesseract.default?.createWorker;
  if (typeof createWorker !== 'function') throw new Error('Log book reader could not load.');
  const worker = await createWorker('eng');
  try {
    const { data } = await worker.recognize(canvases.full);
    const text = data.text || '';
    let ownerText = '';
    try {
      const { data: ownerData } = await worker.recognize(canvases.owner);
      ownerText = dropPinLines(ownerData.text || '').trim();
    } catch {
      ownerText = '';
    }
    if (!ownerText) return text;
    // Put the owner text before the "Important" footer, so the footer cannot win.
    const footer = text.search(/\bImportant\b/i);
    if (footer > 0) return `${text.slice(0, footer)}\n${ownerText}\n${text.slice(footer)}`;
    return `${text}\n${ownerText}`;
  } finally {
    await worker.terminate();
  }
}
