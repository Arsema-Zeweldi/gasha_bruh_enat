# Gasha (ጋሻ - Shield)

**Gasha (ጋሻ)** is a local-first, zero-knowledge digital safety, forensic evidence preservation, and anonymous community reporting web application designed for women facing online harassment, sextortion, non-consensual AI deepfakes, and physical threats in Ethiopia.

All sensitive evidence, screenshots, OCR text, notes, certificates, and safe-contact records are encrypted strictly inside the browser before touching local storage (`IndexedDB`). No unencrypted user data ever leaves the device.

---

## 1. Architecture & Security Model

### Client-Side Zero-Knowledge Encryption (`src/services/cryptoService.ts`, `src/services/vaultDb.ts`)
- **Key Derivation:** Uses the Web Crypto API (`crypto.subtle`) with **PBKDF2-SHA256** (`150,000` iterations) and a random 16-byte per-vault salt to derive a non-extractable **AES-GCM 256-bit** `CryptoKey` (`extractable: false`).
- **Authenticated Encryption:** Every record is encrypted with a fresh 12-byte random IV via `AES-GCM` before storage in `IndexedDB` (`gasha_zero_knowledge_v1`).
- **Tamper-Evident Integrity:** Every uploaded screenshot and deepfake image is hashed in-browser using `crypto.subtle.digest('SHA-256', ...)` and paired with a UTC ISO-8601 timestamp (`new Date().toISOString()`).
- **RAM-Only Key Lifecycle:** The derived `CryptoKey` lives strictly in React state (`App.tsx`) and is never persisted to `localStorage`, `sessionStorage`, or cookies.

### IndexedDB Object Stores (`gasha_zero_knowledge_v1`)
| Store | Purpose | Encryption |
|---|---|---|
| `vault_meta` | Stores salts and encrypted verification sentinels (`GASHA_VAULT_VERIFIED_V1`) for `real` and `decoy` vaults | Encrypted sentinel |
| `real_evidence` | Encrypted screenshot data URLs, dimensions, SHA-256 hashes, timestamps, OCR text, notes, and triage metadata | AES-256-GCM |
| `real_certificates` | Full Deepfake / Non-Consensual Media certificates including QR payloads | AES-256-GCM |
| `public_cert_registry` | Zero-PII lookup table (`verificationId`, `imageHash`, `timestamp`, `status`, `category` only — no victim name or image) | Public hash registry |
| `decoy_notes` | Harmless dummy personal notes for the Duress PIN vault | AES-256-GCM (decoy key) |
| `hotspot_ledger` | Append-only SHA-256 hash-chained anonymous community safety reports | Hash-chained |
| `app_settings` | Encrypted emergency safe contact (`name`, `phone`, `relationship`) | AES-256-GCM |

---

## 2. Weather App Camouflage & Anti-Coercion Safety

- **Disguise Landing Screen (`src/components/WeatherDisguise.tsx`):**
  - Renders an ordinary, bright sky-blue **Addis Ababa Weather** dashboard with sub-city selector (`Central / Piazza`, `Bole Sub-City`, `Yeka / Entoto`), `°C` / `°F` toggle, hourly forecast, 5-day forecast, UV index, humidity, wind, and sunrise/sunset.
- **Secret Entry (`src/components/PinModal.tsx`):**
  - Tapping the **"Addis Ababa"** city header **3 times within 2.5 seconds** (or clicking the top-right settings gear icon) opens the PIN pad modal:
    - **Real PIN (`1994`):** Unlocks the full Gasha encrypted vault.
    - **Duress PIN (`0000`):** Unlocks `DecoyVaultView.tsx`, displaying an empty document storage view and harmless pre-seeded personal notes (market list, course schedule, monthly budget).
- **Panic Quick-Exit (`src/App.tsx`):**
  - Pressing `Escape` **twice within 1.5 seconds** or clicking the persistent red **Quick Exit** button immediately clears the in-memory `CryptoKey`, resets all decrypted React state, restores the page title to `"Addis Ababa Weather"`, and snaps back to the Weather screen.

---

## 3. Always-Active Real-Time Threat Triage Engine (`src/services/triageEngine.ts`)

Continuously monitors **both** on-device OCR text extracted from uploaded screenshots **and** live user input in notes and report descriptions across English and Amharic (`አማርኛ`).

### Tier 1 — Immediate Physical / Sexual Danger (`src/components/EmergencyBanner.tsx`)
- Detects acute danger phrases in English (e.g., `rape`, `sexual assault`, `he is outside`, `at my door`, `going to kill`, `beat me`, `weapon`, `knife`) and Amharic (e.g., `መደፈር`, `ሊደፍረኝ`, `አስገድዶ`, `ሊገድለኝ`, `ድብደባ`, `ውጪ ነው`, `በር ላይ`, `ደጃፍ ላይ`).
- Immediately surfaces a top-pinned crimson **Emergency Danger Banner** with:
  - One-tap **`tel:991`** (Ethiopian Emergency Police)
  - One-tap **`tel:7711`** (Ethiopian Women & Children / GBV Helpline)
  - **Alert Safe Contact** button (`navigator.share` / clipboard + `sms:` fallback using the encrypted safe contact)
