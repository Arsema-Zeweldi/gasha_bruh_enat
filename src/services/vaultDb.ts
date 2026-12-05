import {
  decryptJson,
  deriveAesKeyFromPin,
  encryptJson,
  generateRandomBase64,
  sha256Hex,
} from './cryptoService';
import type {
  AddisZone,
  DecoyNote,
  DeepfakeCertificateRecord,
  EncryptedBlob,
  EvidenceRecord,
  HotspotCategory,
  LedgerBlock,
  PublicCertRegistryEntry,
  SafeContact,
  TimeWindow,
} from '../types/gasha';

const DB_NAME = 'gasha_zero_knowledge_v1';
const DB_VERSION = 1;

const STORES = {
  VAULT_META: 'vault_meta',
  REAL_EVIDENCE: 'real_evidence',
  REAL_CERTIFICATES: 'real_certificates',
  PUBLIC_CERT_REGISTRY: 'public_cert_registry',
  DECOY_NOTES: 'decoy_notes',
  HOTSPOT_LEDGER: 'hotspot_ledger',
  APP_SETTINGS: 'app_settings',
} as const;

interface VaultMetaRecord {
  id: 'real' | 'decoy';
  salt: string;
  sentinelIv: string;
  sentinelCipher: string;
  createdAt: string;
}

const DEFAULT_REAL_PIN = '1994';
const DEFAULT_DECOY_PIN = '0000';
const SENTINEL_MAGIC = 'GASHA_VAULT_VERIFIED_V1';

export const ADDIS_ZONES: AddisZone[] = [
  { id: 'bole', nameEn: 'Bole (Medhanialem / Atlas)', nameAm: 'ቦሌ (መድኃኒዓለም / አትላስ)', lat: 8.9974, lng: 38.7868, radiusMeters: 950 },
  { id: 'kazanchis', nameEn: 'Kazanchis', nameAm: 'ካዛንቺስ', lat: 9.0175, lng: 38.7689, radiusMeters: 750 },
  { id: 'piassa', nameEn: 'Piassa / Arada', nameAm: 'ፒያሳ / አራዳ', lat: 9.0338, lng: 38.7525, radiusMeters: 850 },
  { id: 'megenagna', nameEn: 'Megenagna', nameAm: 'መገናኛ', lat: 9.0205, lng: 38.8024, radiusMeters: 900 },
  { id: 'cmc', nameEn: 'CMC / Ayat Corridor', nameAm: 'ሲኤምሲ / አያት', lat: 9.0228, lng: 38.8462, radiusMeters: 1050 },
  { id: 'mexico', nameEn: 'Mexico / Lideta', nameAm: 'ሜክሲኮ / ልደታ', lat: 9.0102, lng: 38.7421, radiusMeters: 800 },
  { id: 'sarbet', nameEn: 'Sarbet / Old Airport', nameAm: 'ሳርቤት / አሮጌው አውሮፕላን ማረፊያ', lat: 8.9991, lng: 38.7389, radiusMeters: 850 },
  { id: 'arat_kilo', nameEn: '4 Kilo (Arat Kilo)', nameAm: 'አራት ኪሎ', lat: 9.0332, lng: 38.7634, radiusMeters: 750 },
];

const SEED_DECOY_NOTES: Omit<DecoyNote, 'id'>[] = [
  {
    title: 'Weekly Market List (Merkato / Shola)',
    body: 'Teff flour 5kg, red onions 2kg, berbere spice, coffee beans (Yirgacheffe), cooking oil, tomatoes, and green chilies.',
    updatedAt: '2026-12-03T10:15:00.000Z',
    tag: 'Groceries',
  },
  {
    title: 'Course Schedule & Exam Reminders',
    body: 'Tuesday 09:00 AM - Research Methods lecture. Thursday 02:00 PM - Group library review session. Submit draft by Friday.',
    updatedAt: '2026-12-01T14:40:00.000Z',
    tag: 'Study',
  },
  {
    title: 'Monthly Budget Notes',
    body: 'Mobile data package: 450 ETB, transport card top-up: 600 ETB, electricity bill reminder on the 15th.',
    updatedAt: '2026-11-28T08:20:00.000Z',
    tag: 'Personal',
  },
];

