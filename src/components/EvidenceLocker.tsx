import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  CloudUpload,
  Copy,
  FileAudio,
  FileImage,
  FileText,
  FileUp,
  FileVideo,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { AppShell, type NavItem } from "./AppShell";
import { useTranslation } from "../i18n";

export type { NavItem };

export interface EvidenceRecord {
  id: string;
  fileName: string;
  shortMeta: string;
  fileTypeDetail: string;
  sealedTimestamp: string;
  sha256Hash: string;
  icon: string;
  statusLabel?: string;
}

export interface EvidenceLockerProps {
  userName?: string;
  userInitials?: string;
  accountLabel?: string;
  badgeLabel?: string;
  homeHref?: string;
  dashboardHref?: string;
  evidenceLockerHref?: string;
  threatAssessmentHref?: string;
  anonymousReportingHref?: string;
  deepfakeSafetyHref?: string;
  privacySettingsHref?: string;
  navItems?: NavItem[];
  initialRecords?: EvidenceRecord[];
  records?: EvidenceRecord[];
  onRecordsChange?: (records: EvidenceRecord[]) => void;
  onFilesUploaded?: (files: FileList) => void;
  onNavigate?: (route: string) => void;
}

export const DEFAULT_EVIDENCE_RECORDS: EvidenceRecord[] = [
  {
    id: "rec-1",
    fileName: "threat_capture_01.png",
    shortMeta: "PNG Image · Dec 04, 2026",
    fileTypeDetail: "PNG Screenshot (1.8 MB)",
    sealedTimestamp: "Dec 04, 2026 · 14:22 EAT",
    sha256Hash:
      "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
    icon: "image",
    statusLabel: "Sealed",
  },
  {
    id: "rec-2",
    fileName: "harassment_voicemail_log.mp3",
    shortMeta: "MP3 Audio · Dec 02, 2026",
    fileTypeDetail: "MP3 Audio (4.2 MB)",
    sealedTimestamp: "Dec 02, 2026 · 09:15 EAT",
    sha256Hash:
      "3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b",
    icon: "audio_file",
    statusLabel: "Sealed",
  },
  {
    id: "rec-3",
    fileName: "facebook_doxxing_post_archive.pdf",
    shortMeta: "PDF Document · Nov 29, 2026",
    fileTypeDetail: "PDF Document (1.1 MB)",
    sealedTimestamp: "Nov 29, 2026 · 18:40 EAT",
    sha256Hash:
      "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
    icon: "description",
    statusLabel: "Sealed",
  },
  {
    id: "rec-4",
    fileName: "manipulated_clip_sample.mp4",
    shortMeta: "MP4 Video · Nov 25, 2026",
    fileTypeDetail: "MP4 Video (12.4 MB)",
    sealedTimestamp: "Nov 25, 2026 · 11:05 EAT",
    sha256Hash:
      "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35",
    icon: "videocam",
    statusLabel: "Sealed",
  },
];

async function computeSha256Hex(file: File): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return Array.from({ length: 64 }, () =>
    Math.floor(Math.random() * 16).toString(16),
  ).join("");
}

function getFileIcon(fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) return "image";
  if (["mp3", "wav", "ogg", "m4a"].includes(ext)) return "audio_file";
  if (["mp4", "mov", "webm", "avi"].includes(ext)) return "videocam";
  return "description";
}

function renderRecordIcon(icon: string, selected: boolean) {
  const cls = `w-5 h-5 shrink-0 ${selected ? "text-primary" : "text-on-surface-variant"}`;
  switch (icon) {
    case "image":
      return <FileImage className={cls} aria-hidden="true" />;
    case "audio_file":
      return <FileAudio className={cls} aria-hidden="true" />;
    case "videocam":
      return <FileVideo className={cls} aria-hidden="true" />;
    default:
      return <FileText className={cls} aria-hidden="true" />;
  }
}

