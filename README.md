# KavachLive — Digital Arrest & Impersonation Shield

> AI-powered psychological scam detection, emergency panic interruption, and family reconnection designed for elderly Indian citizens and non-technical users.

<p align="center">
  <a href="https://kavach-live-31c2.onrender.com/">🚀 <strong>Live Demo</strong></a>
  &nbsp;•&nbsp;
  <a href="https://github.com/Siddu-119/kavach-live">💻 <strong>GitHub Repository</strong></a>
  &nbsp;•&nbsp;
  <a href="docs/SCREENSHOT_INDEX.md">📸 <strong>Screenshots</strong></a>
  &nbsp;•&nbsp;
  <a href="https://kavach-live-31c2.onrender.com/api/health">❤️ <strong>Backend Health</strong></a>
  &nbsp;•&nbsp;
  <a href="https://cybercrime.gov.in/">🛡️ <strong>Indian Cyber Crime Portal</strong></a>
</p>

---

## 1. Problem Statement

Across India, cybercriminals are targeting senior citizens and families with high-pressure impersonation scams. Unlike classic phishing links, modern fraudsters use **fear, fake government authority, and social isolation** to keep victims trapped on live phone or video calls for hours until they liquidate savings, share OTPs, or install remote-access apps.

Elderly citizens often do not recognize subtle psychological manipulation in the heat of panic—especially when scammers threaten immediate arrest, claim their Aadhaar or bank account is linked to crimes, and forbid them from speaking to their children.

---

## 2. Stage 02: The Hook — Digital Arrest

**Stage 02 ("The Hook")** is the critical psychological turning point in a **Digital Arrest** scam:

1. **The Pretext**: A caller pretends to be from FedEx/DHL, TRAI, Customs, or a bank, claiming an illegal parcel, SIM misuse, or expired KYC is tied to the victim's Aadhaar/PAN.
2. **The Escalation to Fake Authority**: The call is "transferred" to someone wearing a fake uniform over Skype or WhatsApp Video claiming to be **Mumbai Cyber Police, CBI, ED, or a Supreme Court official**.
3. **The Hook (Psychological Capture)**:
   - **Arrest Threat**: *"A non-bailable warrant is issued. You are under Digital Arrest."*
   - **Isolation & Secrecy**: *"Stay on camera, lock your room, and do not tell your son or daughter under the Official Secrets Act."*
   - **Artificial Deadline**: *"Transfer a refundable verification deposit to the RBI account in 15 minutes or a police van will arrive."*

Once the victim is isolated and terrified, critical thinking shuts down. **KavachLive is built specifically to break Stage 02**—interrupting panic with plain-English truth, highlighting the exact manipulation quotes, reading guidance aloud, and helping the victim reconnect with family in one tap.

---

## 3. Solution Overview

KavachLive provides a calm, high-contrast **Guardian Mode** dashboard where a user (or family member) can check suspicious calls, messages, screenshots, or recordings:

- **Detects 7 core manipulation tactics**:
  - Fake authority (Police, CBI, ED, RBI, TRAI, FedEx, Bank KYC Desk)
  - Secrecy pressure
  - Isolation demands
  - Artificial deadlines
  - Arrest threats
  - OTP and payment demands
  - Screen-sharing coercion (AnyDesk, TeamViewer, QuickSupport)
- **Never assumes safety from missing keywords**: Ambiguous or unverified communications are never marked `SAFE` solely because obvious scam buzzwords are absent.
- **Emergency Intervention**: Displays an unmistakable **`STOP — HANG UP NOW`** warning for critical threats, quotes exact suspicious lines, provides calm reality-check facts, and offers **Read Aloud** voice guidance.
- **Family SOS**: Prepares an emergency WhatsApp alert containing the warning summary and requires explicit user confirmation before opening WhatsApp.
- **Zero-Key Demo Mode**: All three realistic demo scenarios run offline/without any API key so families can demonstrate and test KavachLive immediately.

---

## 4. Features

