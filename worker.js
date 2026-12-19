const ALLOWED_ORIGIN = 'https://florasafaris2020-lang.github.io';
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const FILE_FIELDS = new Set(['id_card', 'log_book', 'kra_pin', 'vehicle_front_photo']);
const REQUIRED_FILES = ['id_card', 'log_book', 'kra_pin'];
const ALLOWED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);

function jsonResponse(body, status, origin) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };
  if (origin === ALLOWED_ORIGIN) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers.Vary = 'Origin';
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function fileExtension(name) {
  const basename = name.split(/[\\/]/).pop() || '';
  const dot = basename.lastIndexOf('.');
  return dot < 0 ? '' : basename.slice(dot).toLowerCase();
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    if (origin && origin !== ALLOWED_ORIGIN) {
      return jsonResponse({ ok: false, error: 'Origin not allowed.' }, 403);
    }

    if (request.method === 'OPTIONS') {
      if (origin !== ALLOWED_ORIGIN) {
        return jsonResponse({ ok: false, error: 'Origin not allowed.' }, 403);
      }
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
          Vary: 'Origin',
        },
      });
    }

    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonResponse({ ok: true }, 200, origin);
    }
    if (request.method !== 'POST' || url.pathname !== '/api/insurance-applications') {
      return jsonResponse({ ok: false, error: 'Not found.' }, 404, origin);
    }

    let form;
    try {
      form = await request.formData();
    } catch {
      return jsonResponse({ ok: false, error: 'The application form could not be read.' }, 400, origin);
    }

    const files = [];
    const fields = {};
    for (const [name, value] of form.entries()) {
      if (typeof value === 'string') {
        if (name !== 'quote_details') fields[name] = value;
        continue;
      }
      if (!FILE_FIELDS.has(name)) {
        return jsonResponse({ ok: false, error: 'The form contains an unsupported document field.' }, 400, origin);
      }
      if (files.some((file) => file.field === name)) {
        return jsonResponse({ ok: false, error: 'Only one file may be uploaded for each document field.' }, 400, origin);
      }
      const extension = fileExtension(value.name);
      if (!ALLOWED_TYPES.has(value.type) || !ALLOWED_EXTENSIONS.has(extension)) {
        return jsonResponse({ ok: false, error: 'Please upload PDF, JPG, JPEG, or PNG files only.' }, 400, origin);
      }
      if (value.size > MAX_FILE_SIZE) {
        return jsonResponse({ ok: false, error: 'Each document must be 5 MB or smaller.' }, 400, origin);
      }
      files.push({ field: name, file: value, extension });
    }

    const missing = REQUIRED_FILES.filter((field) => !files.some((file) => file.field === field));
    if (missing.length) {
      return jsonResponse({
        ok: false,
        error: 'Please attach the ID Card, Log Book, and KRA PIN Certificate.',
      }, 400, origin);
    }

    let quoteDetails = {};
    try {
      const serialized = form.get('quote_details');
      quoteDetails = serialized ? JSON.parse(serialized) : {};
    } catch {
      return jsonResponse({
        ok: false,
        error: 'The quote details could not be read. Please try again.',
      }, 400, origin);
    }

    const applicationId = crypto.randomUUID();
    const reference = `3W-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${applicationId.slice(0, 6).toUpperCase()}`;
    const storedFiles = [];
    try {
      for (const { field, file, extension } of files) {
        const key = `applications/${applicationId}/${field}${extension}`;
        await env.APPLICATIONS.put(key, file.stream(), {
          httpMetadata: { contentType: file.type },
        });
        storedFiles.push({
          field,
          key,
          originalName: file.name.split(/[\\/]/).pop(),
          size: file.size,
          mimeType: file.type,
        });
      }

      const record = {
        applicationId,
        reference,
        createdAt: new Date().toISOString(),
        quoteDetails,
        fields,
        files: storedFiles,
      };
      await env.APPLICATIONS.put(
        `applications/${applicationId}/metadata.json`,
        JSON.stringify(record, null, 2),
        { httpMetadata: { contentType: 'application/json' } },
      );
    } catch (error) {
      console.error('Failed to store insurance application:', error);
      await Promise.allSettled(storedFiles.map(({ key }) => env.APPLICATIONS.delete(key)));
      return jsonResponse({ ok: false, error: 'The application could not be saved. Please try again.' }, 500, origin);
    }

    return jsonResponse({ ok: true, applicationId, reference }, 201, origin);
  },
};