interface SeedHotspot {
  zoneId: string;
  category: HotspotCategory;
  timeWindow: TimeWindow;
  summary: string;
  timestamp: string;
}

const SEED_HOTSPOTS: SeedHotspot[] = [
  {
    zoneId: 'bole',
    category: 'Harassment',
    timeWindow: 'Late Night',
    summary: 'Verbal harassment & unwanted car following reported near main taxi waiting lane.',
    timestamp: '2026-12-02T21:30:00.000Z',
  },
  {
    zoneId: 'bole',
    category: 'Stalking',
    timeWindow: 'Evening',
    summary: 'Repeated street following near side streets after 8:00 PM.',
    timestamp: '2026-12-03T20:15:00.000Z',
  },
  {
    zoneId: 'piassa',
    category: 'Harassment',
    timeWindow: 'Evening',
    summary: 'Crowded minibus stop harassment and groping incidents during rush hour.',
    timestamp: '2026-12-01T18:45:00.000Z',
  },
  {
    zoneId: 'megenagna',
    category: 'Physical Threat',
    timeWindow: 'Late Night',
    summary: 'Aggressive intimidation reported near poorly lit pedestrian overpass.',
    timestamp: '2026-12-04T22:10:00.000Z',
  },
  {
    zoneId: 'kazanchis',
    category: 'Workplace Abuse',
    timeWindow: 'Afternoon',
    summary: 'Coercive workplace harassment reported in office building corridor.',
    timestamp: '2026-12-02T15:20:00.000Z',
  },
  {
    zoneId: 'mexico',
    category: 'Stalking',
    timeWindow: 'Evening',
    summary: 'Persistent following near roundabout transit hub.',
    timestamp: '2026-12-03T19:05:00.000Z',
  },
  {
    zoneId: 'cmc',
    category: 'Harassment',
    timeWindow: 'Morning',
    summary: 'Catcalling and intimidation reported along early morning commute route.',
    timestamp: '2026-12-04T07:15:00.000Z',
  },
];

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.VAULT_META)) {
        db.createObjectStore(STORES.VAULT_META, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.REAL_EVIDENCE)) {
        db.createObjectStore(STORES.REAL_EVIDENCE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.REAL_CERTIFICATES)) {
        db.createObjectStore(STORES.REAL_CERTIFICATES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.PUBLIC_CERT_REGISTRY)) {
        db.createObjectStore(STORES.PUBLIC_CERT_REGISTRY, { keyPath: 'verificationId' });
      }
      if (!db.objectStoreNames.contains(STORES.DECOY_NOTES)) {
        db.createObjectStore(STORES.DECOY_NOTES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.HOTSPOT_LEDGER)) {
        db.createObjectStore(STORES.HOTSPOT_LEDGER, { keyPath: 'index' });
      }
      if (!db.objectStoreNames.contains(STORES.APP_SETTINGS)) {
        db.createObjectStore(STORES.APP_SETTINGS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function txGet<T>(db: IDBDatabase, storeName: string, key: IDBValidKey): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

function txGetAll<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

function txPut<T>(db: IDBDatabase, storeName: string, value: T): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(value);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

function txDelete(db: IDBDatabase, storeName: string, key: IDBValidKey): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function computeBlockHash(
  index: number,
  timestamp: string,
  zoneId: string,
  category: HotspotCategory,
  timeWindow: TimeWindow,
  summary: string,
  previousHash: string
): Promise<string> {
  const canonical = JSON.stringify({
    index,
    timestamp,
    zoneId,
    category,
    timeWindow,
    summary,
    previousHash,
  });
  return sha256Hex(canonical);
}

let initPromise: Promise<void> | null = null;

export async function ensureVaultInitialized(): Promise<void> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const db = await openDb();
    try {
      const realMeta = await txGet<VaultMetaRecord>(db, STORES.VAULT_META, 'real');
      if (!realMeta) {
        const salt = generateRandomBase64(16);
        const key = await deriveAesKeyFromPin(DEFAULT_REAL_PIN, salt);
        const encrypted = await encryptJson(key, { magic: SENTINEL_MAGIC });
        await txPut<VaultMetaRecord>(db, STORES.VAULT_META, {
          id: 'real',
          salt,
          sentinelIv: encrypted.iv,
          sentinelCipher: encrypted.ciphertext,
          createdAt: new Date().toISOString(),
        });
      }

      const decoyMeta = await txGet<VaultMetaRecord>(db, STORES.VAULT_META, 'decoy');
      if (!decoyMeta) {
        const salt = generateRandomBase64(16);
        const key = await deriveAesKeyFromPin(DEFAULT_DECOY_PIN, salt);
        const encrypted = await encryptJson(key, { magic: SENTINEL_MAGIC });
        await txPut<VaultMetaRecord>(db, STORES.VAULT_META, {
          id: 'decoy',
          salt,
          sentinelIv: encrypted.iv,
          sentinelCipher: encrypted.ciphertext,
          createdAt: new Date().toISOString(),
        });

        for (let i = 0; i < SEED_DECOY_NOTES.length; i++) {
          const id = `decoy-note-${i + 1}`;
          const note: DecoyNote = { id, ...SEED_DECOY_NOTES[i] };
          const enc = await encryptJson(key, note);
          await txPut<EncryptedBlob>(db, STORES.DECOY_NOTES, {
            id,
            iv: enc.iv,
            ciphertext: enc.ciphertext,
            createdAt: note.updatedAt,
          });
        }
      }

      const existingBlocks = await txGetAll<LedgerBlock>(db, STORES.HOTSPOT_LEDGER);
      if (existingBlocks.length === 0) {
        let prevHash = '0'.repeat(64);
        for (let i = 0; i < SEED_HOTSPOTS.length; i++) {
          const item = SEED_HOTSPOTS[i];
          const blockHash = await computeBlockHash(
            i,
            item.timestamp,
            item.zoneId,
            item.category,
            item.timeWindow,
            item.summary,
            prevHash
          );
          const block: LedgerBlock = {
            index: i,
            timestamp: item.timestamp,
            zoneId: item.zoneId,
            category: item.category,
            timeWindow: item.timeWindow,
            summary: item.summary,
            previousHash: prevHash,
            blockHash,
          };
          await txPut<LedgerBlock>(db, STORES.HOTSPOT_LEDGER, block);
          prevHash = blockHash;
        }
      }
    } finally {
      db.close();
    }
  })();
  return initPromise;
}