- **Guardian Mode Dashboard**: Accessible interface with minimum `18px` body text, large buttons, Dark Navy mode, and Accessible Light mode.
- **Three Built-in Demo Scenarios**:
  1. Digital Arrest / Fake Mumbai Cyber Police & FedEx parcel scam (`CRITICAL_SCAM`)
  2. Fake SBI/HDFC KYC account freeze & OTP / QuickSupport scam (`CRITICAL_SCAM`)
  3. Legitimate bank transaction alert (`SAFE`)
- **Multi-Modal Input Methods**:
  - Text transcript paste/input
  - Browser microphone speech recognition (`Web Speech API`) with explicit user consent notice
  - Screenshot / notice image upload (`PNG`, `JPG`, `WEBP`) analyzed via Gemini multimodal input
  - Saved audio recording upload (`MP3`, `WAV`, `M4A`, `OGG`, `WEBM`) analyzed via Gemini multimodal input
  - *Honest boundary*: KavachLive does **not** claim to tap or capture live calls directly from WhatsApp or cellular dialers.
- **Structured AI Output & Validation**: Strictly validates Gemini JSON (`threat_level`, `risk_score`, `scam_type`, `headline_action`, `manipulation_tactics`, `reality_check_facts`, `family_sos_message`) and gracefully handles malformed or failed responses.
- **Read Aloud (Text-to-Speech)**: Browser `speechSynthesis` reads the verdict and calm steps aloud for elderly users.
- **Family SOS Confirmation Flow**: Editable WhatsApp message + optional family phone number + explicit confirmation modal before launching `https://wa.me/...`.
- **Official Help Resources**: Direct links to **National Cyber Crime Helpline `1930`** and **`https://cybercrime.gov.in`**.

---

## Screenshots & Demo Preview

All screenshots below were captured from the live deployed KavachLive application (see [`docs/SCREENSHOT_INDEX.md`](docs/SCREENSHOT_INDEX.md) for the full documentation index).

### Guardian Mode Homepage

![KavachLive Guardian Mode Homepage](docs/screenshots/homepage.png)

*Guardian Mode dashboard showing the brand header, `Secure Server Proxy Connected` status, Helpline `1930` quick action, multi-modal input tabs, and the primary **`CHECK IF THIS IS A SCAM`** action button.*

### Digital Arrest & Scam Detection

![KavachLive Digital Arrest Scam Detection](docs/screenshots/digital-arrest-detection.png)

*Critical scam verdict (`CRITICAL SCAM ALERT`, `100/100` risk score) with the **`STOP — HANG UP NOW`** emergency intervention banner, Read Aloud / Family SOS actions, and detected psychological manipulation tactics with exact evidence quotes.*

### Legitimate Bank Alert Verification

![KavachLive Legitimate Bank Alert Analysis](docs/screenshots/safe-bank-alert.png)

*Balanced classification of a standard HDFC Bank transaction SMS as **`LIKELY SAFE ALERT`** (`0/100` risk score) with **`No Manipulation Tricks Found`** and calm Reality Check guidance.*

### Multimodal Fake Police Notice Screenshot Analysis

![KavachLive Fake Police Notice Screenshot Analysis](docs/screenshots/screenshot-scam-analysis.png)

*Live Google Gemini multimodal analysis of an uploaded fake Mumbai Cyber Crime notice image (`100% Risk`), extracting verbatim evidence across Fake Authority, Arrest Threats, Isolation Demands, and Extortion & Financial Coercion.*

### Family SOS WhatsApp Confirmation Gate

![KavachLive Family SOS WhatsApp Confirmation Modal](docs/screenshots/family-sos.png)

*Human-in-the-loop **Confirm Family SOS WhatsApp Alert** modal displaying the generated emergency alert message and requiring explicit confirmation before opening WhatsApp.*

### Demo Scenarios & Official Cyber Crime Help

![KavachLive Demo Scenarios and Official Help](docs/screenshots/demo-scenarios.png)

*Zero-key Demo Mode cards (two Critical Threat demos and one Safe Alert demo) alongside Official Government Cyber Crime Help (`1930` helpline and `https://cybercrime.gov.in`).*

