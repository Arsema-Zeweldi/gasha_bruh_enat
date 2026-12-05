import type { AbuseCategory, HotspotCategory, Language, TimeWindow } from '../types/gasha';

export interface FirstHourPlan {
  title: string;
  subtitle: string;
  steps: string[];
  helplineNote: string;
}

export interface Translations {
  appName: string;
  quickExit: string;
  quickExitHint: string;
  vaultSecuredBadge: string;
  vaultDecoyBadge: string;
  tabs: {
    evidence: string;
    deepfake: string;
    hotspots: string;
    settings: string;
  };
  pinModal: {
    title: string;
    subtitle: string;
    enterPin: string;
    unlockBtn: string;
    clearBtn: string;
    cancelBtn: string;
    invalidPin: string;
    hintText: string;
  };
  emergency: {
    badge: string;
    title: string;
    subtitle: string;
    pausedNotice: string;
    callPolice: string;
    callHelpline: string;
    shareSafeContact: string;
    alertCopied: string;
    dismissConfirm: string;
    matchedLabel: string;
  };
  triage: {
    activeMonitor: string;
    tier2Badge: string;
    firstHourTitle: string;
    detectedCategory: string;
    matchedTerms: string;
  };
  actionPlans: Record<AbuseCategory, FirstHourPlan>;
  evidenceTab: {
    title: string;
    subtitle: string;
    dropzoneTitle: string;
    dropzoneDesc: string;
    screenshotOnlyWarn: string;
    noteLabel: string;
    notePlaceholder: string;
    simulateTitle: string;
    ocrScanning: string;
    ocrReady: string;
    saveEncryptedBtn: string;
    savingBtn: string;
    lockedByTier1: string;
    vaultEmpty: string;
    vaultTitle: string;
    selectAll: string;
    exportPdfBtn: string;
    pdfSummaryPlaceholder: string;
    shaLabel: string;
    timestampLabel: string;
    deleteBtn: string;
  };
  deepfakeTab: {
    title: string;
    subtitle: string;
    uploadLabel: string;
    categoryLabel: string;
    platformLabel: string;
    platformPlaceholder: string;
    generateBtn: string;
    verifyOpenBtn: string;
    certListTitle: string;
    downloadPdf: string;
    downloadPng: string;
    verifyModalTitle: string;
    verifyModalDesc: string;
    verifyPlaceholder: string;
    verifyBtn: string;
    verifyImageBtn: string;
    verifyFound: string;
    verifyNotFound: string;
    zeroPiiNotice: string;
  };
  hotspotTab: {
    title: string;
    subtitle: string;
    zoneLabel: string;
    categoryLabel: string;
    timeLabel: string;
    summaryLabel: string;
    summaryPlaceholder: string;
    submitBtn: string;
    ledgerTitle: string;
    ledgerValid: string;
    ledgerInvalid: string;
    reportsCount: string;
    mapHint: string;
    categories: Record<HotspotCategory, string>;
    timeWindows: Record<TimeWindow, string>;
  };
  settingsTab: {
    title: string;
    subtitle: string;
    langCardTitle: string;
    langCardDesc: string;
    safeContactTitle: string;
    safeContactDesc: string;
    contactName: string;
    contactPhone: string;
    contactRelation: string;
    saveContactBtn: string;
    contactSaved: string;
    pwaTitle: string;
    pwaOnline: string;
    pwaOffline: string;
    swActive: string;
    swPending: string;
    cryptoTitle: string;
    cryptoDesc: string;
    wipeMemoryBtn: string;
  };
  decoyVault: {
    newNoteBtn: string;
    noteTitlePlaceholder: string;
    noteBodyPlaceholder: string;
    saveNoteBtn: string;
    emptyLockerTitle: string;
    emptyLockerDesc: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Gasha (ጋሻ)',
    quickExit: 'Quick Exit',
    quickExitHint: 'Press Esc ×2',
    vaultSecuredBadge: 'AES-256-GCM Zero-Knowledge Active',
    vaultDecoyBadge: 'Local Notes Vault',
    tabs: {
      evidence: 'Evidence Locker',
      deepfake: 'Deepfake Seal & QR',
      hotspots: 'Safety Map',
      settings: 'Language & PWA',
    },
    pinModal: {
      title: 'Display Preferences',
      subtitle: 'Enter access PIN to manage local weather calibration & saved notes',
      enterPin: 'Enter 4-digit PIN',
      unlockBtn: 'Unlock',
      clearBtn: 'Clear',
      cancelBtn: 'Back to Weather',
      invalidPin: 'Incorrect PIN. Please try again.',
      hintText: 'Demo PINs — Vault: 1994 | Duress Decoy: 0000',
    },
    emergency: {
      badge: 'TIER 1 • IMMEDIATE PHYSICAL / SEXUAL DANGER DETECTED',
      title: 'Your Immediate Safety Comes First',
      subtitle:
        'Our threat engine detected imminent physical or sexual violence indicators. Standard logging has been paused so you can reach help immediately.',
      pausedNotice:
        'Standard evidence submission is paused while an active Tier 1 alert is displayed. Call emergency services or acknowledge safety below to resume.',
      callPolice: 'Call 991 (Ethiopian Police)',
      callHelpline: 'Call 7711 (Women & GBV Helpline)',
      shareSafeContact: 'Alert Safe Contact',
      alertCopied: 'Emergency SOS message copied & ready to share!',
      dismissConfirm: 'I am in a safe location — Resume logging',
      matchedLabel: 'Detected Danger Signals:',
    },
    triage: {
      activeMonitor: 'Real-Time Bilingual Threat Engine Active (EN / አማርኛ)',
      tier2Badge: 'TIER 2 • DIGITAL ABUSE DETECTED',
      firstHourTitle: 'First-Hour Action Plan',
      detectedCategory: 'Classification',
      matchedTerms: 'Matched Signals',
    },
    actionPlans: {
      sextortion: {
        title: 'Sextortion / Blackmail Response Plan',
        subtitle: 'Immediate protective steps to stop escalation and preserve forensic proof.',
        steps: [
          '1. Do NOT pay — sending money via Telebirr or bank transfer almost always triggers higher demands.',
          '2. Do NOT delete the chat or block the perpetrator yet until screenshots and usernames/IDs are hashed in Gasha.',
          '3. Lock down Telegram, WhatsApp, and Facebook privacy settings (hide phone number, last seen, and profile photo from strangers).',
          '4. Enable Two-Step Verification (2FA) on all accounts and report the account to the platform after hashing evidence.',
        ],
        helplineNote:
          'Need confidential guidance? Call 7711 (Ethiopian Women & Children / GBV Helpline) or contact EWLA (Ethiopian Women Lawyers Association).',
      },
      deepfake: {
        title: 'Non-Consensual AI Deepfake Response Plan',
        subtitle: 'Prove fabrication early and initiate rapid platform takedowns.',
        steps: [
          '1. Do NOT confront the perpetrator alone or share the manipulated image further.',
          '2. Use Tab 2 (Deepfake Seal & QR) right now to generate a Cryptographic Tamper Certificate with the SHA-256 hash and timestamp.',
          '3. Capture screenshots showing where the synthetic media was posted, including URLs and account handles.',
          '4. Submit platform takedown requests attaching your Verification ID so moderators/employers recognize it as unauthorized manipulated media.',
        ],
        helplineNote:
          'Legal & psychosocial support is available via 7711 or local Women & Social Affairs bureaus.',
      },
      doxxing_stalking: {
        title: 'Doxxing & Stalking Response Plan',
        subtitle: 'Secure your physical location and digital footprint immediately.',
        steps: [
          '1. Turn OFF live location sharing across Telegram, WhatsApp, Snapchat, and Google Maps immediately.',
          '2. Vary your daily commute routes and avoid isolated transit stops; notify a trusted friend or family member of your schedule.',
          '3. Hash screenshots of leaked phone numbers, addresses, or threatening messages before channels delete them.',
          '4. If you suspect someone is physically nearby, press Quick Exit or call 991 / 7711 immediately.',
        ],
        helplineNote:
          'Check Tab 3 (Safety Map) for recent neighborhood alerts or report the vicinity anonymously.',
      },
      workplace_harassment: {
        title: 'Workplace / Verbal Harassment Response Plan',
        subtitle: 'Build an unalterable chronological record to protect your livelihood.',
        steps: [
          '1. Save every abusive message, voice-note transcript, or email with its exact date and time inside the Evidence Locker.',
          '2. Write factual notes immediately after verbal incidents (who was present, exact words, location, time).',
          '3. Back up your encrypted PDF Evidence Pack offline before escalating to HR, union representatives, or legal aid.',
          '4. Contact EWLA or Ministry of Women & Social Affairs for free legal advocacy.',
        ],
        helplineNote:
          'You can also log an anonymous vicinity report in Tab 3 without naming yourself.',
      },
    },
    evidenceTab: {
      title: 'Screenshot Evidence Locker & Instant Triage',
      subtitle:
        'Screenshots are hashed with SHA-256, scanned on-device via Tesseract OCR (EN + አማርኛ), and encrypted with AES-256-GCM before touching IndexedDB.',
      dropzoneTitle: 'Drop Screenshot Image Here or Click to Upload',
      dropzoneDesc: 'Strictly accepts screenshot images (.png, .jpg, .webp) to preserve visual metadata',
      screenshotOnlyWarn: 'Only screenshot image files (.png, .jpg, .jpeg, .webp) are accepted.',
      noteLabel: 'Encrypted Incident Note (Monitored Live by Triage Engine)',
      notePlaceholder:
        'Describe what happened in English or አማርኛ (e.g., threats, Telebirr demands, account handle, location)...',
      simulateTitle: 'Live Judge Demo: One-Click Threat Simulation',
      ocrScanning: 'Scanning screenshot on-device (Tesseract OCR)...',
      ocrReady: 'On-device OCR complete',
      saveEncryptedBtn: 'Encrypt & Seal Evidence in Vault',
      savingBtn: 'Encrypting (AES-256-GCM)...',
      lockedByTier1: 'Paused by Tier 1 Emergency Alert — Prioritize Safety Above',
      vaultEmpty: 'No encrypted evidence stored yet. Upload a screenshot or run a simulation above.',
      vaultTitle: 'Sealed Evidence Exhibits',
      selectAll: 'Select All',
      exportPdfBtn: 'Export Tamper-Proof PDF Pack',
      pdfSummaryPlaceholder: 'Optional case context summary for police / EWLA legal aid...',
      shaLabel: 'SHA-256 Digest',
      timestampLabel: 'Trusted Timestamp',
      deleteBtn: 'Shred Exhibit',
    },
    deepfakeTab: {
      title: 'AI Deepfake / Non-Consensual Media Tamper-Seal',
      subtitle:
        'Generate a zero-PII cryptographic proof & scannable QR certificate proving an image is unauthorized or AI-manipulated without exposing your identity.',
      uploadLabel: 'Upload Manipulated / Non-Consensual Image',
      categoryLabel: 'Media Manipulation Type',
      platformLabel: 'Platform / Channel Observed (Optional)',
      platformPlaceholder: 'e.g., Telegram group, TikTok, Facebook...',
      generateBtn: 'Compute SHA-256 Seal & Issue QR Certificate',
      verifyOpenBtn: 'Verify Certificate / Scan QR',
      certListTitle: 'Issued Tamper-Seal Certificates',
      downloadPdf: 'Download PDF Certificate',
      downloadPng: 'Download PNG Badge',
      verifyModalTitle: 'Verify Tamper-Seal Certificate (Zero-PII Lookup)',
      verifyModalDesc:
        'Authorities, employers, or platforms can enter a Verification ID, paste QR data, upload a Certificate QR PNG, or upload the suspected image to verify its SHA-256 hash without revealing the victim’s identity.',
      verifyPlaceholder: 'Enter Verification ID (e.g. GASHA-DF-...) or SHA-256 hash',
      verifyBtn: 'Verify Record',
      verifyImageBtn: 'Verify by Uploading Image / QR PNG',
      verifyFound: 'VERIFIED MATCH: Flagged as Unauthorized / Manipulated Media',
      verifyNotFound: 'No matching certificate record found in local registry.',
      zeroPiiNotice:
        'Privacy Guarantee: No victim name, phone number, or original photo is stored in the public verification registry.',
    },
    hotspotTab: {
      title: 'Anonymous Vicinity Hotspot Reporting',
      subtitle:
        'Report incidents by general Addis Ababa neighborhood zone (never exact street addresses). Every report is locked into an append-only SHA-256 hash chain.',
      zoneLabel: 'General Neighborhood / Vicinity Zone',
      categoryLabel: 'Incident Type',
      timeLabel: 'Time Window',
      summaryLabel: 'Anonymized Safety Warning (No Names / Addresses)',
      summaryPlaceholder: 'Describe general pattern (e.g., harassment near taxi stop after 8 PM)...',
      submitBtn: 'Append to Hash-Chained Ledger',
      ledgerTitle: 'Tamper-Proof Hash-Chained Ledger',
      ledgerValid: 'Hash Chain Integrity Verified',
      ledgerInvalid: 'Chain Integrity Mismatch Detected',
      reportsCount: 'reports',
      mapHint: 'Click any shaded zone on the Addis Ababa map to inspect recent warnings and peak hours.',
      categories: {
        Harassment: 'Street / Online Harassment',
        Stalking: 'Stalking / Following',
        'Workplace Abuse': 'Workplace Abuse',
        'Physical Threat': 'Physical Threat',
      },
      timeWindows: {
        Morning: 'Morning (06:00 - 12:00)',
        Afternoon: 'Afternoon (12:00 - 17:00)',
        Evening: 'Evening (17:00 - 21:00)',
        'Late Night': 'Late Night (21:00 - 06:00)',
      },
    },
    settingsTab: {
      title: 'Bilingual UI (EN / አማርኛ) & Offline PWA Control',
      subtitle:
        'Configure interface language, encrypted emergency safe contact, and verify offline readiness.',
      langCardTitle: 'Interface Language / የቋንቋ ምርጫ',
      langCardDesc:
        'Switch all navigation, Tier 1 danger alerts, helplines, and First-Hour Action Plans between English and Amharic.',
      safeContactTitle: 'Encrypted Emergency Safe Contact',
      safeContactDesc:
        'Stored strictly encrypted with your AES-256 key. Used for one-tap Tier 1 emergency SOS alerts.',
      contactName: 'Trusted Contact Name',
      contactPhone: 'Phone Number (e.g. +251 9...)',
      contactRelation: 'Relationship (e.g. Sister, Friend)',
      saveContactBtn: 'Encrypt & Save Contact',
      contactSaved: 'Safe contact encrypted in IndexedDB.',
      pwaTitle: 'Offline PWA & Service Worker Status',
      pwaOnline: 'Network Online (Offline Cache Active)',
      pwaOffline: '100% Offline Mode — Vault & Crypto Running Locally',
      swActive: 'Service Worker Registered & Ready Offline',
      swPending: 'Service Worker Supported (Standalone Local Cache)',
      cryptoTitle: 'Zero-Knowledge Architecture Summary',
      cryptoDesc:
        'PBKDF2-SHA256 (150,000 iterations) derives an unextractable AES-GCM 256-bit key in RAM. Pressing Esc twice or clicking Quick Exit wipes keys instantly.',
      wipeMemoryBtn: 'Lock Vault & Wipe RAM Keys Now',
    },
    decoyVault: {
      newNoteBtn: 'Add Note',
      noteTitlePlaceholder: 'Note title...',
      noteBodyPlaceholder: 'Write personal reminder or list...',
      saveNoteBtn: 'Save Note',
      emptyLockerTitle: 'No Documents Saved',
      emptyLockerDesc: 'Your local storage space is clean and ready.',
    },
  },
  am: {
    appName: 'ጋሻ (Gasha)',
    quickExit: 'ፈጣን መውጫ',
    quickExitHint: 'Esc ×2 ይጫኑ',
    vaultSecuredBadge: 'AES-256-GCM ዜሮ-እውቀት ምስጠራ ንቁ ነው',
    vaultDecoyBadge: 'የግል ማስታወሻ ካዝና',
    tabs: {
      evidence: 'የማስረጃ ካዝና',
      deepfake: 'የዲፕፌክ ማረጋገጫ QR',
      hotspots: 'የደህንነት ካርታ',
      settings: 'ቋንቋ እና ኦፍላይን',
    },
    pinModal: {
      title: 'የማሳያ ቅንብሮች',
      subtitle: 'የአየር ሁኔታ ቅንብር እና የግል ማስታወሻዎችን ለመክፈት ፒን ያስገቡ',
      enterPin: 'ባለ 4-አሃዝ ፒን ያስገቡ',
      unlockBtn: 'ክፈት',
      clearBtn: 'አጽዳ',
      cancelBtn: 'ወደ አየር ሁኔታ ተመለስ',
      invalidPin: 'የተሳሳተ ፒን ነው። እባክዎ እንደገና ይሞክሩ።',
      hintText: 'የሙከራ ፒኖች — ዋና ካዝና: 1994 | የማታለያ ካዝና: 0000',
    },
    emergency: {
      badge: 'ደረጃ 1 • አስቸኳይ የአካል ወይም የወሲብ ጥቃት አደጋ ተገኝቷል',
      title: 'ቅድሚያ ለአፋጣኝ ደህንነትዎ!',
      subtitle:
        'የአደጋ መለያ ሲስተሙ አስቸኳይ የአካል ወይም የወሲብ ጥቃት ምልክቶችን አግኝቷል። አፋጣኝ እርዳታ እንዲያገኙ መደበኛ ምዝገባ ታግዷል።',
      pausedNotice:
        'የደረጃ 1 ማስጠንቀቂያ እስካለ ድረስ መደበኛ ምዝገባ ቆሟል። የአደጋ ጊዜ እርዳታ ይደውሉ ወይም ደህንነትዎን ከዚህ በታች ያረጋግጡ።',
      callPolice: '991 ይደውሉ (የኢትዮጵያ ፖሊስ)',
      callHelpline: '7711 ይደውሉ (የሴቶች እና ህጻናት እርዳታ)',
      shareSafeContact: 'ለታማኝ ሰው ማስጠንቀቂያ ላክ',
      alertCopied: 'የአደጋ ጊዜ መልዕክት ተቀድቷል — ለመላክ ዝግጁ ነው!',
      dismissConfirm: 'ደህንነቱ በተጠበቀ ቦታ ነኝ — ምዝገባውን ቀጥል',
      matchedLabel: 'የተገኙ የአደጋ ምልክቶች:',
    },
    triage: {
      activeMonitor: 'የቀጥታ የአማርኛ እና እንግሊዝኛ አደጋ መለያ ንቁ ነው',
      tier2Badge: 'ደረጃ 2 • የዲጂታል ጥቃት ተገኝቷል',
      firstHourTitle: 'የመጀመሪያው ሰዓት የድርጊት መርሃ ግብር',
      detectedCategory: 'የጥቃት አይነት',
      matchedTerms: 'የተገኙ ቃላት',
    },
    actionPlans: {
      sextortion: {
        title: 'የገንዘብ ማስፈራሪያ (Sextortion) የመከላከያ እርምጃ',
        subtitle: 'ጥቃቱን ለማስቆም እና ህጋዊ ማስረጃ ለመያዝ አፋጣኝ እርምጃዎች።',
        steps: [
          '1. ገንዘብ አይክፈሉ — በቴሌብር ወይም በባንክ መክፈል ተጨማሪ ገንዘብ እንዲጠይቁ ያደርጋል እንጂ አያስቆማቸውም።',
          '2. ስክሪንሾቶችን በጋሻ (Gasha) ካዝና ውስጥ SHA-256 ሃሽ እስኪደረጉ ድረስ ውይይቱን አያጥፉ ወይም ብሎክ አያድርጉ።',
          '3. የቴሌግራም፣ የዋትስአፕ እና የፌስቡክ የግል መረጃ ቅንብሮችን ይዝጉ (ስልክ ቁጥር እና ፎቶ ለማያውቋቸው ሰዎች ይደብቁ)።',
          '4. ባለ ሁለት ደረጃ ማረጋገጫ (2FA) ያብሩ እና ማስረጃውን ካረጋገጡ በኋላ አካውንቱን ሪፖርት ያድርጉ።',
        ],
        helplineNote:
          'ምስጢራዊ እርዳታ ይፈልጋሉ? በ 7711 ይደውሉ ወይም የኢትዮጵያ የህግ ባለሙያ ሴቶች ማህበርን (EWLA) ያግኙ።',
      },
      deepfake: {
        title: 'ያለ ፈቃድ የተቀነባበረ ኤአይ ዲፕፌክ (AI Deepfake) መከላከያ',
        subtitle: 'ፎቶው የተቀነባበረ መሆኑን በማስረጃ ያረጋግጡ እና ከማህበራዊ ሚዲያ ያስወግዱ።',
        steps: [
          '1. ከጥቃት አድራሹ ጋር ብቻዎን አይነጋገሩ ወይም የተቀነባበረውን ምስል ለሌሎች አያጋሩ።',
          '2. አሁኑኑ ክፍል 2 (የዲፕፌክ ማረጋገጫ QR) በመጠቀም SHA-256 ሃሽ እና የጊዜ ማህተም ያለው የምስክር ወረቀት ያውጡ።',
          '3. ምስሉ የተለጠፈባቸውን ገጾች፣ ሊንኮች እና የአካውንት ስሞች ስክሪንሾት ያንሱ።',
          '4. የማረጋገጫ መታወቂያውን (Verification ID) በመያዝ ለማህበራዊ ሚዲያ ኩባንያዎች ወይም ለስራ ቦታ ያቅርቡ።',
        ],
        helplineNote:
          'የህግ እና የስነ-ልቦና ድጋፍ በ 7711 ወይም በሴቶች እና ማህበራዊ ጉዳይ ቢሮ ማግኘት ይችላሉ።',
      },
      doxxing_stalking: {
        title: 'የግል መረጃ ማጋለጥ እና መከታተል (Stalking) መከላከያ',
        subtitle: 'አካላዊ ደህንነትዎን እና የቦታ መረጃዎን አሁኑኑ ይጠብቁ።',
        steps: [
          '1. በቴሌግራም፣ በዋትስአፕ እና በጎግል ካርታ ላይ ያለውን የቀጥታ ቦታ ማጋሪያ (Live Location) አሁኑኑ ያጥፉ።',
          '2. የዕለት ተዕለት የመጓጓዣ መንገድዎን ይቀይሩ፤ ለታመነ ጓደኛ ወይም ቤተሰብ ያሉበትን ሁኔታ ያሳውቁ።',
          '3. የስልክ ቁጥርዎ ወይም አድራሻዎ የተለጠፈባቸውን ቻናሎች ከመጥፋታቸው በፊት ስክሪንሾት አድርገው ያስቀምጡ።',
          '4. ሰው በቅርብ የሚከታተልዎት ከመሰለዎት ፈጣን መውጫን ይጫኑ ወይም 991 / 7711 ይደውሉ።',
        ],
        helplineNote:
          'ስምዎን ሳይገልጹ በክፍል 3 (የደህንነት ካርታ) ላይ የሰፈር ማስጠንቀቂያ ማስገባት ይችላሉ።',
      },
      workplace_harassment: {
        title: 'የስራ ቦታ ትንኮሳ እና የቃል ጥቃት መከላከያ',
        subtitle: 'ስራዎን እና መብትዎን ለመጠበቅ የማይቀየር የጊዜ ማስረጃ ያደራጁ።',
        steps: [
          '1. የሚደርሱብዎትን የማስፈራሪያ መልዕክቶች ወይም ኢሜይሎች ከትክክለኛ ቀንና ሰዓት ጋር በማስረጃ ካዝናው ውስጥ ያስቀምጡ።',
          '2. የቃል ትንኮሳ ሲደርስብዎት ወዲያውኑ የነበሩ ምስክሮችን፣ ቃላቱን እና ሰዓቱን በማስታወሻ ይመዝግቡ።',
          '3. ለሰው ኃይል ክፍል (HR) ወይም ለህግ አካላት ከማቅረብዎ በፊት የተመሰጠረውን የPDF ማስረጃ ፓኬጅ ያውርዱ።',
          '4. ነጻ የህግ ድጋፍ ለማግኘት የኢትዮጵያ የህግ ባለሙያ ሴቶች ማህበርን (EWLA) ያማክሩ።',
        ],
        helplineNote:
          'በክፍል 3 ላይ ማንነትዎን ሳይገልጹ የስራ ቦታ አካባቢ ማስጠንቀቂያ ማጋራት ይችላሉ።',
      },
    },
    evidenceTab: {
      title: 'የስክሪንሾት ማስረጃ ካዝና እና ፈጣን ትንተና',
      subtitle:
        'ስክሪንሾቶች በSHA-256 ይታተማሉ፣ በመሳሪያዎ ላይ በTesseract OCR (EN + አማርኛ) ይነበባሉ፣ እና በAES-256-GCM ተመስጥረው ይቀመጣሉ።',
      dropzoneTitle: 'ስክሪንሾት ምስል እዚህ ይጣሉ ወይም ለመምረጥ ይጫኑ',
      dropzoneDesc: 'ትክክለኛ ማስረጃ ለመጠበቅ የስክሪንሾት ምስሎችን (.png, .jpg, .webp) ብቻ ይቀበላል',
      screenshotOnlyWarn: 'የስክሪንሾት ምስል ፋይሎች (.png, .jpg, .jpeg, .webp) ብቻ ይፈቀዳሉ።',
      noteLabel: 'የተመሰጠረ የጥቃት ማስታወሻ (በቀጥታ ይመረመራል)',
      notePlaceholder:
        'የተፈጠረውን ሁኔታ በአማርኛ ወይም በእንግሊዝኛ ይጻፉ (ለምሳሌ፡ ማስፈራሪያ፣ የቴሌብር ጥያቄ፣ አካውንት)...',
      simulateTitle: 'የቀጥታ ሙከራ (Demo): የአደጋ መልዕክትን በአንድ ጠቅታ ይሞክሩ',
      ocrScanning: 'በመሳሪያዎ ላይ OCR በማንበብ ላይ...',
      ocrReady: 'የመሳሪያ ላይ OCR ተጠናቋል',
      saveEncryptedBtn: 'ማስረጃውን መስጥር እና በካዝና አስቀምጥ',
      savingBtn: 'በመመስጠር ላይ (AES-256-GCM)...',
      lockedByTier1: 'በደረጃ 1 አስቸኳይ ማስጠንቀቂያ ታግዷል — ቅድሚያ ለደህንነትዎ',
      vaultEmpty: 'እስካሁን የተቀመጠ ማስረጃ የለም። ስክሪንሾት ይጫኑ ወይም ከላይ ያለውን ሙከራ ይጠቀሙ።',
      vaultTitle: 'የተመሰጠሩ እና የታተሙ ማስረጃዎች',
      selectAll: 'ሁሉንም ምረጥ',
      exportPdfBtn: 'ያልተነካ የPDF ማስረጃ ፓኬጅ አውርድ',
      pdfSummaryPlaceholder: 'ለፖሊስ ወይም ለህግ እርዳታ አጭር የጉዳይ ማጠቃለያ...',
      shaLabel: 'SHA-256 ሃሽ',
      timestampLabel: 'የታመነ የጊዜ ማህተም',
      deleteBtn: 'ማስረጃ አጥፋ',
    },
    deepfakeTab: {
      title: 'የኤአይ ዲፕፌክ / ያለ ፈቃድ የተቀነባበረ ምስል ማረጋገጫ QR',
      subtitle:
        'ማንነትዎን ሳያጋልጡ ምስሉ የውሸት ወይም ያለ ፈቃድ የተቀነባበረ መሆኑን የሚያረጋግጥ ክሪፕቶግራፊክ ማህተም እና QR ያውጡ።',
      uploadLabel: 'የተቀነባበረ / ያለ ፈቃድ የተሰራ ምስል ይጫኑ',
      categoryLabel: 'የምስል ጥቃት አይነት',
      platformLabel: 'ምስሉ የታየበት መድረክ (አማራጭ)',
      platformPlaceholder: 'ለምሳሌ፡ ቴሌግራም ግሩፕ፣ ቲክቶክ፣ ፌስቡክ...',
      generateBtn: 'SHA-256 ማህተም እና QR የምስክር ወረቀት አውጣ',
      verifyOpenBtn: 'የምስክር ወረቀት / QR አረጋግጥ',
      certListTitle: 'የተሰጡ የማረጋገጫ የምስክር ወረቀቶች',
      downloadPdf: 'PDF የምስክር ወረቀት አውርድ',
      downloadPng: 'PNG ባጅ አውርድ',
      verifyModalTitle: 'የምስክር ወረቀት ማረጋገጫ (ማንነት የማይገልጽ)',
      verifyModalDesc:
        'ፖሊስ፣ አሰሪዎች ወይም ሚዲያዎች የማረጋገጫ መታወቂያ (ID)፣ የQR PNG ወይም ምስሉን በማስገባት የተጎጂዋን ማንነት ሳያዩ ትክክለኛነቱን ማረጋገጥ ይችላሉ።',
      verifyPlaceholder: 'የማረጋገጫ መታወቂያ (GASHA-DF-...) ወይም SHA-256 ያስገቡ',
      verifyBtn: 'አረጋግጥ',
      verifyImageBtn: 'ምስል ወይም QR PNG በመጫን አረጋግጥ',
      verifyFound: 'ተረጋግጧል: ያለ ፈቃድ የተቀነባበረ / ሀሰተኛ ምስል ተብሎ የተመዘገበ',
      verifyNotFound: 'በመዝገቡ ውስጥ ተዛማጅ የምስክር ወረቀት አልተገኘም።',
      zeroPiiNotice:
        'የግላዊነት ዋስትና: የተጎጂዋ ስም፣ ስልክ ወይም ፎቶ በሕዝብ ማረጋገጫ መዝገብ ውስጥ አይቀመጥም።',
    },
    hotspotTab: {
      title: 'ማንነት የማይገልጽ የአካባቢ ስጋት ሪፖርት',
      subtitle:
        'ትክክለኛ አድራሻ ሳይገልጹ በአዲስ አበባ ሰፈሮች ደረጃ ሪፖርት ያድርጉ። እያንዳንዱ ሪፖርት በSHA-256 ሰንሰለት (Hash Chain) ይጠበቃል።',
      zoneLabel: 'ሰፈር / አካባቢ',
      categoryLabel: 'የጥቃት አይነት',
      timeLabel: 'የሰዓት ክፍል',
      summaryLabel: 'አጭር ማስጠንቀቂያ (ያለ ስም እና አድራሻ)',
      summaryPlaceholder: 'ሁኔታውን በአጭሩ ይግለጹ (ለምሳሌ፡ ከምሽቱ 2 ሰዓት በኋላ በታክሲ ማቆሚያ ትንኮሳ)...',
      submitBtn: 'ወደ ሃሽ-ሰንሰለት መዝገብ ጨምር',
      ledgerTitle: 'ያልተነካ የሃሽ-ሰንሰለት መዝገብ',
      ledgerValid: 'የሃሽ ሰንሰለት ትክክለኛነት ተረጋግጧል',
      ledgerInvalid: 'የሰንሰለት ለውጥ ተገኝቷል',
      reportsCount: 'ሪፖርቶች',
      mapHint: 'የቅርብ ጊዜ ማስጠንቀቂያዎችን ለማየት በአዲስ አበባ ካርታ ላይ ያሉትን ክቦች ይጫኑ።',
      categories: {
        Harassment: 'የመንገድ / የኦንላይን ትንኮሳ',
        Stalking: 'መከታተል (Stalking)',
        'Workplace Abuse': 'የስራ ቦታ ጥቃት',
        'Physical Threat': 'የአካል ማስፈራሪያ',
      },
      timeWindows: {
        Morning: 'ጠዋት (12:00 - 6:00)',
        Afternoon: 'ከሰዓት (6:00 - 11:00)',
        Evening: 'ምሽት (11:00 - 3:00)',
        'Late Night': 'ሌሊት (3:00 - 12:00)',
      },
    },
    settingsTab: {
      title: 'ቋንቋ (EN / አማርኛ) እና ኦፍላይን PWA ቅንብር',
      subtitle:
        'የመተግበሪያውን ቋንቋ፣ የተመሰጠረ የአደጋ ጊዜ ተጠሪ እና የኦፍላይን ዝግጁነትን ያስተካክሉ።',
      langCardTitle: 'የቋንቋ ምርጫ / Interface Language',
      langCardDesc:
        'ሁሉንም አሰሳዎች፣ የደረጃ 1 ማስጠንቀቂያዎችን፣ የእርዳታ ስልኮችን እና የድርጊት መርሃ ግብሮችን ወደ አማርኛ ወይም እንግሊዝኛ ይቀይሩ።',
      safeContactTitle: 'የተመሰጠረ የአደጋ ጊዜ ታማኝ ሰው',
      safeContactDesc:
        'በAES-256 ቁልፍዎ ተመስጥሮ ይቀመጣል። በደረጃ 1 አደጋ ጊዜ ፈጣን መልዕክት ለመላክ ያገለግላል።',
      contactName: 'የታማኝ ሰው ስም',
      contactPhone: 'ስልክ ቁጥር (ለምሳሌ +251 9...)',
      contactRelation: 'ዝምድና (ለምሳሌ እህት፣ ጓደኛ)',
      saveContactBtn: 'መስጥር እና አስቀምጥ',
      contactSaved: 'ታማኝ ሰው በIndexedDB ውስጥ ተመስጥሮ ተቀምጧል።',
      pwaTitle: 'ኦፍላይን PWA እና Service Worker ሁኔታ',
      pwaOnline: 'ኢንተርኔት አለ (የኦፍላይን መሸጎጫ ንቁ ነው)',
      pwaOffline: '100% ኦፍላይን ሁኔታ — ካዝናው ያለ ኢንተርኔት እየሰራ ነው',
      swActive: 'Service Worker ተመዝግቧል — ያለ ኢንተርኔት ይሰራል',
      swPending: 'Service Worker ዝግጁ ነው (የአካባቢ መሸጎጫ)',
      cryptoTitle: 'የዜሮ-እውቀት (Zero-Knowledge) ደህንነት መግለጫ',
      cryptoDesc:
        'PBKDF2-SHA256 (150,000 ዙር) በRAM ውስጥ AES-GCM 256-bit ቁልፍ ይፈጥራል። Esc ሁለት ጊዜ ሲጫኑ ወይም ፈጣን መውጫን ሲነኩ ቁልፉ ወዲያው ይጠፋል።',
      wipeMemoryBtn: 'ካዝናውን ዝጋ እና ቁልፎችን ከRAM አጥፋ',
    },
    decoyVault: {
      newNoteBtn: 'ማስታወሻ ጨምር',
      noteTitlePlaceholder: 'ርዕስ...',
      noteBodyPlaceholder: 'የግል ማስታወሻ ወይም ዝርዝር ይጻፉ...',
      saveNoteBtn: 'አስቀምጥ',
      emptyLockerTitle: 'ምንም የተቀመጠ ሰነድ የለም',
      emptyLockerDesc: 'የአካባቢ ማከማቻዎ ንጹህ እና ዝግጁ ነው።',
    },
  },
};
