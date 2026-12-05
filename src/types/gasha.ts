export type Language = 'en' | 'am' | 'om';

export type VaultMode = 'locked' | 'real' | 'decoy';

export type VaultTab = 'evidence' | 'deepfake' | 'hotspots' | 'settings';

export type ThreatTier = 'none' | 'tier2' | 'tier1';

export type AbuseCategory =
  | 'sextortion'
  | 'deepfake'
  | 'doxxing_stalking'
  | 'workplace_harassment';

export interface ThreatTriageResult {
  tier: ThreatTier;
  category: AbuseCategory | null;
  matchedTerms: string[];
  severityScore: number;
  analyzedAt: string;
}

export interface EvidenceRecord {
  id: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  width: number;
  height: number;
  imageDataUrl: string;
  sha256: string;
  capturedAt: string;
  ocrText: string;
  ocrLanguage: string;
  note: string;
  triage: ThreatTriageResult;
}

export interface DeepfakeCertificateRecord {
  id: string;
  verificationId: string;
  imageHash: string;
  fileName: string;
  timestamp: string;
  status: 'Flagged as Unauthorized / Manipulated Media';
  category: 'AI Deepfake' | 'Non-Consensual Intimate Image' | 'Edited / Manipulated Media';
  platformHint: string;
  qrPayload: string;
  qrDataUrl: string;
}

export interface PublicCertRegistryEntry {
  verificationId: string;
  imageHash: string;
  timestamp: string;
  status: 'Flagged as Unauthorized / Manipulated Media';
  category: string;
}

export type HotspotCategory =
  | 'Harassment'
  | 'Stalking'
  | 'Workplace Abuse'
  | 'Physical Threat';

export type TimeWindow = 'Morning' | 'Afternoon' | 'Evening' | 'Late Night';

export interface LedgerBlock {
  index: number;
  timestamp: string;
  zoneId: string;
  category: HotspotCategory;
  timeWindow: TimeWindow;
  summary: string;
  previousHash: string;
  blockHash: string;
}

export interface AddisZone {
  id: string;
  nameEn: string;
  nameAm: string;
  lat: number;
  lng: number;
  radiusMeters: number;
}

export interface DecoyNote {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
  tag: string;
}

export interface SafeContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface EncryptedBlob {
  id: string;
  iv: string;
  ciphertext: string;
  createdAt: string;
}
