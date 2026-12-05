import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckSquare,
  FileDown,
  FileImage,
  Fingerprint,
  Lock,
  ScanText,
  Sparkles,
  Square,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type {
  EvidenceRecord,
  Language,
  ThreatTriageResult,
} from "../types/gasha";
import { TRANSLATIONS } from "../i18n/translations";
import { sha256Hex } from "../services/cryptoService";
import { runOnDeviceOcr } from "../services/ocrService";
import { exportEvidencePackPdf } from "../services/pdfExport";
import {
  analyzeThreatText,
  DEMO_SIMULATION_PRESETS,
  type DemoSimulationPreset,
} from "../services/triageEngine";
import {
  deleteEvidenceRecord,
  loadAllEvidenceDecrypted,
  saveEvidenceEncrypted,
} from "../services/vaultDb";
import { FirstHourActionCard } from "./FirstHourActionCard";

interface EvidenceLockerTabProps {
  vaultKey: CryptoKey;
  lang: Language;
  tier1Paused: boolean;
  liveTriage: ThreatTriageResult;
  onThreatTextUpdate: (combinedText: string) => void;
}

const ACCEPTED_MIME_TYPES = ["image/png", "image/jpeg", "image/webp"];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function getImageDimensions(
  dataUrl: string,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = dataUrl;
  });
}

function createSyntheticScreenshot(preset: DemoSimulationPreset): string {
  const canvas = document.createElement("canvas");
  canvas.width = 760;
  canvas.height = 380;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#1e293b";
  ctx.fillRect(24, 24, canvas.width - 48, 54);
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.fillText("CAPTURED CHAT SCREENSHOT (SIMULATED DEMO)", 42, 57);

  ctx.fillStyle = "#1e293b";
  ctx.fillRect(24, 98, canvas.width - 48, 240);

  ctx.fillStyle = preset.tierBadge === "TIER 1" ? "#fda4af" : "#fde68a";
  ctx.font = "16px system-ui, sans-serif";

  const words = preset.sampleOcrText.split(" ");
  let line = "";
  let y = 142;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > canvas.width - 104) {
      ctx.fillText(line, 44, y);
      line = word;
      y += 28;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 44, y);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px monospace";
  ctx.fillText(`Captured: ${new Date().toISOString()}`, 44, 312);

  return canvas.toDataURL("image/png");
}

