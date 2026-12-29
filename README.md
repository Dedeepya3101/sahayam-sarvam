# Sahayam

Sahayam is a multilingual civic-welfare app that connects people who need food, shelter, or urgent government hospital care with nearby response partners.

Built for the Sarvam Year-End Hackathon, it supports voice and text reporting, local partner matching, emergency actions, document assistance, and live dispatch updates. It runs with Sarvam AI credentials or in a zero-key demo mode.

## Problem and stakeholders

People experiencing hunger, homelessness, or a medical emergency can face language barriers and scattered contact information. Sahayam gives citizens and responders one place to share a request and coordinate help.

- **Citizens and bystanders:** Submit a voice or text report in one of ten Indian languages, share location if they choose, and see nearby support.
- **Government hospitals and 108 ambulance services:** Receive a concise urgency and condition summary. The app provides direct 108 and 112 actions for emergencies.
- **Shelters and NGOs:** Review reports and move their dispatch status through Open, Dispatched, En Route, and Fulfilled.
- **District coordinators:** Review report counts, partner coverage, and response timelines.

## Consent-gated report flow

1. A citizen or bystander describes the need by text or voice and chooses a response type.
2. A person photo is optional. The uploader must confirm: **Person gave permission to share photo for help**. Images are limited to 4 MB.
3. A government ID or scheme document is optional. JPG, PNG, WebP, and PDF files up to 5 MB can be sent to Document AI. The report stores only document type, masked name when available, last four ID digits when available, and an eligibility hint. The original document is not retained by this endpoint.
4. Location is optional and is only shared after the user selects the location action.
5. The report is analyzed and matched with a nearby verified partner. Responders can update dispatch status in the live feed.

The photo is held with the report only when consent is confirmed. Photo bytes and full raw ID numbers are excluded from public report responses and feeds. Treat the service as a coordination aid, not a substitute for emergency services or an official eligibility decision. In immediate danger, call 112; for ambulance service, call 108.

## Sarvam products

| Product | Sahayam use | API route |
| --- | --- | --- |
| Saaras | Speech-to-text for voice reports | `POST /api/stt` |
| Sarvam 105B | Structured need and urgency analysis | `POST /api/analyze` |
| Sarvam Translate | Translate report summaries | `POST /api/translate` |
| Bulbul | Spoken alerts and playback | `POST /api/tts` |
| Sarvam Document AI | Extract document type and assistance details; return masked fields | `POST /api/document-ai` |

## Run locally

Use Node.js 18 or newer.

1. Start the API:

   ```sh
   cd server
   npm install
   # Optional: copy .env.example to .env and set SARVAM_API_KEY and/or DATABASE_URL
   npm start
   ```

2. In another terminal, start the client:

   ```sh
   cd client
   npm install
   npm run dev
   ```

With no `SARVAM_API_KEY`, the API uses deterministic demo responses. With no reachable `DATABASE_URL`, reports use in-memory storage. Vite proxies local `/api` requests to `http://localhost:5000`.

## Split deployment (Render API + Vercel client)

1. Create a Render **Web Service** from this repository with root directory `server`, build command `npm install`, and start command `npm start`. Render supplies `PORT`.
2. In Render, optionally set `SARVAM_API_KEY`. For persistent reports, provision PostgreSQL and set `DATABASE_URL` to its connection string. Without a database, the API remains in memory mode.
3. Set Render `FRONTEND_ORIGINS` to the exact deployed Vercel origin, for example `https://your-app.vercel.app`. For preview deployments, include each allowed origin separated by commas. When unset, the API retains permissive CORS behavior for simple demos; configure the allowlist for deployment.
4. Create a Vercel project using `client/` as the root directory, `npm run build` as the build command, and `dist` as the output directory.
5. Set the Vercel build environment variable `VITE_API_BASE_URL` to the Render API origin, for example `https://your-api.onrender.com` (no `/api` suffix). Redeploy after setting it.

The client uses relative `/api` paths when `VITE_API_BASE_URL` is empty, which keeps local Vite proxy development working.

## Privacy and demo notes

- Never put API keys or database credentials in `VITE_*` variables; client build variables are public.
- Do not submit documents or photos without the person's permission and a clear help-related purpose.
- Public feeds show masked document details only. Full ID numbers are not returned or logged by the document route; photo bytes are omitted from public feeds and create responses.
- Demo document results are deterministic hints, not verified identity or government eligibility results. Sarvam extraction can also be incomplete; a qualified partner or issuing office must confirm eligibility.
- Demo and in-memory data is not durable. Use PostgreSQL for persistent deployment.
