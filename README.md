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

GitHub Pages is static hosting, so submissions use a Cloudflare Worker and private R2 bucket. To enable them:

1. In Cloudflare, create an R2 bucket named `thirdwaveinsurance-applications`.
2. In the repository settings, add the Actions secret `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit and R2 Storage: Edit) and repository variable `CLOUDFLARE_ACCOUNT_ID`.
3. In **Actions**, manually run **Deploy application API**. Copy the `workers.dev` URL from its deployment log and save it as repository variable `VITE_API_BASE_URL`.
4. Push to `main` to rebuild the Pages site. The deployment jobs stay skipped until their Cloudflare variables are configured.

The Worker stores application metadata and private document objects in R2. The form accepts PDF, JPG, JPEG, or PNG documents up to 5 MB each. Cloudflare's free Workers and R2 quotas cover limited usage; check Cloudflare's current limits and pricing for your account.

## Main files

- `src/App.jsx` — page and form interface
- `src/quoteEngine.js` — quote calculation and date helpers
- `src/data.js` — insurer and rate-sheet data
- `src/vehicleData.js` — dependent body type, make, and model catalog
- `server.js` — local development server and application upload endpoint
- `worker.js` — Cloudflare application upload API
