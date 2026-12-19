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

The application form emails its fields and required document uploads through Formspree (`https://formspree.io/f/xgaylqeg`). The recipient address and form upload settings are managed by that Formspree form. Documents are limited in the app to PDF, JPG, JPEG, or PNG files up to 5 MB each; Formspree's own plan limits also apply.

## Main files

- `src/App.jsx` — page and form interface
- `src/quoteEngine.js` — quote calculation and date helpers
- `src/data.js` — insurer and rate-sheet data
- `src/vehicleData.js` — dependent body type, make, and model catalog
- `server.js` — local development server and application upload endpoint