### Mobile-First Responsive Layout (`390×844`)

![KavachLive Mobile Responsive Layout](docs/screenshots/mobile-responsive.png)

*Elderly-friendly `390×844` mobile layout with stacked controls, accessible `18px+` typography, and zero horizontal overflow.*

### Backend Proxy Health Endpoint

![KavachLive Backend Health Endpoint](docs/screenshots/backend-health.png)

*Live `GET /api/health` response confirming `proxyConfigured: true` and `model: "gemini-3.5-flash-lite"` without exposing any server-side API key.*

---

## 5. Technology Stack

- **Frontend**: React 18, Vite 6, JavaScript (JSX)
- **Styling & Icons**: Tailwind CSS 3, Lucide React
- **AI Integration**: Google Gemini (`@google/genai`, default `gemini-3.5-flash-lite`)
- **Production API Proxy**: Node.js + Express (`server/index.js`)

---

## 6. Setup Instructions

### Prerequisites
- Node.js 18+ (tested on Node 22)
- npm 9+

### Installation

```bash
git clone <your-repo-url>
cd KavachLive
npm install
```

### Running in Demo Mode (Frontend Only, No API Key Required)

```bash
npm run dev
```

Open `http://localhost:5173`. All three built-in Demo Scenarios work immediately without configuring any API key.

### Running Full Stack (Frontend + Secure Server-Side Gemini Proxy)

1. Copy `.env.example` to `.env` (or export environment variables in your shell):
   ```bash
   cp .env.example .env
   ```
2. Set `GEMINI_API_KEY` in your server environment (do not prefix with `VITE_`).
3. Start both the Express proxy and Vite dev server:
   ```bash
   npm run dev:full
   ```

---

## 7. Environment Configuration

| Variable | Where Used | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Server (`server/index.js`) | Secret Google Gemini API key used strictly by the backend `/api/analyze` proxy. **Never** expose as `VITE_GEMINI_API_KEY`. |
| `GEMINI_MODEL` | Server (`server/index.js`) | Optional Gemini model override (defaults to `gemini-3.5-flash-lite`). |
| `PORT` | Server (`server/index.js`) | Port for the Express server (defaults to `3001`). |

---

## 8. Deployment Instructions

### Option A: Single Node.js Service (Recommended for Production)
1. Build the frontend bundle:
   ```bash
   npm run build
   ```
2. Set environment variables on your host (Render, Railway, Cloud Run, Fly.io, VPS):
   - `GEMINI_API_KEY=<your-server-side-key>`
   - `PORT=3001` (or host-assigned port)
3. Start the Express server, which serves both `/api/analyze` and the built `dist/` static files:
   ```bash
   npm run server
   ```

### Option B: Static Frontend Prototype Deployment (Vercel / Netlify / GitHub Pages)
- Deploy `dist/` built via `npm run build`.
- In static mode without a backend proxy, all **Demo Scenarios** work automatically. Users who wish to test custom transcripts/images/audio can optionally enter a temporary key inside **AI Setup** (held in memory only for that browser session, with explicit security warnings).

---

## 9. Security Limitations

- **Never bundle API keys**: Production deployments must route all Gemini requests through the server-side proxy (`server/index.js`) so `GEMINI_API_KEY` is never exposed in browser network payloads or compiled JS bundles.
- **Prototype temporary key**: The optional browser key field in **AI Setup** is strictly for temporary local/prototype evaluation. It is kept only in React memory (cleared on refresh/tab close) and should never be used in a public production deployment with an unrestricted key.
- **OS & Browser Call Sandboxing**: Browsers cannot intercept or record live audio streams from WhatsApp, Skype, or cellular dialers. Voice input requires explicit microphone consent (e.g., speakerphone or repeating what was said) or uploading a pre-saved recording.
- **AI Advisory Nature**: AI analysis helps surface manipulation patterns but is not legal or law-enforcement advice. When in doubt, always hang up, call family, and verify via **`1930`** or **`https://cybercrime.gov.in`**.
