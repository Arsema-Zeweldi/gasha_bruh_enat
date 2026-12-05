import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  EyeOff,
  Lock,
  Send,
} from "lucide-react";
import { useTranslation } from "../i18n";
import { AppShell, type NavItem } from "./AppShell";

export type { NavItem };

export interface AnonymousReportData {
  isAnonymous: boolean;
  category: string;
  description: string;
  location: string;
  incidentDate: string;
  referenceId: string;
}

export interface AnonymousReportingProps {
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
  categories?: string[];
  onSubmitReport?: (data: AnonymousReportData) => void;
  onNavigate?: (route: string) => void;
}

function generateReferenceId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#ANON-${num}`;
}

export const AnonymousReporting: React.FC<AnonymousReportingProps> = ({
  userName = "Selamawit B.",
  userInitials = "SB",
  accountLabel = "Sample Demo Account",
  homeHref,
  dashboardHref = "#/dashboard",
  evidenceLockerHref,
  threatAssessmentHref,
  anonymousReportingHref,
  deepfakeSafetyHref,
  privacySettingsHref,
  navItems,
  categories,
  onSubmitReport,
  onNavigate,
}) => {
  const { t } = useTranslation();

  const resolvedCategories = categories ?? [
    t("threat.cat.harassment"),
    t("threat.cat.cyberbullying"),
    t("threat.cat.blackmail"),
    t("threat.cat.stalking"),
    t("threat.cat.doxxing"),
    t("threat.cat.deepfake"),
    t("threat.cat.other"),
  ];

  const [isAnonymous, setIsAnonymous] = useState(true);
  const [category, setCategory] = useState(resolvedCategories[0]);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [incidentDate, setIncidentDate] = useState("");
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const refId = generateReferenceId();
    setSubmittedRefId(refId);
    onSubmitReport?.({
      isAnonymous,
      category: category || resolvedCategories[0],
      description,
      location,
      incidentDate,
      referenceId: refId,
    });
  };

  const handleReset = () => {
    setSubmittedRefId(null);
    setDescription("");
    setLocation("");
    setIncidentDate("");
    setCopiedRef(false);
  };

  const handleCopyRef = async () => {
    if (
      !submittedRefId ||
      typeof navigator === "undefined" ||
      !navigator.clipboard
    )
      return;
    await navigator.clipboard.writeText(submittedRefId);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <AppShell
      activeId="report"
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
            {t("report.title")}
          </h1>
          <p className="text-body-md text-on-surface-variant">
            {t("report.subtitle")}
          </p>
        </div>

        {submittedRefId === null ? (
          <form
            id="report-form"
            onSubmit={handleSubmit}
            className="bg-surface border border-outline rounded-md p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg"
          >
            {/* Anonymous Toggle */}
            <div className="flex items-center justify-between gap-gutter-md bg-primary-container/50 border border-primary/20 rounded-md p-gutter-md">
              <div className="flex items-start gap-gutter-sm">
                <EyeOff
                  className="w-5 h-5 text-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <span className="font-label text-label-lg text-on-surface block">
                    {t("report.anonCheckbox")}
                  </span>
                  <span className="text-label-sm text-on-surface-variant">
                    {t("report.noticeBody")}
                  </span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-outline rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-surface after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                {t("report.fieldCategory")}
              </span>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded border border-outline bg-surface px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
              >
                {resolvedCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                {t("report.fieldDesc")}
              </span>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("report.descPlaceholder")}
                className="w-full rounded border border-outline bg-surface px-gutter-md py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  {t("report.fieldRegion")}
                </span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t("report.selectRegion")}
                  className="w-full rounded border border-outline bg-surface px-gutter-md py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  {t("report.fieldDate")}
                </span>
                <input
                  type="date"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="w-full rounded border border-outline bg-surface px-gutter-md py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
              </label>
            </div>

            <div
              role="note"
              className="flex items-start gap-gutter-sm bg-surface-container border border-outline rounded-md p-gutter-md"
            >
              <Lock
                className="w-5 h-5 text-primary shrink-0"
                aria-hidden="true"
              />
              <p className="text-label-sm text-on-surface-variant">
                {t("report.authorityBody")}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                data-component-id="button-primary"
                data-component-type="button"
                data-component-variant="primary"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-xl py-3 rounded transition-colors duration-state-change"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span data-design-text-token="label-lg">
                  {t("report.submitBtn")}
                </span>
              </button>
            </div>
          </form>
        ) : (
          <section
            id="report-success"
            className="bg-surface border border-outline rounded-md p-gutter-xl shadow-sm text-center flex flex-col items-center gap-gutter-md"
          >
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-container text-primary">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              {t("report.savedSuccess")}
            </h2>
            <p className="text-body-md text-on-surface-variant max-w-md">
              {t("report.authorityBody")}
            </p>
            <div className="bg-surface-container border border-outline rounded px-gutter-lg py-gutter-sm font-mono text-mono-md text-on-surface tabular-nums flex items-center gap-gutter-sm">
              <span>{submittedRefId}</span>
              <button
                type="button"
                onClick={() => void handleCopyRef()}
                className="text-label-sm text-primary hover:text-primary-dark font-label inline-flex items-center gap-1"
              >
                {copiedRef ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {copiedRef ? t("sos.copied") : "Copy"}
              </button>
            </div>
            <div className="flex flex-wrap justify-center gap-gutter-sm pt-gutter-sm">
              <a
                href={dashboardHref}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate("/dashboard");
                  }
                }}
                className="inline-flex items-center justify-center bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-lg py-2.5 rounded"
              >
                {t("nav.dashboard")}
              </a>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center bg-surface hover:bg-surface-container text-on-surface border border-outline font-label text-label-lg px-gutter-lg py-2.5 rounded"
              >
                {t("dashboard.qa.report")}
              </button>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
};

export default AnonymousReporting;
