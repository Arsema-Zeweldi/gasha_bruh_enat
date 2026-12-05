import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {
  CheckCircle2,
  FileCheck2,
  FileDown,
  Fingerprint,
  ImageDown,
  QrCode,
  Search,
  ShieldAlert,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import type {
  DeepfakeCertificateRecord,
  Language,
  PublicCertRegistryEntry,
} from '../types/gasha';
import { TRANSLATIONS } from '../i18n/translations';
import { generateVerificationId, sha256Hex } from '../services/cryptoService';
import {
  downloadDeepfakeCertificatePng,
  exportDeepfakeCertificatePdf,
} from '../services/pdfExport';
import {
  loadAllCertificatesDecrypted,
  lookupCertificatePublicRegistry,
  saveCertificateEncrypted,
} from '../services/vaultDb';

interface DeepfakeSealTabProps {
  vaultKey: CryptoKey;
  lang: Language;
  onThreatTextUpdate: (text: string) => void;
}

async function decodeQrFromImageFile(file: File): Promise<string | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const decoded = jsQR(imgData.data, imgData.width, imgData.height);
    return decoded?.data ?? null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const DeepfakeSealTab: React.FC<DeepfakeSealTabProps> = ({
  vaultKey,
  lang,
  onThreatTextUpdate,
}) => {
  const [certs, setCerts] = useState<DeepfakeCertificateRecord[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState<DeepfakeCertificateRecord['category']>('AI Deepfake');
  const [platformHint, setPlatformHint] = useState('');
  const [generating, setGenerating] = useState(false);

  // Verify Modal
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyQuery, setVerifyQuery] = useState('');
  const [verifyResult, setVerifyResult] = useState<{
    searched: boolean;
    match: PublicCertRegistryEntry | null;
    sourceNote?: string;
  }>({ searched: false, match: null });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const verifyFileRef = useRef<HTMLInputElement | null>(null);
  const t = TRANSLATIONS[lang].deepfakeTab;

  useEffect(() => {
    void loadAllCertificatesDecrypted(vaultKey).then(setCerts);
  }, [vaultKey]);

  useEffect(() => {
    if (platformHint.trim()) {
      onThreatTextUpdate(`deepfake ${platformHint}`);
    }
  }, [platformHint, onThreatTextUpdate]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || generating) return;
    setGenerating(true);

    try {
      const buffer = await selectedFile.arrayBuffer();
      const imageHash = await sha256Hex(buffer);
      const verificationId = generateVerificationId();
      const timestamp = new Date().toISOString();
      const status = 'Flagged as Unauthorized / Manipulated Media' as const;

      const qrPayloadObj = {
        v: 1,
        issuer: 'GASHA_SHIELD',
        verificationId,
        imageHash,
        timestamp,
        status,
        category,
      };
      const qrPayload = JSON.stringify(qrPayloadObj);
      const qrDataUrl = await QRCode.toDataURL(qrPayload, {
        width: 320,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      });

      const cert: DeepfakeCertificateRecord = {
        id: `cert-${Date.now()}`,
        verificationId,
        imageHash,
        fileName: selectedFile.name,
        timestamp,
        status,
        category,
        platformHint: platformHint.trim(),
        qrPayload,
        qrDataUrl,
      };

      await saveCertificateEncrypted(vaultKey, cert);
      setCerts((prev) => [cert, ...prev]);
      setSelectedFile(null);
      setPlatformHint('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setGenerating(false);
    }
  };

  const handleVerifyLookup = async (rawInput: string) => {
    let lookupKey = rawInput.trim();
    let sourceNote = '';

    if (lookupKey.startsWith('{')) {
      try {
        const parsed = JSON.parse(lookupKey) as {
          verificationId?: string;
          imageHash?: string;
        };
        lookupKey = parsed.verificationId || parsed.imageHash || lookupKey;
        sourceNote = 'Parsed from QR JSON payload';
      } catch {
        // treat as raw string
      }
    }

    const match = await lookupCertificatePublicRegistry(lookupKey);
    setVerifyResult({ searched: true, match, sourceNote });
  };

  const handleVerifyByFile = async (file: File) => {
    // First attempt QR decode (e.g. downloaded PNG Certificate Badge)
    try {
      const qrData = await decodeQrFromImageFile(file);
      if (qrData) {
        setVerifyQuery(qrData);
        await handleVerifyLookup(qrData);
        return;
      }
    } catch {
      // Fallback to direct image SHA-256 hash comparison
    }

    const buffer = await file.arrayBuffer();
    const hash = await sha256Hex(buffer);
    setVerifyQuery(hash);
    const match = await lookupCertificatePublicRegistry(hash);
    setVerifyResult({
      searched: true,
      match,
      sourceNote: 'Computed SHA-256 of uploaded media file',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-white">{t.title}</h2>
          <p className="mt-1 text-sm text-slate-400">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setVerifyOpen(true);
            setVerifyResult({ searched: false, match: null });
          }}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25"
        >
          <QrCode className="h-4 w-4" />
          {t.verifyOpenBtn}
        </button>
      </div>

      {/* Certificate Generator Form */}
      <form
        onSubmit={(e) => void handleGenerate(e)}
        className="grid gap-5 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 md:grid-cols-2"
      >
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-white">
            {t.uploadLabel}
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/70 p-6 text-center transition hover:border-cyan-500/60">
            <Upload className="h-7 w-7 text-cyan-400" />
            <span className="mt-2 text-xs font-medium text-slate-200">
              {selectedFile ? selectedFile.name : 'PNG / JPG / WEBP'}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.categoryLabel}
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as DeepfakeCertificateRecord['category'])
                }
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="AI Deepfake">AI Deepfake</option>
                <option value="Non-Consensual Intimate Image">
                  Non-Consensual Intimate Image
                </option>
                <option value="Edited / Manipulated Media">
                  Edited / Manipulated Media
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.platformLabel}
              </label>
              <input
                type="text"
                value={platformHint}
                onChange={(e) => setPlatformHint(e.target.value)}
                placeholder={t.platformPlaceholder}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!selectedFile || generating}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FileCheck2 className="h-4 w-4" />
            {t.generateBtn}
          </button>
        </div>
      </form>

      {/* Issued Certificates List */}
      <section className="space-y-4">
        <h3 className="text-base font-bold text-white">
          {t.certListTitle} ({certs.length})
        </h3>
        {certs.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            No tamper-seal certificates issued yet. Upload a manipulated image above to seal its SHA-256 hash.
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {certs.map((cert) => (
              <div
                key={cert.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {cert.status}
                  </span>
                  <h4 className="font-mono text-base font-bold text-cyan-300">
                    {cert.verificationId}
                  </h4>
                  <p className="text-xs text-slate-300">
                    {cert.category} {cert.platformHint ? `• ${cert.platformHint}` : ''}
                  </p>
                  <p className="text-[11px] text-slate-400">ISO: {cert.timestamp}</p>
                  <p className="truncate font-mono text-[11px] text-slate-400">
                    <Fingerprint className="mr-1 inline h-3 w-3 text-cyan-400" />
                    {cert.imageHash}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => exportDeepfakeCertificatePdf(cert)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      {t.downloadPdf}
                    </button>
                    <button
                      type="button"
                      onClick={() => void downloadDeepfakeCertificatePng(cert)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                    >
                      <ImageDown className="h-3.5 w-3.5" />
                      {t.downloadPng}
                    </button>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-center justify-center rounded-xl bg-white p-2.5 text-slate-950">
                  <img src={cert.qrDataUrl} alt={cert.verificationId} className="h-28 w-28" />
                  <span className="mt-1 font-mono text-[9px] font-bold">
                    {cert.verificationId}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Verify Certificate Modal */}
      {verifyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-white">{t.verifyModalTitle}</h3>
                <p className="mt-1 text-xs text-slate-400">{t.verifyModalDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => setVerifyOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={verifyQuery}
                  onChange={(e) => setVerifyQuery(e.target.value)}
                  placeholder={t.verifyPlaceholder}
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleVerifyLookup(verifyQuery)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                >
                  <Search className="h-4 w-4" />
                  {t.verifyBtn}
                </button>
              </div>

              <div>
                <input
                  ref={verifyFileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleVerifyByFile(f);
                  }}
                />
                <button
                  type="button"
                  onClick={() => verifyFileRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-600 bg-slate-950/60 py-2.5 text-xs font-semibold text-cyan-300 hover:border-cyan-400"
                >
                  <QrCode className="h-4 w-4" />
                  {t.verifyImageBtn}
                </button>
              </div>
            </div>

            {verifyResult.searched && (
              <div className="mt-4">
                {verifyResult.match ? (
                  <div className="rounded-2xl border border-emerald-500/50 bg-emerald-950/40 p-4 text-xs">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                      <CheckCircle2 className="h-5 w-5" />
                      {t.verifyFound}
                    </div>
                    {verifyResult.sourceNote && (
                      <p className="mt-1 text-[11px] text-emerald-200/80">
                        {verifyResult.sourceNote}
                      </p>
                    )}
                    <dl className="mt-3 space-y-1.5 text-slate-200">
                      <div>
                        <dt className="inline font-semibold text-slate-400">ID: </dt>
                        <dd className="inline font-mono">{verifyResult.match.verificationId}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-400">Status: </dt>
                        <dd className="inline font-semibold text-rose-300">
                          {verifyResult.match.status}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-400">Category: </dt>
                        <dd className="inline">{verifyResult.match.category}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-400">Timestamp: </dt>
                        <dd className="inline">{verifyResult.match.timestamp}</dd>
                      </div>
                      <div className="break-all font-mono text-[11px] text-cyan-300">
                        SHA-256: {verifyResult.match.imageHash}
                      </div>
                    </dl>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-950/30 p-4 text-xs text-rose-200">
                    <XCircle className="h-5 w-5 shrink-0" />
                    {t.verifyNotFound}
                  </div>
                )}
              </div>
            )}

            <p className="mt-4 rounded-xl bg-slate-950/80 p-3 text-[11px] text-slate-400">
              {t.zeroPiiNotice}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
