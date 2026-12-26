# Third Wave Solutions — Motor Insurance Comparison

A responsive React comparison website with cover options for Commercial, Private, Motorcycle, Motorcycle Commercial, TOR, Comprehensive Private, and Comprehensive Commercial. Each cover is linked to its certificate type.

## Run locally

```bash
npm install
npm run dev
```

The app is served on `0.0.0.0:3000`. The same command builds the production assets before starting the server.

## Deploy to GitHub Pages

Push to `main` to build the app with Vite and deploy the `dist` directory to GitHub Pages. The repository uses a project-site base path, so bundled assets load from `/Thirdwaveinsurance/`.

## Application submissions

The log book upload sits at the top of the application form, before the insured name. The browser reads the log book with OCR (Tesseract.js) and fills the vehicle details below: registration number, chassis number, make, model, body type, year, engine number, KRA PIN and the registered owner name. The customer checks the fields and can change any value before submitting. OCR runs in the customer's browser (PDF pages are rendered with pdfjs-dist), so no OCR service receives the log book. The OCR and PDF libraries, the OCR worker and the English language data load from a public CDN on first use; without internet or if reading fails, the customer can type the details by hand. The log book is still required and is uploaded to the same private bucket as the other documents.

The application form sends each application to the Supabase backend in `supabase/`. The Edge Function validates the uploaded documents, stores them in a private Storage bucket, saves the application in a private Postgres table, and then sends a text email alert with Resend. Resend does not store the uploads; the documents stay in Supabase.

**Email alerts stay inactive until `RESEND_API_KEY` is saved in the function secrets of the Supabase project.** Resend gives you the key. A secret saved only in Freebuff is not enough. You must also set it on the Supabase function (step 6 below or the Supabase dashboard). Without the key, the function still stores each application and its documents, but no email is sent. The saved row shows `notification_status = 'failed'` and the error says the key is missing.

Documents are limited in the app to PDF, JPG, JPEG, or PNG files up to 5 MB each.

Setup:

1. Create a Supabase project.
2. Install the Supabase CLI and sign in: `npx supabase login`.
3. Link the project: `npx supabase link --project-ref <project-ref>`.
4. Create the table and private bucket: `npx supabase db push`.
5. Deploy the function: `npx supabase functions deploy insurance-applications`. Keep JWT verification on.
6. Set the function secrets on the Supabase function: `npx supabase secrets set RESEND_API_KEY=<key> ALERT_EMAIL=<inbox> --project-ref <project-ref>`. You can also set them in the Supabase dashboard under Project Settings → Edge Functions → Secrets. Until `RESEND_API_KEY` is saved here, email alerts stay inactive.
7. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local` for local builds. On GitHub, add the same names as Actions repository variables.
8. Rebuild the site. Submitted applications and documents then go to Supabase, and the email alert goes to `ALERT_EMAIL`.

Required function secrets:

- `RESEND_API_KEY`: API key from https://resend.com. This secret is required for email alerts. Without it, alerts stay inactive, but applications and documents are still saved. The free plan allows 3,000 emails per month and 100 per day.
- `ALERT_EMAIL`: inbox that receives the application alerts.

Optional function secrets:

- `ALERT_FROM`: sender address for the alert email. The default `Third Wave Insurance <onboarding@resend.dev>` works only when `ALERT_EMAIL` is the email address of the Resend account. To send from another address, verify your own domain in Resend and set `ALERT_FROM` to an address on that domain.
- `ALLOWED_ORIGINS`: comma-separated browser origins. The default allows the GitHub Pages site and local Vite/preview ports. Add a custom domain here if one is used.

View saved applications in the Supabase Table Editor under `insurance_applications`. View documents in the private `insurance-documents` Storage bucket (each application has its own folder). Do not make the bucket public. Only the server-side service role key can read these records; keep that key out of the browser and out of the repository.

## Main files

- `src/App.jsx` — page and form interface
- `src/quoteEngine.js` — quote calculation and date helpers
- `src/data.js` — insurer and rate-sheet data
- `src/vehicleData.js` — dependent body type, make, and model catalog
- `server.js` — local development server and local application upload endpoint
- `supabase/migrations/` — database table and private storage bucket setup
- `supabase/functions/insurance-applications/index.ts` — secure upload, storage, and email notification backend
