# Sahayam — Bridging the Gap to a Beggar-Free India

Sahayam is a multilingual civic-welfare web platform that connects people in urgent need of **food**, **shelter**, or **government hospital care** with nearby verified response partners—ashrams, NGOs, shelters, and 108/112 emergency services.

Built for the **Sarvam Year-End Hackathon** (Team **VaniSetu**), Sahayam combines voice and text reporting in 10 Indian languages, consent-gated photo and government ID processing, AI-powered urgency analysis, local partner matching, and a live dispatch feed. It works both with live **Sarvam AI** credentials and in a **zero-key deterministic demo mode**.

---

## Live Links & Publicity

- **Live App (Vercel):** https://sahayam-sarvam.vercel.app
- **Backend API (Render):** https://sahayam-sarvam-api.onrender.com
- **GitHub Repository:** https://github.com/Dedeepya3101/sahayam-sarvam
- **Hashnode Write-up:** https://sahayam-builds.hashnode.dev/building-sahayam-community-care-support-with-sarvam-ai

---

## The Problem

Across many Indian cities, there is a painful disconnect between people in need and existing support systems:

- **Invisible Support for Street Communities:** Uneducated or vulnerable individuals begging on the streets rarely know that nearby shelters, food centers, or care homes exist—or how to navigate digital forms, portals, and phone directories to reach them.
- **Under-Utilized Ashrams & Care Homes:** At the same time, many local ashrams, NGOs, and government-backed shelters sit under-occupied, low on funds, and short on visibility or volunteers.
- **Language & Coordination Barriers:** Emergency reports often get lost due to language differences, scattered contact numbers, and the lack of a single live coordination feed.

## Our Solution

Sahayam acts as a practical **bridge** between vulnerable individuals and local ashrams, NGOs, and government support channels. Instead of expecting someone on the street to find help alone, everyday citizens and bystanders can log an urgent need in seconds using voice or text, attach consent-gated details, and route the case to a nearby partner on a live dispatch feed—supporting a broader vision of a **beggar-free India** driven by visibility, coordination, and dignity.

---

## Key Uses & Stakeholders

- **Citizens & Bystanders:** Report a person needing food, shelter, or medical care via text or voice in up to 10 Indian languages, optionally share location, and surface nearby support.
- **Government Hospitals & 108 Ambulance Services:** Receive concise urgency and condition summaries with direct one-tap **108** (ambulance) and **112** (emergency) actions.
- **Shelters, Ashrams & NGOs:** Monitor the **Live Shelter Feed** and update case status through **Open → Dispatched → En Route → Fulfilled**.
- **District Coordinators:** Track report counts, partner coverage, and response timelines across under-utilized care homes.

---

## End-to-End User Flow

1. **Open the App:** A citizen or volunteer visits `https://sahayam-sarvam.vercel.app` and lands on the **Report a Need** and **Live Shelter Feed** interface.
2. **Choose Language & Input Mode:** Select a preferred Indian language and describe the situation using text or voice (`POST /api/stt` via Saaras).
3. **Enter Person Details & Need Type:** Enter the person's name (if known), select the category (**Food**, **Shelter**, or **Hospital / 108 Emergency**), and optionally trigger the location button to share coordinates.
4. **Upload Person Photo (Consent-Gated):** Optionally attach a photo (up to 4 MB). The uploader **must** confirm: *"Person gave permission to share photo for help."* Raw photo bytes are excluded from public feeds.
5. **Upload Government ID / Scheme Document (Optional):** Attach a JPG, PNG, WebP, or PDF file (up to 5 MB). Sent to `POST /api/document-ai`, which extracts only non-sensitive metadata—document type, masked name, last four ID digits, and an eligibility hint—without storing the original document or exposing raw ID numbers.
6. **AI Analysis & Partner Matching:** The backend (`https://sahayam-sarvam-api.onrender.com`) runs urgency/need analysis (`POST /api/analyze`), summary translation (`POST /api/translate`), and spoken alert playback (`POST /api/tts`), matching the request with nearby verified partners.
7. **Live Dispatch & Rehabilitation Loop:** The case appears in the **Live Shelter Feed** with masked fields. Responders update status across **Open → Dispatched → En Route → Fulfilled** while urgent emergencies can trigger direct **108** or **112** calls.

```text
Citizen / Volunteer  ──▶  Sahayam UI (Vercel)  ──▶  Express API (Render) + Sarvam AI
                                                              │
                                                              ▼
Rehabilitation / Dispatch  ◀──  Live Shelter Feed  ◀──  Ashrams / NGOs / Govt (108/112)