export async function unlockVaultWithPin(pin: string): Promise<{
  mode: 'real' | 'decoy';
  key: CryptoKey;
} | null> {
  await ensureVaultInitialized();
  const db = await openDb();
  try {
    const realMeta = await txGet<VaultMetaRecord>(db, STORES.VAULT_META, 'real');
    if (realMeta) {
      try {
        const key = await deriveAesKeyFromPin(pin, realMeta.salt);
        const dec = await decryptJson<{ magic: string }>(
          key,
          realMeta.sentinelIv,
          realMeta.sentinelCipher
        );
        if (dec.magic === SENTINEL_MAGIC) {
          return { mode: 'real', key };
        }
      } catch {
        // Incorrect PIN for real vault; fall through to check decoy vault
      }
    }

    const decoyMeta = await txGet<VaultMetaRecord>(db, STORES.VAULT_META, 'decoy');
    if (decoyMeta) {
      try {
        const key = await deriveAesKeyFromPin(pin, decoyMeta.salt);
        const dec = await decryptJson<{ magic: string }>(
          key,
          decoyMeta.sentinelIv,
          decoyMeta.sentinelCipher
        );
        if (dec.magic === SENTINEL_MAGIC) {
          return { mode: 'decoy', key };
        }
      } catch {
        // Incorrect PIN for decoy vault
      }
    }

    return null;
  } finally {
    db.close();
  }
}

