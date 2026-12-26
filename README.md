<<<<<<< HEAD
# sahayam-sarvam

# Sahayam — Multilingual Citizen-to-Shelter & Food Rescue Network

Built for the **Sarvam Year-End Hackathon 2026**.

## Problem
Many people in need on the streets go unnoticed or lack an immediate connection to nearby verified NGOs, *Anaadha Ashramams*, night shelters, and community food drives. Language barriers further slow down reporting and coordination between passersby, volunteers, and shelter caretakers.

## Solution
**Sahayam** is a voice-first, multilingual web app that lets citizens quickly report a location where someone needs food, water, or shelter care—using their own Indian language—and instantly notifies nearby verified shelters and volunteers.

## Sarvam AI Stack (Planned Integration)
- **Saaras (Speech-to-Text):** Voice-first reporting in Telugu, Hindi, Tamil, Kannada, and other Indian languages.
- **Sarvam-1 / 105B (LLM):** Structures voice/text reports (urgency, need type, landmark) and matches them with nearby registered shelters.
- **Mayura / Sarvam Translate:** Auto-translates alerts across 10 Indian languages for shelter staff and donors.
- **Bulbul (Text-to-Speech):** Reads confirmation alerts and directions aloud for hands-free coordination.

## Tech Stack
- Frontend: React + Vite + Tailwind CSS
- Backend / Database: Node.js + Supabase (PostgreSQL)
- AI: Sarvam AI APIs

## Status
- **Day 1 (Dec 26, 2026):** Repository initialized, Sarvam API key configured, architecture planned.
=======
# Sahayam — Multilingual Citizen-to-Shelter & Food Rescue Network

Sahayam is a mobile-first community response app for connecting people who need food or shelter with nearby verified response partners. It supports voice intake, structured request analysis, translation, and spoken alerts. It starts in Demo Mode without an API key and switches to Sarvam Live when a key is configured.

## Setup

Use Node.js 18 or newer (native `fetch` and `FormData` are used by the server).

1. In terminal one, install and start the API:

   ```sh
   cd server
   npm install
   ```

   Copy `server/.env.example` to `server/.env` and add your `SARVAM_API_KEY` to enable live Sarvam calls. Leave it empty for the full demo fallback.

   ```sh
   npm run dev
   ```

2. In terminal two, install and start the web app:

   ```sh
   cd client
   npm install
   npm run dev
   ```

3. Open the Vite URL shown in the client terminal (normally `http://localhost:5173`). The Vite development server proxies `/api` requests to `http://localhost:5000`.

The server can also be started with `npm start`. Set `PORT` in `server/.env` to change its port; update the Vite proxy to match if you do.

## Architecture

- `client/`: React 18 + Vite + Tailwind CSS UI with mobile-friendly report and live feed tabs.
- `server/`: Express JSON API, in-memory report feed, demo fixtures, shelter distance sorting, and Sarvam API integrations.
- `server/shelters.json`: Six sample verified NGO, anaadha ashramam, and night shelter entries around Vijayawada and Andhra Pradesh.
- `GET /api/health`: Reports `live` or `demo` mode.
- `GET /api/shelters`: Lists shelter partners, sorted by Haversine distance when `lat` and `lng` are supplied.
- `POST /api/stt`: Multipart audio upload; returns translated transcript and detected language.
- `POST /api/analyze`: Extracts need type, urgency, people count, landmark, summary, and recommended action.
- `POST /api/translate`: Translates a request summary to one of ten supported Indian languages.
- `POST /api/tts`: Generates a WAV speech response in the selected language.
- `GET/POST /api/reports`: Reads and adds to the live in-memory request feed (preloaded with two examples).

Reports are in memory and reset when the server restarts. Photo selection is local preview only. The shelter records are sample data for the hackathon demo; verify contact details and availability before real-world use.

## Sarvam AI products used

1. **Speech to Text** — Saaras v4 with translate mode for voice intake.
2. **Chat Completions** — Sarvam 105B for structured request analysis.
3. **Translation** — Sarvam translation endpoint for Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, and Odia.
4. **Text to Speech** — Bulbul v4 Flash for spoken translated alerts.

All Sarvam requests use the `api-subscription-key` header. Without `SARVAM_API_KEY`, endpoints return realistic demo responses with `mock: true` and the app remains usable end to end.
>>>>>>> 93c3392 (Build Sahayam MVP with Sarvam 105B, Saaras, Translate, and Bulbul)
