# Third Wave Solutions — Motor Insurance Comparison

A responsive React comparison website with cover options for Commercial, Private, Motorcycle, Motorcycle Commercial, TOR, Comprehensive Private, and Comprehensive Commercial. Each cover is linked to its certificate type.

## Run locally

```bash
npm install
npm run dev
```

The app is served on `0.0.0.0:3000`. The same command builds the production assets before starting the server.

## Application submissions

The application form posts to the same-origin `/api/insurance-applications` endpoint. Documents are limited to PDF, JPG, JPEG, or PNG files up to 5 MB each. Submission records are stored outside the public assets directory in `.arena/insurance-applications`.

## Main files

- `src/App.jsx` — page and form interface
- `src/quoteEngine.js` — quote calculation and date helpers
- `src/data.js` — insurer and rate-sheet data
- `src/vehicleData.js` — dependent body type, make, and model catalog
- `server.js` — static server and application upload endpoint
