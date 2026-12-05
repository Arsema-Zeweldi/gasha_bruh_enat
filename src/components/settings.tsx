import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Cpu,
  HardDriveDownload,
  Lock,
  LogOut,
  UserCheck,
  Wifi,
  WifiOff,
} from "lucide-react";
import type { Language, SafeContact } from "../types/gasha";
import { LANGUAGE_OPTIONS, useTranslation } from "../i18n";
import { TRANSLATIONS } from "../i18n/translations";
import { loadAllEvidenceDecrypted, saveSafeContact } from "../services/vaultDb";
import { AppShell, type NavItem } from "./AppShell";

export type { NavItem };

export type LanguageOption = Language;

export interface PrivacySettingsProps {
  vaultKey?: CryptoKey;
  lang?: Language;
  onChangeLang?: (lang: Language) => void;
  safeContact?: SafeContact;
  onSafeContactUpdated?: (contact: SafeContact) => void;
  onPanicExit?: () => void;
  embedded?: boolean;
  onNavigate?: (route: string) => void;
  userName?: string;
  userInitials?: string;
  accountLabel?: string;
  badgeLabel?: string;
  initialDisplayName?: string;
  initialRecoveryContact?: string;
  initialLanguage?: LanguageOption;
  initialAutoVerifySha256?: boolean;
  faydaStatusLabel?: string;
  faydaVerified?: boolean;
  storageSummary?: string;
  storagePercent?: number;
  homeHref?: string;
  dashboardHref?: string;
  evidenceLockerHref?: string;
  threatAssessmentHref?: string;
  anonymousReportingHref?: string;
  deepfakeSafetyHref?: string;
  privacySettingsHref?: string;
  faydaVerificationHref?: string;
  loginHref?: string;
  navItems?: NavItem[];
  onDisplayNameChange?: (value: string) => void;
  onRecoveryContactChange?: (value: string) => void;
  onLanguageChange?: (lang: LanguageOption) => void;
  onAutoVerifyChange?: (checked: boolean) => void;
  onLogOut?: (e: React.MouseEvent<HTMLElement>) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const PrivacySettings: React.FC<PrivacySettingsProps> = ({
  vaultKey,
  lang,
  onChangeLang,
  safeContact,
  onSafeContactUpdated,
  onPanicExit,
  embedded = false,
  onNavigate,
  userName = "Selamawit B.",
  userInitials = "SB",
  accountLabel = "Sample Demo Account",
  badgeLabel = "Sample Demo",
  initialDisplayName = "Selamawit Bekele",
  initialRecoveryContact = "selam.demo@example.et",
  initialAutoVerifySha256 = true,
  faydaStatusLabel,
  faydaVerified = false,
  storageSummary = "4 sealed files · 12.4 MB used of 5 GB",
  storagePercent = 8.33,
  homeHref,
  dashboardHref,
  evidenceLockerHref,
  threatAssessmentHref,
  anonymousReportingHref,
  deepfakeSafetyHref,
  privacySettingsHref,
  faydaVerificationHref = "#/fayda-verification",
  loginHref = "#/login",
  navItems,
  onDisplayNameChange,
  onRecoveryContactChange,
  onLanguageChange,
  onAutoVerifyChange,
  onLogOut,
}) => {
  const { language, setLanguage, t } = useTranslation();
  const activeLanguage = lang ?? language;
  const legacySettingsT =
    (TRANSLATIONS[activeLanguage] ?? TRANSLATIONS.en).settingsTab;

  const [displayName, setDisplayName] = useState(
    safeContact?.name || initialDisplayName,
  );
  const [recoveryContact, setRecoveryContact] = useState(
    safeContact?.phone || initialRecoveryContact,
  );
  const [relationship, setRelationship] = useState(
    safeContact?.relationship ?? "",
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [savingContact, setSavingContact] = useState(false);

  const [autoVerifySha256, setAutoVerifySha256] = useState(
    initialAutoVerifySha256,
  );

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );
  const [swRegistered, setSwRegistered] = useState(false);
  const [vaultStats, setVaultStats] = useState<{
    count: number;
    bytes: number;
  } | null>(null);

  useEffect(() => {
    if (safeContact) {
      if (safeContact.name) setDisplayName(safeContact.name);
      if (safeContact.phone) setRecoveryContact(safeContact.phone);
      setRelationship(safeContact.relationship);
    }
  }, [safeContact]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.getRegistration().then((reg) => {
        setSwRegistered(Boolean(reg));
      });
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!vaultKey) return;
    let active = true;
    void loadAllEvidenceDecrypted(vaultKey)
      .then((records) => {
        if (!active) return;
        const totalBytes = records.reduce((sum, r) => sum + r.fileSize, 0);
        setVaultStats({ count: records.length, bytes: totalBytes });
      })
      .catch(() => {
        // Non-fatal
      });
    return () => {
      active = false;
    };
  }, [vaultKey]);

  const handleLanguageSelect = (nextLang: LanguageOption) => {
    setLanguage(nextLang);
    onChangeLang?.(nextLang);
    onLanguageChange?.(nextLang);
  };

  const handleSaveSafeContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContact(true);
    try {
      const updated: SafeContact = {
        name: displayName.trim(),
        phone: recoveryContact.trim(),
        relationship: relationship.trim(),
      };
      if (vaultKey) {
        await saveSafeContact(vaultKey, updated);
      }
      onSafeContactUpdated?.(updated);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } finally {
      setSavingContact(false);
    }
  };

  const computedStorageSummary = vaultStats
    ? `${vaultStats.count} · ${formatBytes(vaultStats.bytes)}`
    : storageSummary;

  const computedStoragePercent = vaultStats
    ? Math.min(
        100,
        Math.max(
          vaultStats.count > 0 ? 4 : 0,
          (vaultStats.bytes / (50 * 1024 * 1024)) * 100,
        ),
      )
    : storagePercent;

  const resolvedFaydaLabel =
    faydaStatusLabel ??
    (faydaVerified ? t("auth.statusVerified") : t("auth.statusNotVerified"));

  const content = (
    <div className="max-w-4xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-on-surface">
          {t("settings.title")}
        </h1>
        <p className="text-body-md text-on-surface-variant">
          {t("settings.subtitle")}
        </p>
      </div>

      {/* Profile Settings / Safe Contact */}
      <form
        onSubmit={(e) => void handleSaveSafeContact(e)}
        className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="font-headline text-headline-sm text-on-surface">
              {t("settings.profileSection")}
            </h2>
          </div>
          <span className="px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
            {badgeLabel}
          </span>
        </div>
        <div
          className={`grid grid-cols-1 ${
            vaultKey ? "sm:grid-cols-3" : "sm:grid-cols-2"
          } gap-gutter-md`}
        >
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-on-surface">
              {t("settings.displayName")}
            </span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                onDisplayNameChange?.(e.target.value);
              }}
              className="w-full rounded border border-outline bg-surface px-gutter-md py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-on-surface">
              {t("settings.recoveryContact")}
            </span>
            <input
              type="text"
              value={recoveryContact}
              onChange={(e) => {
                setRecoveryContact(e.target.value);
                onRecoveryContactChange?.(e.target.value);
              }}
              className="w-full rounded border border-outline bg-surface px-gutter-md py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>
          {vaultKey && (
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                {legacySettingsT.contactRelation}
              </span>
              <input
                type="text"
                value={relationship}
                placeholder={legacySettingsT.contactRelation}
                onChange={(e) => setRelationship(e.target.value)}
                className="w-full rounded border border-outline bg-surface px-gutter-md py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
              />
            </label>
          )}
        </div>
        {(vaultKey || onSafeContactUpdated) && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={savingContact}
              className="inline-flex items-center gap-2 rounded bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-md py-2 transition-colors duration-state-change disabled:opacity-60"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{t("settings.saveProfileBtn")}</span>
            </button>
            {savedNotice && (
              <span className="text-label-lg text-primary font-label">
                {legacySettingsT.contactSaved}
              </span>
            )}
          </div>
        )}
      </form>

      {/* Language Selector (English / አማርኛ / Afaan Oromoo) */}
      <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              {t("settings.langSection")}
            </h2>
            <p className="text-body-md text-on-surface-variant">
              {t("settings.langHelp")}
            </p>
          </div>
          <div
            className="inline-flex flex-wrap rounded border border-outline p-1 bg-surface-container self-start sm:self-auto"
            role="group"
            aria-label="Language selector"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                aria-pressed={activeLanguage === opt.code}
                onClick={() => handleLanguageSelect(opt.code)}
                className={
                  activeLanguage === opt.code
                    ? "px-gutter-md py-1.5 rounded bg-surface text-on-surface font-label text-label-lg shadow-sm"
                    : "px-gutter-md py-1.5 rounded text-on-surface-variant hover:text-on-surface font-label text-label-lg transition-colors duration-state-change"
                }
              >
                {opt.nativeLabel}
              </button>
            ))}
          </div>
        </div>
        {(activeLanguage === "am" || activeLanguage === "om") && (
          <p className="text-label-sm text-on-surface-variant bg-surface-container border border-outline rounded px-3 py-2">
            {t("lang.reviewNotice")}
          </p>
        )}
      </section>

      {/* Privacy Controls */}
      <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-sm text-on-surface">
          {t("settings.privacyControls")}
        </h2>
        <div className="divide-y divide-outline">
          <div className="py-gutter-sm flex items-center justify-between gap-gutter-md">
            <div>
              <span className="font-label text-label-lg text-on-surface block">
                {t("settings.separateIdentityLabel")}
              </span>
              <span className="text-label-sm text-on-surface-variant">
                {t("settings.separateIdentityDesc")}
              </span>
            </div>
            <span className="px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0">
              {t("settings.alwaysActive")}
            </span>
          </div>
          <label className="py-gutter-sm flex items-center justify-between gap-gutter-md cursor-pointer">
            <div>
              <span className="font-label text-label-lg text-on-surface block">
                {t("settings.autoVerifySha")}
              </span>
              <span className="text-label-sm text-on-surface-variant">
                {t("settings.autoVerifyShaDesc")}
              </span>
            </div>
            <input
              type="checkbox"
              checked={autoVerifySha256}
              onChange={(e) => {
                setAutoVerifySha256(e.target.checked);
                onAutoVerifyChange?.(e.target.checked);
              }}
              className="rounded border-outline text-primary focus:ring-primary h-5 w-5"
            />
          </label>
        </div>
      </section>

      {/* Fayda Status & Evidence Storage */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-sm text-on-surface">
              {t("settings.faydaSection")}
            </h2>
            <p className="text-body-md text-on-surface-variant">
              {t("auth.statusIdentity")}:{" "}
              <strong className="text-on-surface">{resolvedFaydaLabel}</strong>
            </p>
            <p className="text-label-sm text-on-surface-variant">
              {t("auth.isolationNote")}
            </p>
          </div>
          {!faydaVerified && (
            <a
              href={faydaVerificationHref}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate("/fayda-verification");
                }
              }}
              className="inline-flex items-center justify-center bg-surface hover:bg-surface-container text-on-surface border border-outline font-label text-label-lg px-gutter-md py-2 rounded self-start transition-colors duration-state-change"
            >
              {t("settings.verifyFaydaBtn")}
            </a>
          )}
        </section>

        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-sm text-on-surface">
            {t("settings.localDataSection")}
          </h2>
          <p className="text-body-md text-on-surface-variant">
            {computedStorageSummary}
          </p>
          <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden border border-outline mt-gutter-xs">
            <div
              className="h-full bg-primary rounded-full transition-all duration-state-change"
              style={{
                width: `${Math.min(100, Math.max(0, computedStoragePercent))}%`,
              }}
            />
          </div>
          <p className="text-label-sm text-on-surface-variant mt-gutter-xs">
            {t("landing.archBadge")}
          </p>
        </section>
      </div>

      {/* Offline PWA & Zero-Knowledge Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-2 text-primary">
            <HardDriveDownload className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-headline text-headline-sm text-on-surface">
              {legacySettingsT.pwaTitle}
            </h2>
          </div>
          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-2 rounded border border-outline bg-surface-container px-3 py-2 text-label-sm text-on-surface">
              {isOnline ? (
                <Wifi
                  className="h-4 w-4 text-primary shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <WifiOff
                  className="h-4 w-4 text-error shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>
                {isOnline ? legacySettingsT.pwaOnline : legacySettingsT.pwaOffline}
              </span>
            </div>
            <div className="flex items-center gap-2 rounded border border-outline bg-surface-container px-3 py-2 text-label-sm text-on-surface">
              <CheckCircle2
                className="h-4 w-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>
                {swRegistered
                  ? legacySettingsT.swActive
                  : legacySettingsT.swPending}
              </span>
            </div>
          </div>
        </section>

        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-2 text-primary">
            <Cpu className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-headline text-headline-sm text-on-surface">
              {legacySettingsT.cryptoTitle}
            </h2>
          </div>
          <p className="text-label-sm text-on-surface-variant leading-relaxed">
            {legacySettingsT.cryptoDesc}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="rounded border border-outline bg-surface-container px-2.5 py-1 font-mono text-label-sm text-on-surface">
              PBKDF2-SHA256
            </span>
            <span className="rounded border border-outline bg-surface-container px-2.5 py-1 font-mono text-label-sm text-on-surface">
              AES-256-GCM
            </span>
            <span className="rounded border border-outline bg-surface-container px-2.5 py-1 font-mono text-label-sm text-on-surface">
              IndexedDB Local-Only
            </span>
          </div>
        </section>
      </div>

      {/* Logout Action */}
      <div className="pt-gutter-sm flex justify-end">
        <a
          href={loginHref}
          onClick={(e) => {
            onLogOut?.(e);
            if (onPanicExit) {
              e.preventDefault();
              onPanicExit();
            } else if (onNavigate) {
              e.preventDefault();
              onNavigate("/login");
            }
          }}
          className="inline-flex items-center justify-center gap-gutter-sm bg-error-container hover:bg-error text-on-error-container hover:text-on-error font-label text-label-lg px-gutter-lg py-2.5 rounded transition-colors duration-state-change"
        >
          <LogOut className="h-5 w-5" aria-hidden="true" />
          <span>{onPanicExit ? legacySettingsT.wipeMemoryBtn : t("app.signOut")}</span>
        </a>
      </div>
    </div>
  );

  if (embedded) {
    return (
      <div className="bg-surface-container text-on-surface font-body rounded-2xl border border-outline">
        {content}
      </div>
    );
  }

  return (
    <AppShell
      activeId="settings"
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
      {content}
    </AppShell>
  );
};

export default PrivacySettings;