export async function saveEvidenceEncrypted(
  key: CryptoKey,
  record: EvidenceRecord
): Promise<void> {
  const db = await openDb();
  try {
    const enc = await encryptJson(key, record);
    await txPut<EncryptedBlob>(db, STORES.REAL_EVIDENCE, {
      id: record.id,
      iv: enc.iv,
      ciphertext: enc.ciphertext,
      createdAt: record.capturedAt,
    });
  } finally {
    db.close();
  }
}

export async function loadAllEvidenceDecrypted(key: CryptoKey): Promise<EvidenceRecord[]> {
  const db = await openDb();
  try {
    const blobs = await txGetAll<EncryptedBlob>(db, STORES.REAL_EVIDENCE);
    const results: EvidenceRecord[] = [];
    for (const blob of blobs) {
      try {
        const item = await decryptJson<EvidenceRecord>(key, blob.iv, blob.ciphertext);
        results.push(item);
      } catch {
        // Ignore records that fail decryption
      }
    }
    return results.sort((a, b) => b.capturedAt.localeCompare(a.capturedAt));
  } finally {
    db.close();
  }
}

export async function deleteEvidenceRecord(id: string): Promise<void> {
  const db = await openDb();
  try {
    await txDelete(db, STORES.REAL_EVIDENCE, id);
  } finally {
    db.close();
  }
}

export async function saveCertificateEncrypted(
  key: CryptoKey,
  cert: DeepfakeCertificateRecord
): Promise<void> {
  const db = await openDb();
  try {
    const enc = await encryptJson(key, cert);
    await txPut<EncryptedBlob>(db, STORES.REAL_CERTIFICATES, {
      id: cert.id,
      iv: enc.iv,
      ciphertext: enc.ciphertext,
      createdAt: cert.timestamp,
    });

    // Zero-PII public lookup entry (only verificationId, SHA-256 hash, timestamp, status, category)
    const publicEntry: PublicCertRegistryEntry = {
      verificationId: cert.verificationId,
      imageHash: cert.imageHash,
      timestamp: cert.timestamp,
      status: cert.status,
      category: cert.category,
    };
    await txPut<PublicCertRegistryEntry>(db, STORES.PUBLIC_CERT_REGISTRY, publicEntry);
  } finally {
    db.close();
  }
}

export async function loadAllCertificatesDecrypted(
  key: CryptoKey
): Promise<DeepfakeCertificateRecord[]> {
  const db = await openDb();
  try {
    const blobs = await txGetAll<EncryptedBlob>(db, STORES.REAL_CERTIFICATES);
    const results: DeepfakeCertificateRecord[] = [];
    for (const blob of blobs) {
      try {
        const cert = await decryptJson<DeepfakeCertificateRecord>(
          key,
          blob.iv,
          blob.ciphertext
        );
        results.push(cert);
      } catch {
        // Ignore undecryptable records
      }
    }
    return results.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  } finally {
    db.close();
  }
}

export async function lookupCertificatePublicRegistry(
  query: string
): Promise<PublicCertRegistryEntry | null> {
  const clean = query.trim();
  if (!clean) return null;
  const db = await openDb();
  try {
    const byId = await txGet<PublicCertRegistryEntry>(
      db,
      STORES.PUBLIC_CERT_REGISTRY,
      clean.toUpperCase()
    );
    if (byId) return byId;

    const all = await txGetAll<PublicCertRegistryEntry>(db, STORES.PUBLIC_CERT_REGISTRY);
    const lower = clean.toLowerCase();
    return (
      all.find(
        (entry) =>
          entry.verificationId.toLowerCase() === lower ||
          entry.imageHash.toLowerCase() === lower
      ) ?? null
    );
  } finally {
    db.close();
  }
}

