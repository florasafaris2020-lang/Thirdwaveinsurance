import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 3000);
const distPath = path.join(__dirname, 'dist');
const runtimePath = path.join(__dirname, '.arena', 'insurance-applications');
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
);
fs.mkdirSync(runtimePath, { recursive: true });

app.disable('x-powered-by');
app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (!origin || allowedOrigins.size === 0) return next();
  if (!allowedOrigins.has(origin)) return res.status(403).json({ ok: false, error: 'Origin not allowed.' });

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }
  return next();
});
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => res.status(200).json({ ok: true }));

const allowedExtensions = new Set(['.pdf', '.jpg', '.jpeg', '.png']);
const storage = multer.diskStorage({
  destination(req, file, callback) {
    const destination = path.join(runtimePath, req.applicationId);
    fs.mkdirSync(destination, { recursive: true });
    callback(null, destination);
  },
  filename(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${crypto.randomBytes(8).toString('hex')}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 4 },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    const validType = ['application/pdf', 'image/jpeg', 'image/png'].includes(file.mimetype);
    callback(validType && allowedExtensions.has(extension) ? null : new Error('Please upload PDF, JPG, JPEG, or PNG files only.'), validType && allowedExtensions.has(extension));
  },
});

const documentFields = [
  { name: 'id_card', maxCount: 1 },
  { name: 'log_book', maxCount: 1 },
  { name: 'kra_pin', maxCount: 1 },
  { name: 'vehicle_front_photo', maxCount: 1 },
];

app.post('/api/insurance-applications', (req, res, next) => {
  req.applicationId = crypto.randomBytes(6).toString('hex');
  next();
}, upload.fields(documentFields), (req, res) => {
  const requiredFiles = ['id_card', 'log_book', 'kra_pin'];
  const missing = requiredFiles.filter((field) => !req.files?.[field]?.length);
  if (missing.length) {
    return res.status(400).json({ ok: false, error: 'Please attach the ID Card, Log Book, and KRA PIN Certificate.' });
  }

  let quoteDetails = {};
  try {
    quoteDetails = req.body.quote_details ? JSON.parse(req.body.quote_details) : {};
  } catch {
    return res.status(400).json({ ok: false, error: 'The quote details could not be read. Please try again.' });
  }

  const applicationId = req.applicationId;
  const reference = `3W-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${applicationId.slice(0, 6).toUpperCase()}`;
  const files = Object.fromEntries(
    Object.entries(req.files || {}).map(([field, uploaded]) => [field, uploaded.map((file) => ({
      field,
      originalName: path.basename(file.originalname),
      storedName: file.filename,
      size: file.size,
      mimeType: file.mimetype,
    }))]),
  );
  const record = {
    applicationId,
    reference,
    createdAt: new Date().toISOString(),
    quoteDetails,
    fields: req.body,
    files,
  };
  fs.writeFileSync(path.join(runtimePath, applicationId, 'metadata.json'), JSON.stringify(record, null, 2));
  return res.status(201).json({ ok: true, applicationId, reference });
});

app.use('/api', (req, res) => res.status(404).json({ ok: false, error: 'API route not found.' }));
app.use(express.static(distPath, {
  maxAge: '1h',
  setHeaders(res, filePath) {
    if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache');
  },
}));
app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ ok: false, error: 'Each document must be 5 MB or smaller.' });
  }
  if (error) return res.status(400).json({ ok: false, error: error.message || 'The application could not be saved.' });
  return next(error);
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Third Wave Insurance comparison listening on 0.0.0.0:${port}`);
});
