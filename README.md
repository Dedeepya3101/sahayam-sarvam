# Sahayam

Sahayam connects people who need food, shelter, or urgent medical help with nearby response partners. The React app works in demo mode without credentials and can use Sarvam AI and PostgreSQL when configured.

## Setup

Use Node.js 18 or newer.

1. Start the API:

   ```sh
   cd server
   npm install
   ```

   Copy `.env.example` to `.env`. Leave `DATABASE_URL` empty for in-memory mode. For PostgreSQL, create a database named `sahayam` in pgAdmin, then set a PostgreSQL connection URL. URL-encode reserved characters in the username or password (for example, `@` becomes `%40`). Set `SARVAM_API_KEY` only in the private `.env` file to enable live Sarvam requests.

   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/sahayam
   SARVAM_API_KEY=
   PORT=5000
   ```

   ```sh
   npm run dev
   ```

   `schema.sql` can also be opened in pgAdmin's query tool. The server applies the same idempotent schema at startup and seeds shelters when the table is empty. If PostgreSQL is absent or unreachable at startup, reports use the in-memory fallback.

2. In another terminal:

   ```sh
   cd client
   npm install
   npm run dev
   ```

   Open the Vite URL (normally `http://localhost:5173`). Vite proxies `/api` to port 5000.

## Hospital Emergency

Choose **Hospital Emergency (Free Govt)** beside Food and Shelter, enter a short condition or injury description, and optionally share GPS. Use **Dial Emergency Ambulance (108)** for ambulance access, quick dial **109**, or **112** for India's emergency response. The side panel lists government hospitals in Vijayawada, marks free government treatment, sorts by distance when GPS is available, and provides directions and phone actions when a public phone number is present. Government directory listing: [NTR District hospitals](https://ntr.ap.gov.in/public-utility-category/hospitals/page/15/).

## API

- `GET /api/health` — Sarvam and database mode plus active models.
- `GET /api/shelters?category=govt_hospital|shelter|food&lat=&lng=` — partner directory, optionally sorted by Haversine distance.
- `GET /api/stats` — report and partner counts.
- `POST /api/analyze` — validates/analyzes a request, matches a partner, and stores the report and initial dispatch event.
- `GET /api/reports` — reports with matched partner and dispatch timeline.
- `PATCH /api/reports/:id/status` — moves a report to the next dispatch stage.
- `POST /api/stt` — Saaras speech-to-text.
- `POST /api/translate` — Sarvam Translate for ten Indian languages.
- `POST /api/tts` — Bulbul speech synthesis.

Hospital and partner directory contact details and availability can change. The seeded directory is a hackathon demo dataset; call ahead when possible. Never commit `.env` files.