- Pauses evidence/report submission buttons (`tier1Paused`) until the user explicitly confirms they are in a safe location.

### Tier 2 — Digital Abuse Classification & First-Hour Action Plan (`src/components/FirstHourActionCard.tsx`)
Automatically classifies threats into four categories and renders a tailored, bilingual **First-Hour Action Plan** directly below the input/screenshot:
1. **Sextortion / Blackmail** (e.g., `telebirr`, `birr`, `leak`, `ቴሌብር`, `እለቀዋለሁ`, `ለቤተሰብሽ`)
2. **Non-Consensual AI Deepfake** (e.g., `deepfake`, `face swap`, `ai generated`, `ዲፕፌክ`, `የተቀነባበረ`)
3. **Doxxing / Stalking** (e.g., `home address`, `following me`, `phone number`, `አድራሻ`, `ይከታተለኛል`)
4. **Workplace / Verbal Harassment** (e.g., `boss`, `workplace`, `harassment`, `ስራ ቦታ`, `ትንኮሳ`, `ማዋከብ`)

---

## 4. Core Vault Tabs

### Tab 1: Screenshot Evidence Locker & Instant Triage (`src/components/EvidenceLockerTab.tsx`)
- **Screenshot-Only Capture:** Drag-and-drop / file picker strictly enforcing `.png`, `.jpg`, `.jpeg`, and `.webp`.
- **On-Device OCR (`src/services/ocrService.ts`):** Uses `tesseract.js` (`eng+amh` with graceful offline fallback to `eng`) to extract text locally and feed it into the Threat Triage Engine.
- **One-Click Judge Demo Simulation:** Includes 4 instant demo presets (`DEMO_SIMULATION_PRESETS`) generating synthetic chat screenshots, OCR text, and notes for live demonstrations.
- **Tamper-Proof PDF Evidence Pack (`src/services/pdfExport.ts`):** Exports selected decrypted screenshots, ISO timestamps, SHA-256 hashes, victim notes, OCR text, and Ethiopian legal/emergency referrals (`991` / `7711` / `EWLA`) using `jsPDF`.

### Tab 2: AI Deepfake / Non-Consensual Media Tamper-Seal & QR (`src/components/DeepfakeSealTab.tsx`)
- Computes the SHA-256 hash of a manipulated/non-consensual image, assigns a unique `GASHA-DF-XXXX-XXXX-XXXX` Verification ID, and embeds a scannable `qrcode` into downloadable **PDF** and **PNG** certificates.
- Includes a **Verify Certificate (Zero-PII Lookup)** modal supporting:
  - Lookup by Verification ID, SHA-256 hash, or pasted QR JSON payload
  - Uploading a downloaded Certificate PNG (decoded in-browser via `jsqr`)
  - Uploading the suspected image file itself (hashed via SHA-256 and matched against `public_cert_registry`)

### Tab 3: Anonymous Vicinity Hotspot Reporting (`src/components/HotspotMapTab.tsx`)
- Logs anonymous reports by general Addis Ababa vicinity (`bole`, `kazanchis`, `piassa`, `megenagna`, `cmc`, `mexico`, `sarbet`, `arat_kilo`) and time window (`Morning`, `Afternoon`, `Evening`, `Late Night`)—never exact street addresses.
- Stores reports in an **append-only SHA-256 hash-chained ledger** (`blockHash = SHA-256({ index, timestamp, zoneId, category, timeWindow, summary, previousHash })`) with live chain integrity verification.
- Plots color-coded heat zones on an interactive **Leaflet** map centered on Addis Ababa (`[9.0192, 38.765]`) with pre-seeded demo zones and offline zone-pill navigation.

### Tab 4: Bilingual UI (EN / አማርኛ) & Offline PWA (`src/components/SettingsPwaTab.tsx`, `src/i18n/translations.ts`)
- Translates all navigation, alerts, helplines, maps, and First-Hour Action Plans between **English** and **Amharic (`አማርኛ`)** via both the header switcher and Tab 4.
- Includes `public/manifest.webmanifest`, `public/icon.svg`, and `public/sw.js` (cache-first offline service worker) so the app works offline after initial load.

---

## 5. Tech Stack & Local Development

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons
- **Client-Side Libraries:** Web Crypto API (`crypto.subtle`), `IndexedDB`, `tesseract.js`, `jspdf`, `qrcode`, `jsqr`, `leaflet`

### Commands
```bash
npm install
npm run dev
npm run build
npm run preview
```

See [PROMPT.md](./PROMPT.md) for the full recreation specification prompt.
