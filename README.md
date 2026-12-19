# Third Wave Solutions — Motor Insurance Comparison

A responsive React comparison website with cover options for Commercial, Private, Motorcycle, Motorcycle Commercial, TOR, Comprehensive Private, and Comprehensive Commercial. Each cover is linked to its certificate type.

## Run locally

```bash
npm install
npm run dev
```

The app is served on `0.0.0.0:3000`. The same command builds the production assets before starting the server.

## Deploy to GitHub Pages

Push to `main` to build the app with Vite and deploy the `dist` directory to GitHub Pages. The repository uses a project-site base path, so bundled assets load from `/Thirdwaveinsurance/`. The build connects application submissions to `https://thirdwaveinsurance-api.onrender.com`.

## Application submissions

GitHub Pages is static hosting, so the Express API runs separately on Render. Create the Render service from `render.yaml`; it uses a persistent disk for application uploads. The form accepts PDF, JPG, JPEG, or PNG documents up to 5 MB each. For local development, the API stores submissions in `.arena/insurance-applications`.

## Main files

- `src/App.jsx` — page and form interface
- `src/quoteEngine.js` — quote calculation and date helpers
- `src/data.js` — insurer and rate-sheet data
- `src/vehicleData.js` — dependent body type, make, and model catalog
- `server.js` — static server and application upload endpoint