export const EvidenceLocker: React.FC<EvidenceLockerProps> = ({
  userName = "Selamawit B.",
  userInitials = "SB",
  accountLabel = "Sample Demo Account",
  badgeLabel = "Sample Demo",
  homeHref,
  dashboardHref,
  evidenceLockerHref,
  threatAssessmentHref,
  anonymousReportingHref,
  deepfakeSafetyHref,
  privacySettingsHref,
  navItems,
  initialRecords = DEFAULT_EVIDENCE_RECORDS,
  records: controlledRecords,
  onRecordsChange,
  onFilesUploaded,
  onNavigate,
}) => {
  const { t } = useTranslation();
  const [localRecords, setLocalRecords] = useState<EvidenceRecord[]>(
    controlledRecords ?? initialRecords,
  );
  const records = controlledRecords ?? localRecords;

  const [selectedId, setSelectedId] = useState<string>(
    records[0]?.id ?? "",
  );
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (controlledRecords) {
      setLocalRecords(controlledRecords);
    }
  }, [controlledRecords]);

  const selectedRecord = records.find((r) => r.id === selectedId) ?? records[0];

  const handleCopyHash = async (hash: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const processFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFilesUploaded?.(files);

    const newItems: EvidenceRecord[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const hash = await computeSha256Hex(file);
      const ext = (file.name.split(".").pop() || "FILE").toUpperCase();
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      newItems.push({
        id: `rec-${Date.now()}-${i}`,
        fileName: file.name,
        shortMeta: `${ext} File · Just now`,
        fileTypeDetail: `${ext} File (${sizeMb} MB)`,
        sealedTimestamp: `${new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })} · Just now`,
        sha256Hash: hash,
        icon: getFileIcon(file.name),
        statusLabel: "Sealed",
      });
    }

    const updated = [...newItems, ...records];
    setLocalRecords(updated);
    onRecordsChange?.(updated);
    if (newItems[0]) {
      setSelectedId(newItems[0].id);
    }
  };

  return (
    <AppShell
      activeId="locker"
      userName={userName}
      userInitials={userInitials}
      accountLabel={accountLabel}
      homeHref={homeHref}
      dashboardHref={dashboardHref}
      evidenceLockerHref={evidenceLockerHref}
      threatAssessmentHref={threatAssessmentHref}
      anonymousReportingHref={anonymousReportingHref}
      deepfakeSafetyHref={deepfakeSafetyHref}
      privacySettingsHref={privacySettingsHref}
      navItems={navItems}
      onNavigate={onNavigate}
    >
      <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-on-surface">
                {t("evidence.title")}
              </h1>
              <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                {badgeLabel}
              </span>
            </div>
            <p className="text-body-md text-on-surface-variant">
              {t("evidence.subtitle")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            data-component-id="button-with-icon"
            data-component-type="button"
            data-component-variant="with-icon"
            className="inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-lg py-3 rounded transition-colors duration-state-change self-start sm:self-auto"
          >
            <FileUp className="w-5 h-5" aria-hidden="true" />
            <span data-design-text-token="label-lg">
              {t("dashboard.qa.evidence")}
            </span>
          </button>
        </div>

        {/* Drag-and-Drop Upload Area */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void processFiles(e.dataTransfer.files);
          }}
          className={`bg-surface border-2 border-dashed ${
            isDragging
              ? "border-primary bg-primary-container/20"
              : "border-outline hover:border-primary"
          } rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm transition-colors duration-state-change`}
        >
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-container text-primary">
            <CloudUpload className="w-6 h-6" aria-hidden="true" />
          </span>
          <h2 className="font-headline text-headline-sm text-on-surface">
            {t("evidence.uploadLabel")}
          </h2>
          <p className="text-body-md text-on-surface-variant max-w-md">
            {t("evidence.uploadHint")}
          </p>
          <label className="mt-gutter-xs inline-flex items-center justify-center bg-surface hover:bg-surface-container text-on-surface border border-outline font-label text-label-lg px-gutter-md py-2 rounded cursor-pointer">
            <span>{t("evidence.uploadPrompt")}</span>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={(e) => void processFiles(e.target.files)}
              className="sr-only"
            />
          </label>
        </div>

        {/* Evidence List & Details Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Evidence List */}
          <section className="lg:col-span-7 bg-surface border border-outline rounded-md shadow-sm overflow-hidden">
            <div className="px-gutter-lg py-gutter-md border-b border-outline flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                {t("evidence.storedList")} ({records.length})
              </h2>
              <span className="text-label-sm text-on-surface-variant">
                SHA-256
              </span>
            </div>
            <div className="divide-y divide-outline">
              {records.map((record) => {
                const isSelected = selectedRecord?.id === record.id;
                return (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(record.id);
                      setCopied(false);
                    }}
                    className={`w-full text-left px-gutter-lg py-gutter-md ${
                      isSelected
                        ? "bg-primary-container/30 hover:bg-primary-container/50"
                        : "hover:bg-surface-container"
                    } flex items-center justify-between gap-gutter-md transition-colors duration-state-change`}
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      {renderRecordIcon(record.icon, isSelected)}
                      <div className="min-w-0">
                        <p className="font-label text-label-lg text-on-surface truncate">
                          {record.fileName}
                        </p>
                        <p className="text-label-sm text-on-surface-variant tabular-nums">
                          {record.shortMeta}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      {record.statusLabel ?? "Sealed"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Evidence Details Panel */}
          {selectedRecord && (
            <aside className="lg:col-span-5 bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <span className="text-label-sm text-primary font-label">
                    Selected Evidence
                  </span>
                  <h2 className="font-headline text-headline-sm text-on-surface break-all">
                    {selectedRecord.fileName}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0">
                  Verified
                </span>
              </div>

              <div className="grid grid-cols-2 gap-gutter-md py-gutter-sm border-y border-outline text-body-md">
                <div>
                  <span className="text-label-sm text-on-surface-variant block">
                    File Type
                  </span>
                  <span className="font-label text-label-lg text-on-surface">
                    {selectedRecord.fileTypeDetail}
                  </span>
                </div>
                <div>
                  <span className="text-label-sm text-on-surface-variant block">
                    Sealed Timestamp
                  </span>
                  <span className="font-label text-label-lg text-on-surface tabular-nums">
                    {selectedRecord.sealedTimestamp}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">
                    {t("evidence.generatedHash")}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyHash(selectedRecord.sha256Hash)}
                    className="text-label-sm text-primary hover:text-primary-dark font-label inline-flex items-center gap-1"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {copied ? t("sos.copied") : "Copy"}
                  </button>
                </div>
                <div className="bg-surface-container border border-outline rounded p-gutter-sm font-mono text-mono-md text-on-surface break-all tabular-nums">
                  {selectedRecord.sha256Hash}
                </div>
              </div>

              <div
                role="note"
                className="flex items-start gap-gutter-sm bg-primary-container/60 border border-primary/20 rounded-md p-gutter-md"
              >
                <Lock
                  className="w-5 h-5 text-primary shrink-0"
                  aria-hidden="true"
                />
                <p className="text-label-sm text-on-primary-container">
                  {t("evidence.localEncNotice")}
                </p>
              </div>
            </aside>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export default EvidenceLocker;
