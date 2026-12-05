# Full Recreation Prompt — Gasha (ጋሻ - Shield)

Use the prompt below to recreate the entire **Gasha (ጋሻ - Shield)** application from scratch with identical architecture, cryptography, UX flows, and features:

---

```text
Build a complete, responsive, local-first web application called "Gasha" (ጋሻ - Shield) using React (Vite + TypeScript), Tailwind CSS, Lucide React, Web Crypto API (crypto.subtle), IndexedDB, tesseract.js, jspdf, qrcode, jsqr, and leaflet.

Gasha is a zero-knowledge digital safety, forensic evidence preservation, and anonymous community reporting platform designed for women facing online harassment, sextortion, non-consensual AI deepfakes, and physical threats in Ethiopia. No unencrypted personal data may ever leave the browser.

### 1. ZERO-KNOWLEDGE CRYPTOGRAPHY & INDEXEDDB ARCHITECTURE
1. Create a client-side crypto module (`src/services/cryptoService.ts`):
   - Derive a non-extractable AES-GCM 256-bit CryptoKey from a 4-digit PIN using PBKDF2 (SHA-256, 150,000 iterations) and a random 16-byte salt.
   - Implement `encryptJson` and `decryptJson` using AES-GCM with a fresh random 12-byte IV per record.
   - Implement `sha256Hex` using `crypto.subtle.digest('SHA-256', ...)` and a `generateVerificationId` helper (`GASHA-DF-XXXX-XXXX-XXXX`).
2. Create an IndexedDB persistence layer (`src/services/vaultDb.ts`, DB name `gasha_zero_knowledge_v1`):
   - Object stores: `vault_meta`, `real_evidence`, `real_certificates`, `public_cert_registry`, `decoy_notes`, `hotspot_ledger`, and `app_settings`.
   - On initialization, generate separate salts and encrypted sentinel tokens (`GASHA_VAULT_VERIFIED_V1`) for:
     - Real Vault PIN: `1994`
     - Duress Decoy Vault PIN: `0000` (pre-seed 3 encrypted harmless dummy notes: market list, course schedule, monthly budget).
   - Never store plaintext PINs. Verify PIN entry by deriving the key and attempting AES-GCM decryption of the real sentinel first, then the decoy sentinel.
   - Keep the unlocked `CryptoKey` strictly in React state (RAM only); never persist keys to localStorage, sessionStorage, or cookies.

### 2. WEATHER DISGUISE, SECRET ENTRY & PANIC QUICK-EXIT
1. Default screen (`WeatherDisguise.tsx`):
   - Bright sky-blue UI functioning as a realistic Addis Ababa Weather App (sub-city selector for Central/Piazza, Bole, Yeka/Entoto; °C/°F unit toggle; current temperature, feels-like, humidity, wind, UV index, visibility, sunrise/sunset, hourly forecast, and 5-day forecast).
   - Keep `document.title` as `"Addis Ababa Weather"` while locked or in decoy mode.
2. Secret Entry (`PinModal.tsx`):
   - Tapping the `"Addis Ababa"` header 3 times within 2.5 seconds OR clicking the subtle settings gear icon opens a clean numeric PIN pad modal with masked 4-dot input and keyboard digit support.
   - `1994` opens the real Gasha Shield Vault (`#020617` / `#0f172a` high-contrast dark navy/slate UI).
   - `0000` opens `DecoyVaultView.tsx`, showing an empty documents panel and harmless personal notes with ability to add decoy notes.
3. Panic Quick-Exit:
   - Pressing `Escape` twice within 1.5 seconds OR clicking a persistent red `"Quick Exit"` button in the vault header immediately nulls out the in-memory `CryptoKey`, clears all decrypted state, resets `document.title`, and snaps back to the Weather disguise screen.

### 3. ALWAYS-ACTIVE REAL-TIME BILINGUAL THREAT TRIAGE ENGINE
Create `src/services/triageEngine.ts` supporting both English and Amharic (`አማርኛ`) keywords/phrases, monitoring both extracted OCR text and live user input across all text areas:
- Tier 1 — Immediate Physical / Sexual Danger:
  - Triggered by phrases like `rape`, `sexual assault`, `he is outside`, `at my door`, `going to kill`, `beat me`, `knife`, `gun`, `weapon`, or Amharic terms `መደፈር`, `ሊደፍረኝ`, `አስገድዶ`, `ሊገድለኝ`, `ድብደባ`, `ሊመታኝ`, `ውጪ ነው`, `በር ላይ`, `ደጃፍ ላይ`, `ስለት`, `ሽጉጥ`.
  - Immediately renders a high-priority crimson `EmergencyBanner` at the top of the vault with one-tap `tel:991` (Ethiopian Police), `tel:7711` (Women & Children / GBV Helpline), and an "Alert Safe Contact" button (using `navigator.share` / clipboard + `sms:` with the encrypted safe contact).
  - Pauses evidence/report submission buttons (`tier1Paused`) until the user clicks "I am in a safe location — Resume logging".