export const EvidenceLockerTab: React.FC<EvidenceLockerTabProps> = ({
  vaultKey,
  lang,
  tier1Paused,
  liveTriage,
  onThreatTextUpdate,
}) => {
  const [records, setRecords] = useState<EvidenceRecord[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dragActive, setDragActive] = useState(false);
  const [fileError, setFileError] = useState("");

  // Staging current capture before sealing to vault
  const [stagedFile, setStagedFile] = useState<{
    fileName: string;
    mimeType: string;
    fileSize: number;
    width: number;
    height: number;
    imageDataUrl: string;
    sha256: string;
    capturedAt: string;
  } | null>(null);

  const [ocrText, setOcrText] = useState("");
  const [ocrLang, setOcrLang] = useState("eng+amh");
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [pdfSummary, setPdfSummary] = useState("");
  const [exportingPdf, setExportingPdf] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const t = TRANSLATIONS[lang].evidenceTab;

  useEffect(() => {
    void loadAllEvidenceDecrypted(vaultKey).then((items) => {
      setRecords(items);
      setSelectedIds(new Set(items.map((i) => i.id)));
    });
  }, [vaultKey]);

  // Monitor live note + OCR text continuously
  useEffect(() => {
    onThreatTextUpdate(`${ocrText}\n${note}`);
  }, [ocrText, note, onThreatTextUpdate]);

  const processScreenshotFile = async (file: File) => {
    setFileError("");
    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setFileError(t.screenshotOnlyWarn);
      return;
    }

    const buffer = await file.arrayBuffer();
    const sha256 = await sha256Hex(buffer);
    const imageDataUrl = await readFileAsDataUrl(file);
    const dims = await getImageDimensions(imageDataUrl);
    const capturedAt = new Date().toISOString();

    setStagedFile({
      fileName: file.name,
      mimeType: file.type,
      fileSize: file.size,
      width: dims.width,
      height: dims.height,
      imageDataUrl,
      sha256,
      capturedAt,
    });

    setOcrRunning(true);
    setOcrProgress(5);
    const result = await runOnDeviceOcr(imageDataUrl, (p) => {
      setOcrProgress(p.progress);
    });
    setOcrText(result.text);
    setOcrLang(result.languageUsed);
    setOcrRunning(false);
  };

  const handleSimulatePreset = async (preset: DemoSimulationPreset) => {
    setFileError("");
    const dataUrl = createSyntheticScreenshot(preset);
    const sha256 = await sha256Hex(dataUrl + preset.id);
    const capturedAt = new Date().toISOString();

    setStagedFile({
      fileName: `demo-${preset.id}.png`,
      mimeType: "image/png",
      fileSize: Math.round((dataUrl.length * 3) / 4),
      width: 760,
      height: 380,
      imageDataUrl: dataUrl,
      sha256,
      capturedAt,
    });
    setOcrText(preset.sampleOcrText);
    setOcrLang("eng+amh (simulated)");
    setNote(preset.sampleNote);
  };

  const handleSealEvidence = async () => {
    if (!stagedFile || tier1Paused || saving) return;
    setSaving(true);
    try {
      const combined = `${ocrText}\n${note}`;
      const triage = analyzeThreatText(combined);
      const record: EvidenceRecord = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ...stagedFile,
        ocrText,
        ocrLanguage: ocrLang,
        note,
        triage,
      };
      await saveEvidenceEncrypted(vaultKey, record);
      setRecords((prev) => [record, ...prev]);
      setSelectedIds((prev) => new Set([record.id, ...prev]));

      // Reset staging
      setStagedFile(null);
      setOcrText("");
      setNote("");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteEvidenceRecord(id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleExportPdf = async () => {
    const chosen = records.filter((r) => selectedIds.has(r.id));
    if (chosen.length === 0 || exportingPdf) return;
    setExportingPdf(true);
    try {
      await exportEvidencePackPdf(chosen, pdfSummary, lang);
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-white">{t.title}</h2>
          <p className="mt-1 text-sm text-slate-400">{t.subtitle}</p>
        </div>
      </div>

      {/* Live Judge Demo One-Click Simulation Strip */}
      <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/20 p-4">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
          {t.simulateTitle}
        </div>
        <div className="flex flex-wrap gap-2">
          {DEMO_SIMULATION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => void handleSimulatePreset(preset)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                preset.tierBadge === "TIER 1"
                  ? "border-rose-500/40 bg-rose-950/40 text-rose-200 hover:bg-rose-900/50"
                  : "border-amber-500/40 bg-amber-950/30 text-amber-200 hover:bg-amber-900/40"
              }`}
            >
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                  preset.tierBadge === "TIER 1"
                    ? "bg-rose-500 text-white"
                    : "bg-amber-400 text-slate-950"
                }`}
              >
                {preset.tierBadge}
              </span>
              {lang === "am" ? preset.labelAm : preset.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Screenshot Upload + Live Note Capture Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Dropzone */}
        <div className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void processScreenshotFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
              dragActive
                ? "border-cyan-400 bg-cyan-500/10"
                : "border-slate-700 bg-slate-900/80 hover:border-cyan-500/60 hover:bg-slate-900"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void processScreenshotFile(file);
              }}
            />
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-white">
              {t.dropzoneTitle}
            </p>
            <p className="mt-1 text-xs text-slate-400">{t.dropzoneDesc}</p>
          </div>

          {fileError && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {fileError}
            </div>
          )}

          {stagedFile && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <div className="flex items-start gap-3">
                <img
                  src={stagedFile.imageDataUrl}
                  alt="Staged screenshot"
                  className="h-20 w-24 rounded-xl border border-slate-700 object-cover"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="truncate text-sm font-semibold text-white">
                    {stagedFile.fileName}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {stagedFile.width}×{stagedFile.height}px •{" "}
                    {(stagedFile.fileSize / 1024).toFixed(1)} KB
                  </p>
                  <p className="truncate font-mono text-[11px] text-cyan-300">
                    SHA-256: {stagedFile.sha256}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    ISO: {stagedFile.capturedAt}
                  </p>
                </div>
              </div>

              {/* OCR Status */}
              <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-cyan-300">
                    <ScanText className="h-3.5 w-3.5" />
                    {ocrRunning
                      ? `${t.ocrScanning} (${ocrProgress}%)`
                      : `${t.ocrReady} (${ocrLang})`}
                  </span>
                </div>
                {ocrRunning && (
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-cyan-400 transition-all"
                      style={{ width: `${ocrProgress}%` }}
                    />
                  </div>
                )}
                {ocrText && (
                  <p className="mt-2 max-h-24 overflow-y-auto whitespace-pre-wrap text-xs text-slate-300">
                    {ocrText}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Live Incident Context Note */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <div>
            <label className="block text-sm font-semibold text-white">
              {t.noteLabel}
            </label>
            <textarea
              rows={6}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="mt-2.5 w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={!stagedFile || tier1Paused || saving}
            onClick={() => void handleSealEvidence()}
            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition ${
              tier1Paused
                ? "cursor-not-allowed bg-rose-950 text-rose-300 ring-1 ring-rose-500/50"
                : "bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
            }`}
          >
            <Lock className="h-4 w-4" />
            {tier1Paused
              ? t.lockedByTier1
              : saving
                ? t.savingBtn
                : t.saveEncryptedBtn}
          </button>
        </div>
      </div>

      {/* Tier 2 First-Hour Action Plan rendered immediately below input/screenshot */}
      <FirstHourActionCard triage={liveTriage} lang={lang} />

      {/* Stored Encrypted Evidence Locker & PDF Pack Export */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-4 lg:flex-row lg:items-center">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-white">
              <FileImage className="h-5 w-5 text-cyan-400" />
              {t.vaultTitle} ({records.length})
            </h3>
          </div>

          {records.length > 0 && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                value={pdfSummary}
                onChange={(e) => setPdfSummary(e.target.value)}
                placeholder={t.pdfSummaryPlaceholder}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none sm:w-64"
              />
              <button
                type="button"
                onClick={() =>
                  setSelectedIds(
                    selectedIds.size === records.length
                      ? new Set()
                      : new Set(records.map((r) => r.id)),
                  )
                }
                className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                {t.selectAll}
              </button>
              <button
                type="button"
                disabled={selectedIds.size === 0 || exportingPdf}
                onClick={() => void handleExportPdf()}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-40"
              >
                <FileDown className="h-4 w-4" />
                {t.exportPdfBtn} ({selectedIds.size})
              </button>
            </div>
          )}
        </div>

        {records.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            {t.vaultEmpty}
          </p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {records.map((item) => {
              const checked = selectedIds.has(item.id);
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 transition ${
                    checked
                      ? "border-cyan-500/50 bg-slate-950/80"
                      : "border-slate-800 bg-slate-950/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSelect(item.id)}
                      className="flex items-center gap-2 text-left text-sm font-semibold text-white"
                    >
                      {checked ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-cyan-400" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-slate-500" />
                      )}
                      <span className="truncate">{item.fileName}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {item.triage.tier !== "none" && (
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                            item.triage.tier === "tier1"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {item.triage.category || item.triage.tier}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        title={t.deleteBtn}
                        className="rounded-lg p-1 text-slate-500 transition hover:bg-rose-950 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex gap-3">
                    <img
                      src={item.imageDataUrl}
                      alt={item.fileName}
                      className="h-24 w-24 shrink-0 rounded-xl border border-slate-800 object-cover"
                    />
                    <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                      <p className="text-slate-300">
                        <span className="font-semibold text-slate-400">
                          {t.timestampLabel}:{" "}
                        </span>
                        {item.capturedAt}
                      </p>
                      <p className="flex items-center gap-1 truncate font-mono text-[11px] text-cyan-300">
                        <Fingerprint className="h-3.5 w-3.5 shrink-0" />
                        {item.sha256}
                      </p>
                      {item.note && (
                        <p className="line-clamp-2 text-slate-200">
                          {item.note}
                        </p>
                      )}
                      {item.ocrText && (
                        <p className="line-clamp-2 rounded bg-slate-900 px-2 py-1 text-[11px] text-slate-400">
                          OCR: {item.ocrText}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
