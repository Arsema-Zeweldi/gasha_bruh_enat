import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FolderLock,
  Megaphone,
  PhoneCall,
  ScanFace,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useTranslation } from "../i18n";
import { AppShell, type NavItem } from "./AppShell";
import {
  analyzeThreatText,
  DEMO_SIMULATION_PRESETS,
} from "../services/triageEngine";
import { TRANSLATIONS } from "../i18n/translations";
import type { Language, ThreatTriageResult } from "../types/gasha";

export interface ThreatAssessmentProps {
  lang?: Language;
  userName?: string;
  userInitials?: string;
  accountLabel?: string;
  homeHref?: string;
  dashboardHref?: string;
  evidenceLockerHref?: string;
  threatAssessmentHref?: string;
  anonymousReportingHref?: string;
  deepfakeSafetyHref?: string;
  privacySettingsHref?: string;
  navItems?: NavItem[];
  onNavigate?: (route: string) => void;
  onAssessmentComplete?: (result: ThreatTriageResult) => void;
}

export const ThreatAssessment: React.FC<ThreatAssessmentProps> = ({
  lang,
  userName,
  userInitials,
  accountLabel,
  homeHref,
  dashboardHref,
  evidenceLockerHref = "#/evidence-locker",
  threatAssessmentHref,
  anonymousReportingHref = "#/anonymous-reporting",
  deepfakeSafetyHref = "#/deepfake-safety",
  privacySettingsHref,
  navItems,
  onNavigate,
  onAssessmentComplete,
}) => {
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<ThreatTriageResult | null>(null);
  const { language, t } = useTranslation();

  const activeLang = lang ?? language;
  const legacyT = TRANSLATIONS[activeLang] ?? TRANSLATIONS.en;

  const handleAnalyze = (textToAnalyze: string) => {
    const res = analyzeThreatText(textToAnalyze);
    setResult(res);
    onAssessmentComplete?.(res);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleAnalyze(inputText);
  };

  const handleNavAction = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: string,
  ) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(route);
    }
  };

  const actionPlan =
    result?.category && legacyT.actionPlans[result.category]
      ? legacyT.actionPlans[result.category]
      : null;

  return (
    <AppShell
      activeId="threat"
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
      <div className="max-w-4xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">
            {t("threat.title")}
          </h1>
          <p className="text-body-md text-on-surface-variant">
            {t("threat.subtitle")}
          </p>
        </div>

        {/* Guided Triage Input */}
        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">
              {t("threat.step2")}
            </h2>
            <span className="inline-flex items-center gap-1.5 px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t("app.localPrivacy")}
            </span>
          </div>

          <textarea
            rows={4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t("threat.contextPlaceholder")}
            className="w-full rounded border border-outline bg-surface px-gutter-md py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
          />

          {/* Quick Scenario Presets */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {t("threat.step1")}
            </span>
            <div className="flex flex-wrap gap-gutter-xs">
              {DEMO_SIMULATION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    const combined = `${preset.sampleOcrText}\n${preset.sampleNote}`;
                    setInputText(combined);
                    handleAnalyze(combined);
                  }}
                  className="rounded border border-outline bg-surface-container hover:border-primary px-gutter-sm py-1.5 font-label text-label-sm text-on-surface transition-colors duration-state-change"
                >
                  {activeLang === "am" ? preset.labelAm : preset.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-lg py-2.5 rounded transition-colors duration-state-change disabled:opacity-50"
            >
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              <span>{t("threat.assessBtn")}</span>
            </button>
          </div>
        </form>

        {/* Triage Result */}
        {result && (
          <section
            aria-live="polite"
            className={`border rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md ${
              result.tier === "tier1"
                ? "bg-error-container border-error/30 text-on-error-container"
                : result.tier === "tier2"
                  ? "bg-surface border-primary/40 text-on-surface"
                  : "bg-surface border-outline text-on-surface"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                {result.tier === "tier1" ? (
                  <AlertTriangle
                    className="h-6 w-6 text-error shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <CheckCircle2
                    className="h-6 w-6 text-primary shrink-0"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <h2 className="font-headline text-headline-sm">
                    {result.tier === "tier1"
                      ? legacyT.emergency.badge
                      : result.tier === "tier2"
                        ? `${legacyT.triage.tier2Badge} (${result.category?.replace("_", " ") ?? ""})`
                        : t("threat.readyTitle")}
                  </h2>
                  <p className="text-label-sm opacity-90">
                    {t("threat.riskLabel")}: {result.severityScore}/100
                  </p>
                </div>
              </div>
              {result.tier === "tier1" && (
                <div className="flex flex-wrap gap-gutter-sm">
                  <a
                    href="tel:991"
                    className="inline-flex items-center gap-1.5 bg-error text-on-error font-label text-label-lg px-gutter-md py-2 rounded"
                  >
                    <PhoneCall className="h-4 w-4" aria-hidden="true" />
                    {legacyT.emergency.callPolice}
                  </a>
                  <a
                    href="tel:7711"
                    className="inline-flex items-center gap-1.5 bg-surface text-on-surface border border-outline font-label text-label-lg px-gutter-md py-2 rounded"
                  >
                    <PhoneCall className="h-4 w-4" aria-hidden="true" />
                    {legacyT.emergency.callHelpline}
                  </a>
                </div>
              )}
            </div>

            {result.matchedTerms.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-label-sm font-label">
                  {legacyT.triage.matchedTerms}:
                </span>
                {result.matchedTerms.map((term) => (
                  <span
                    key={term}
                    className="rounded bg-surface px-2 py-0.5 border border-outline text-label-sm text-on-surface"
                  >
                    {term}
                  </span>
                ))}
              </div>
            )}

            {actionPlan && (
              <div className="bg-surface border border-outline rounded-md p-gutter-md text-on-surface flex flex-col gap-gutter-sm">
                <div>
                  <h3 className="font-headline text-headline-sm">
                    {actionPlan.title}
                  </h3>
                  <p className="text-label-sm text-on-surface-variant">
                    {actionPlan.subtitle}
                  </p>
                </div>
                <ul className="flex flex-col gap-1.5 text-body-md">
                  {actionPlan.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
                <p className="text-label-sm text-primary font-label pt-1">
                  {actionPlan.helplineNote}
                </p>
              </div>
            )}

            <p className="text-label-sm text-on-surface-variant">
              {t("threat.disclaimerBody")}
            </p>

            {/* Next Step Navigation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-gutter-xs">
              <a
                href={evidenceLockerHref}
                onClick={(e) => handleNavAction(e, "/evidence-locker")}
                className="bg-surface border border-outline hover:border-primary rounded p-gutter-md flex items-center justify-between text-on-surface transition-colors duration-state-change"
              >
                <span className="inline-flex items-center gap-2 font-label text-label-lg">
                  <FolderLock
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  {t("dashboard.qa.evidence")}
                </span>
                <ArrowRight className="h-4 w-4 text-on-surface-variant" />
              </a>
              <a
                href={anonymousReportingHref}
                onClick={(e) => handleNavAction(e, "/anonymous-reporting")}
                className="bg-surface border border-outline hover:border-primary rounded p-gutter-md flex items-center justify-between text-on-surface transition-colors duration-state-change"
              >
                <span className="inline-flex items-center gap-2 font-label text-label-lg">
                  <Megaphone
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  {t("dashboard.qa.report")}
                </span>
                <ArrowRight className="h-4 w-4 text-on-surface-variant" />
              </a>
              <a
                href={deepfakeSafetyHref}
                onClick={(e) => handleNavAction(e, "/deepfake-safety")}
                className="bg-surface border border-outline hover:border-primary rounded p-gutter-md flex items-center justify-between text-on-surface transition-colors duration-state-change"
              >
                <span className="inline-flex items-center gap-2 font-label text-label-lg">
                  <ScanFace
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  {t("nav.deepfake")}
                </span>
                <ArrowRight className="h-4 w-4 text-on-surface-variant" />
              </a>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
};

export default ThreatAssessment;