- Tier 2 — Digital Abuse Classification & First-Hour Action Plan:
  - Classifies incidents into `sextortion`, `deepfake`, `doxxing_stalking`, or `workplace_harassment` and immediately renders `FirstHourActionCard` right below the input/screenshot with localized step-by-step guidance (e.g., for Sextortion: do not pay via Telebirr/bank, do not delete chat before hashing screenshots, lock down Telegram/WhatsApp privacy, enable 2FA).
- Include 4 one-click `DEMO_SIMULATION_PRESETS` (Amharic+EN Sextortion, Tier 1 Immediate Danger, AI Deepfake Threat, Stalking & Doxxing) that generate a synthetic chat screenshot canvas PNG + OCR text + note for live demos.

### 4. FOUR CORE VAULT TABS
1. Tab 1 — Screenshot Evidence Locker (`EvidenceLockerTab.tsx`):
   - Drag-and-drop / file picker strictly accepting `.png`, `.jpg`, `.jpeg`, `.webp`.
   - Computes SHA-256 hash, image dimensions, and UTC ISO timestamp immediately on upload.
   - Runs on-device OCR via `tesseract.js` (`eng+amh` with graceful fallback to `eng` when offline) with live progress bar, feeding extracted text + incident notes into the triage engine.
   - Encrypts and stores exhibits in `IndexedDB` (`real_evidence`), displays decrypted thumbnails/hashes/timestamps with delete/shred support, and exports selected exhibits into a formal PDF Evidence Pack (`jspdf`) ready for police (`991`) or EWLA legal aid.
2. Tab 2 — AI Deepfake / Non-Consensual Media Tamper-Seal & QR (`DeepfakeSealTab.tsx`):
   - Uploads a manipulated/non-consensual image, computes its SHA-256 hash, generates a `GASHA-DF-...` Verification ID and ISO timestamp, encodes a JSON verification payload into a scannable QR code (`qrcode`), encrypts the full record into `real_certificates`, and writes a zero-PII record (`verificationId`, `imageHash`, `timestamp`, `status: "Flagged as Unauthorized / Manipulated Media"`, `category`) to `public_cert_registry`.
   - Exports downloadable PDF (`jspdf`) and PNG canvas certificates.
   - Provides a "Verify Certificate / Scan QR" modal supporting lookup by Verification ID, SHA-256 hash, QR JSON text, uploaded Certificate QR PNG (decoded in-browser with `jsqr`), or uploaded suspected media file (hashed and matched against `public_cert_registry`) without exposing victim identity.
3. Tab 3 — Anonymous Vicinity Hotspot Reporting (`HotspotMapTab.tsx`):
   - Lets users submit anonymous reports (`Harassment`, `Stalking`, `Workplace Abuse`, `Physical Threat`) tagged to general Addis Ababa neighborhood zones (`Bole`, `Kazanchis`, `Piassa`, `Megenagna`, `CMC`, `Mexico`, `Sarbet`, `4 Kilo`) and time windows (`Morning`, `Afternoon`, `Evening`, `Late Night`) rather than exact street addresses.
   - Appends each report to a tamper-proof SHA-256 hash-chained `hotspot_ledger` pre-seeded with realistic demo blocks and displays a live chain-integrity verification badge.
   - Renders an interactive `Leaflet` map centered on Addis Ababa (`[9.0192, 38.765]`) with color-coded risk circles (`L.circle`), popups showing peak times and recent reports, and quick zone pills that work even offline.
4. Tab 4 — Bilingual UI (EN / አማርኛ) & Offline PWA (`SettingsPwaTab.tsx`, `src/i18n/translations.ts`):
   - Provide both a prominent EN / አማርኛ switcher in the vault header and a full settings panel translating all tabs, Tier 1 alerts, helplines, and First-Hour Action Plans.
   - Include an encrypted Safe Contact form (`app_settings`), online/offline network status, Service Worker registration status, and a `public/manifest.webmanifest` + `public/sw.js` cache-first Service Worker for full offline PWA support.
```