export async function loadDecoyNotes(key: CryptoKey): Promise<DecoyNote[]> {
  const db = await openDb();
  try {
    const blobs = await txGetAll<EncryptedBlob>(db, STORES.DECOY_NOTES);
    const notes: DecoyNote[] = [];
    for (const blob of blobs) {
      try {
        notes.push(await decryptJson<DecoyNote>(key, blob.iv, blob.ciphertext));
      } catch {
        // skip
      }
    }
    return notes.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } finally {
    db.close();
  }
}

export async function saveDecoyNote(key: CryptoKey, note: DecoyNote): Promise<void> {
  const db = await openDb();
  try {
    const enc = await encryptJson(key, note);
    await txPut<EncryptedBlob>(db, STORES.DECOY_NOTES, {
      id: note.id,
      iv: enc.iv,
      ciphertext: enc.ciphertext,
      createdAt: note.updatedAt,
    });
  } finally {
    db.close();
  }
}

export async function loadHotspotLedger(): Promise<{
  blocks: LedgerBlock[];
  chainValid: boolean;
}> {
  await ensureVaultInitialized();
  const db = await openDb();
  try {
    const blocks = (await txGetAll<LedgerBlock>(db, STORES.HOTSPOT_LEDGER)).sort(
      (a, b) => a.index - b.index
    );

    let chainValid = true;
    let expectedPrev = '0'.repeat(64);
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (b.index !== i || b.previousHash !== expectedPrev) {
        chainValid = false;
        break;
      }
      const recomputed = await computeBlockHash(
        b.index,
        b.timestamp,
        b.zoneId,
        b.category,
        b.timeWindow,
        b.summary,
        b.previousHash
      );
      if (recomputed !== b.blockHash) {
        chainValid = false;
        break;
      }
      expectedPrev = b.blockHash;
    }

    return { blocks, chainValid };
  } finally {
    db.close();
  }
}

export async function appendHotspotReport(input: {
  zoneId: string;
  category: HotspotCategory;
  timeWindow: TimeWindow;
  summary: string;
}): Promise<LedgerBlock> {
  const db = await openDb();
  try {
    const blocks = (await txGetAll<LedgerBlock>(db, STORES.HOTSPOT_LEDGER)).sort(
      (a, b) => a.index - b.index
    );
    const index = blocks.length;
    const previousHash =
      index === 0 ? '0'.repeat(64) : blocks[blocks.length - 1].blockHash;
    const timestamp = new Date().toISOString();
    const sanitizedSummary = input.summary.trim().slice(0, 220);

    const blockHash = await computeBlockHash(
      index,
      timestamp,
      input.zoneId,
      input.category,
      input.timeWindow,
      sanitizedSummary,
      previousHash
    );

    const block: LedgerBlock = {
      index,
      timestamp,
      zoneId: input.zoneId,
      category: input.category,
      timeWindow: input.timeWindow,
      summary: sanitizedSummary,
      previousHash,
      blockHash,
    };

    await txPut<LedgerBlock>(db, STORES.HOTSPOT_LEDGER, block);
    return block;
  } finally {
    db.close();
  }
}

export async function loadSafeContact(key: CryptoKey): Promise<SafeContact> {
  const db = await openDb();
  try {
    const blob = await txGet<EncryptedBlob>(db, STORES.APP_SETTINGS, 'safe_contact');
    if (!blob) {
      return { name: '', phone: '', relationship: '' };
    }
    return await decryptJson<SafeContact>(key, blob.iv, blob.ciphertext);
  } catch {
    return { name: '', phone: '', relationship: '' };
  } finally {
    db.close();
  }
}

export async function saveSafeContact(key: CryptoKey, contact: SafeContact): Promise<void> {
  const db = await openDb();
  try {
    const enc = await encryptJson(key, contact);
    await txPut<EncryptedBlob>(db, STORES.APP_SETTINGS, {
      id: 'safe_contact',
      iv: enc.iv,
      ciphertext: enc.ciphertext,
      createdAt: new Date().toISOString(),
    });
  } finally {
    db.close();
  }
}
