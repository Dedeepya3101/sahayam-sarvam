# Sahayam

**Sahayam** is a multilingual civic-welfare web application that connects people who need **food, shelter, or urgent free government hospital care** with nearby response partners—in their own language.

Built for the **Sarvam Year-End Hackathon**, Sahayam combines four Sarvam AI models (**Saaras**, **Sarvam 105B**, **Sarvam Translate**, and **Bulbul**) with a React + Node.js + PostgreSQL stack and a zero-key demo fallback so anyone can run it locally.

---

## Problem & Stakeholders

When someone on the street faces hunger, homelessness, or a medical emergency, language barriers and scattered emergency contacts slow down help.

- **Citizens & Bystanders:** Report a need by voice or text in any of 10 Indian languages and get immediate `108` / `109` / `112` actions plus nearby directions.
- **Government Hospitals & 108 Ambulance:** Receive structured urgency triage and condition summaries for free government treatment.
- **Shelters & NGOs:** View incoming reports on a live feed and update dispatch status (`Open` → `Dispatched` → `Fulfilled`).
- **District / Civic Coordinators:** Track report counts, response timelines, and partner coverage from a single API.

---

## Sarvam AI Integration

| Product | Role in Sahayam | Endpoint |
| :--- | :--- | :--- |
| **Saaras** | Speech-to-text transcription in Indian languages | `POST /api/stt` |
| **Sarvam 105B** | Structured urgency triage & condition analysis | `POST /api/analyze` |
| **Sarvam Translate** | Multilingual alert translation across 10 Indian languages | `POST /api/translate` |
| **Bulbul** | Spoken audio alerts for accessibility & quick playback | `POST /api/tts` |

---

## Key Features

- **Three Response Modes:** Dedicated flows for **Food**, **Shelter**, and **Hospital Emergency (Free Govt)**.
- **Hospital Emergency Workflow:** Condition/injury input, one-tap **Dial Emergency Ambulance (`108`)**, quick dial **`109`**, and India's **`112`** emergency response.
- **Nearest Free Government Hospitals:** Lists Vijayawada government hospitals marked as free treatment, sorts by Haversine distance when GPS is shared, and provides directions and phone actions. *(Reference directory: [NTR District Hospitals](https://ntr.ap.gov.in/public-utility-category/hospitals/page/15/).)*
- **PostgreSQL Persistence + Demo Fallback:** Automatically creates and seeds `shelters`, `reports`, and `dispatch_events` tables on startup. Falls back cleanly to in-memory storage if PostgreSQL is unreachable, and runs without paid keys in demo mode.
- **Live Dispatch Feed & Audit Trail:** Tracks every status transition (`Open` → `Dispatched` → `Fulfilled`) with persisted timestamps.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js (18+), Express
- **Database:** PostgreSQL (`pg`) with idempotent `schema.sql` & automatic seeding
- **AI / Voice:** Sarvam AI APIs (`saaras`, `sarvam-105b`, `sarvam-translate`, `bulbul`)

---

## Setup

Use **Node.js 18 or newer**.

### 1. Start the Backend API

```sh
cd server
npm install
