const BUCKET = 'insurance-documents';
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_TOTAL_BYTES = 21 * 1024 * 1024;
const MAX_FIELDS = 80;
const MAX_FIELD_LENGTH = 20000;
const REQUIRED_FILES = ['id_card', 'log_book', 'kra_pin'];
const ALLOWED_FILE_FIELDS = new Set([...REQUIRED_FILES, 'vehicle_front_photo']);
const DEFAULT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/xgaylqeg';
const DEFAULT_ALLOWED_ORIGINS = [
  'https://florasafaris2020-lang.github.io',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
];

type CorsHeaders = Record<string, string>;
type DetectedType = { extension: string; mimeType: string };
type ValidatedFile = {
  field: string;
  originalName: string;
  size: number;
  mimeType: string;
  extension: string;
  bytes: Uint8Array;
};

function allowedOrigins(): string[] {
  const configured = Deno.env.get('ALLOWED_ORIGINS');
  if (!configured) return DEFAULT_ALLOWED_ORIGINS;
  return configured.split(',').map((value) => value.trim()).filter(Boolean);
}

function isOriginAllowed(origin: string): boolean {
  const allowed = allowedOrigins();
  return allowed.includes('*') || allowed.includes(origin);
}

function corsHeaders(origin: string | null): CorsHeaders {
  const headers: CorsHeaders = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (origin && isOriginAllowed(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}

function jsonResponse(body: Record<string, unknown>, status: number, cors: CorsHeaders): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...cors,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function cleanFileName(name: string): string {
  const baseName = name.split(/[\\/]/).pop() || 'document';
  return baseName.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 180) || 'document';
}

function detectFileType(bytes: Uint8Array): DetectedType | null {
  if (bytes.length >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d) {
    return { extension: 'pdf', mimeType: 'application/pdf' };
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { extension: 'jpg', mimeType: 'image/jpeg' };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return { extension: 'png', mimeType: 'image/png' };
  }
  return null;
}

function extensionMatches(fileName: string, detected: DetectedType): boolean {
  const dot = fileName.lastIndexOf('.');
  if (dot < 0) return false;
  const extension = fileName.slice(dot + 1).toLowerCase();
  if (detected.extension === 'jpg') return extension === 'jpg' || extension === 'jpeg';
  return extension === detected.extension;
}

function encodeStoragePath(path: string): string {
  return path.split('/').map((part) => encodeURIComponent(part)).join('/');
}

function serviceHeaders(serviceKey: string, extra: Record<string, string> = {}): Record<string, string> {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    ...extra,
  };
}

async function notifyFormspree(fields: Record<string, string>, files: ValidatedFile[]): Promise<void> {
  const endpoint = Deno.env.get('FORMSPREE_ENDPOINT') || DEFAULT_FORMSPREE_ENDPOINT;
  const outbound = new FormData();
  for (const [name, value] of Object.entries(fields)) outbound.append(name, value);
  for (const file of files) {
    outbound.append(file.field, new File([file.bytes], file.originalName, { type: file.mimeType }));
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: outbound,
    signal: AbortSignal.timeout(15000),
  });

  let payload: { ok?: boolean; errors?: Array<{ message?: string }> } | null = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok || payload?.ok === false) {
    const detail = payload?.errors?.map((item) => item.message).filter(Boolean).join(' ');
    throw new Error(detail || `Formspree notification failed (${response.status}).`);
  }
}

async function cleanupUploads(supabaseUrl: string, serviceKey: string, paths: string[]): Promise<void> {
  await Promise.allSettled(paths.map((path) => fetch(
    `${supabaseUrl}/storage/v1/object/${BUCKET}/${encodeStoragePath(path)}`,
    { method: 'DELETE', headers: serviceHeaders(serviceKey) },
  )));
}

