const TESSERACT_ESM = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.esm.min.js';
const PDFJS_ESM = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';

function isPdf(file) {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
}

async function pdfFirstPageToCanvas(file) {
  const pdfjsLib = await import(/* @vite-ignore */ PDFJS_ESM);
  pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  try {
    const page = await pdf.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });
    const scale = Math.min(3, Math.max(1.5, 1800 / Math.max(1, baseViewport.width)));
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext('2d');
    await page.render({ canvasContext: context, viewport }).promise;
    return canvas;
  } finally {
    await pdf.destroy();
  }
}

export async function readLogBookText(file) {
  const image = isPdf(file) ? await pdfFirstPageToCanvas(file) : file;
  const tesseract = await import(/* @vite-ignore */ TESSERACT_ESM);
  // The CDN ESM build exposes createWorker on the default export.
  const createWorker = tesseract.createWorker || tesseract.default?.createWorker;
  if (typeof createWorker !== 'function') throw new Error('Log book reader could not load.');
  const worker = await createWorker('eng');
  try {
    const { data } = await worker.recognize(image);
    return data.text || '';
  } finally {
    await worker.terminate();
  }
}