export async function handleRequest(request: Request): Promise<Response> {
  const origin = request.headers.get('origin');
  const cors = corsHeaders(origin);

  if (origin && !isOriginAllowed(origin)) {
    return jsonResponse({ ok: false, error: 'Origin not allowed.' }, 403, cors);
  }
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors);
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_TOTAL_BYTES + 2 * 1024 * 1024) {
    return jsonResponse({ ok: false, error: 'The uploaded documents are too large.' }, 413, cors);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ ok: false, error: 'The application could not be read. Please try again.' }, 400, cors);
  }

  const fields: Record<string, string> = {};
  const uploadedFiles = new Map<string, File>();
  let fieldCount = 0;
  let totalBytes = 0;

  for (const [name, value] of formData.entries()) {
    if (typeof value === 'string') {
      fieldCount += 1;
      if (fieldCount > MAX_FIELDS || name.length > 100 || value.length > MAX_FIELD_LENGTH) {
        return jsonResponse({ ok: false, error: 'The application contains too much data.' }, 400, cors);
      }
      fields[name] = value;
      continue;
    }

    if (!ALLOWED_FILE_FIELDS.has(name)) {
      return jsonResponse({ ok: false, error: 'An unexpected file was uploaded.' }, 400, cors);
    }
    if (uploadedFiles.has(name)) {
      return jsonResponse({ ok: false, error: 'Upload one file for each document.' }, 400, cors);
    }
    if (!value || typeof value === 'string' || !('arrayBuffer' in value)) {
      return jsonResponse({ ok: false, error: 'The uploaded files could not be read.' }, 400, cors);
    }
    if (value.size === 0) {
      return jsonResponse({ ok: false, error: 'Uploaded files cannot be empty.' }, 400, cors);
    }
    if (value.size > MAX_FILE_BYTES) {
      return jsonResponse({ ok: false, error: 'Each document must be 5 MB or smaller.' }, 413, cors);
    }
    totalBytes += value.size;
    if (totalBytes > MAX_TOTAL_BYTES) {
      return jsonResponse({ ok: false, error: 'The uploaded documents are too large.' }, 413, cors);
    }
    uploadedFiles.set(name, value);
  }

  const missingFiles = REQUIRED_FILES.filter((field) => !uploadedFiles.has(field));
  if (missingFiles.length) {
    return jsonResponse({ ok: false, error: 'Please attach the ID Card, Log Book, and KRA PIN Certificate.' }, 400, cors);
  }

  for (const field of ['Insured_Name', 'Email_Address', 'Phone_Number']) {
    if (!fields[field] || !fields[field].trim()) {
      return jsonResponse({ ok: false, error: 'Please complete the required application fields.' }, 400, cors);
    }
  }

  let quoteDetails: Record<string, unknown>;
  try {
    const parsed = JSON.parse(fields.Quote_Details || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid quote details.');
    quoteDetails = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'The quote details could not be read. Please try again.' }, 400, cors);
  }
  if (
    typeof quoteDetails.insurer !== 'string' ||
    !quoteDetails.insurer.trim() ||
    !Number.isFinite(Number(quoteDetails.estimatedPremium))
  ) {
    return jsonResponse({ ok: false, error: 'The selected quote details are incomplete.' }, 400, cors);
  }

  const validatedFiles: ValidatedFile[] = [];
  for (const [field, file] of uploadedFiles.entries()) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_FILE_BYTES) {
      return jsonResponse({ ok: false, error: 'Each document must be 5 MB or smaller.' }, 413, cors);
    }
    const detected = detectFileType(bytes);
    const originalName = cleanFileName(file.name || '');
    if (!detected) {
      return jsonResponse({ ok: false, error: 'Use a valid PDF, JPG or PNG file.' }, 400, cors);
    }
    if (!extensionMatches(originalName, detected)) {
      return jsonResponse({ ok: false, error: 'The file extension does not match the file content.' }, 400, cors);
    }
    validatedFiles.push({
      field,
      originalName,
      size: bytes.byteLength,
      mimeType: detected.mimeType,
      extension: detected.extension,
      bytes,
    });
  }

  const supabaseUrl = (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!supabaseUrl || !serviceKey) {
    console.error('Insurance backend is missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
    return jsonResponse({ ok: false, error: 'The application service is not configured.' }, 500, cors);
  }

  const applicationId = crypto.randomUUID();
  const reference = `3W-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${applicationId.slice(0, 6).toUpperCase()}`;
  const storedFiles: Array<{
    field: string;
    originalName: string;
    storedPath: string;
    size: number;
    mimeType: string;
  }> = [];
  const uploadedPaths: string[] = [];

  try {
    for (const file of validatedFiles) {
      const storedPath = `${applicationId}/${file.field}-${crypto.randomUUID().slice(0, 8)}.${file.extension}`;
      const uploadResponse = await fetch(
        `${supabaseUrl}/storage/v1/object/${BUCKET}/${encodeStoragePath(storedPath)}`,
        {
          method: 'POST',
          headers: serviceHeaders(serviceKey, {
            'Content-Type': file.mimeType,
            'Cache-Control': 'no-store',
          }),
          body: file.bytes,
        },
      );
      if (!uploadResponse.ok) throw new Error(`Storage upload failed (${uploadResponse.status}).`);
      uploadedPaths.push(storedPath);
      storedFiles.push({
        field: file.field,
        originalName: file.originalName,
        storedPath,
        size: file.size,
        mimeType: file.mimeType,
      });
    }

    const record = {
      application_id: applicationId,
      reference,
      quote_details: quoteDetails,
      applicant_fields: fields,
      files: storedFiles,
      notification_status: 'pending',
    };
    const insertResponse = await fetch(`${supabaseUrl}/rest/v1/insurance_applications`, {
      method: 'POST',
      headers: serviceHeaders(serviceKey, {
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      }),
      body: JSON.stringify(record),
    });
    if (!insertResponse.ok) throw new Error(`Database insert failed (${insertResponse.status}).`);
  } catch (error) {
    await cleanupUploads(supabaseUrl, serviceKey, uploadedPaths);
    console.error('Storing insurance application failed:', error instanceof Error ? error.message : 'Unknown error');
    return jsonResponse({ ok: false, error: 'The application could not be saved. Please try again.' }, 500, cors);
  }

  let notificationStatus: 'sent' | 'failed' = 'sent';
  let notificationError: string | null = null;
  try {
    await notifyFormspree(fields, validatedFiles);
  } catch (error) {
    notificationStatus = 'failed';
    notificationError = (error instanceof Error ? error.message : 'Notification failed.').slice(0, 500);
    console.error('Application saved, but email notification failed:', notificationError);
  }

  try {
    await fetch(
      `${supabaseUrl}/rest/v1/insurance_applications?application_id=eq.${encodeURIComponent(applicationId)}`,
      {
        method: 'PATCH',
        headers: serviceHeaders(serviceKey, {
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        }),
        body: JSON.stringify({
          notification_status: notificationStatus,
          notification_error: notificationError,
        }),
      },
    );
  } catch (error) {
    console.error('Could not update notification status:', error instanceof Error ? error.message : 'Unknown error');
  }

  return jsonResponse(
    { ok: true, applicationId, reference, notified: notificationStatus === 'sent' },
    201,
    cors,
  );
}

Deno.serve(handleRequest);
