import React from "react";
import {
  ArrowRight,
  CheckCircle2,
  EyeOff,
  FileAudio,
  FileImage,
  FileText,
  FileUp,
  FileVideo,
  FolderKanban,
  Lightbulb,
  ListChecks,
  Megaphone,
  ShieldAlert,
  ShieldCheck,
  ShieldPlus,
} from "lucide-react";
import { useTranslation } from "../i18n";
import { AppShell, type NavItem } from "./AppShell";

export type { NavItem };

export interface EvidenceItem {
  id: string;
  fileName: string;
  meta: string;
  icon: string;
  badgeText?: string;
}

export interface ReportItem {
  id: string;
  title: string;
  meta: string;
  status: string;
}

export interface DashboardProps {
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
  preservedEvidenceCount?: number;
  preservedEvidenceBadge?: string;
  threatAssessmentsCount?: number;
  lastThreatCheckLabel?: string;
  anonymousReportsCount?: number;
  anonymousReportsBadge?: string;
  navItems?: NavItem[];
  recentEvidence?: EvidenceItem[];
  recentReports?: ReportItem[];
  safetyTipText?: string;
  onNavigate?: (route: string) => void;
}

const DEFAULT_EVIDENCE: EvidenceItem[] = [
  {
    id: "ev-1",
    fileName: "telegram_threat_capture_01.png",
    meta: "Dec 04, 2026 · PNG Screenshot",
    icon: "image",
    badgeText: "SHA-256",
  },
  {
    id: "ev-2",
    fileName: "harassment_voicemail_log.mp3",
    meta: "Dec 02, 2026 · Audio Clip",
    icon: "audio_file",
    badgeText: "SHA-256",
  },
];

const DEFAULT_REPORTS: ReportItem[] = [
  {
    id: "rep-1",
    title: "Online Harassment · #ANON-4821",
    meta: "Submitted Dec 03, 2026 · Addis Ababa",
    status: "Logged",
  },
];

function renderEvidenceIcon(icon: string) {
  const cls = "w-5 h-5 text-on-surface-variant shrink-0";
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

export const Dashboard: React.FC<DashboardProps> = ({
  userName = "Selamawit",
  userInitials = "SB",
  accountLabel = "Sample Demo Account",
  badgeLabel = "Sample Demo",
  homeHref = "#/",
  dashboardHref = "#/dashboard",
  evidenceLockerHref = "#/evidence-locker",
  threatAssessmentHref = "#/threat-assessment",
  anonymousReportingHref = "#/anonymous-reporting",
  deepfakeSafetyHref = "#/deepfake-safety",
  privacySettingsHref = "#/settings",
  preservedEvidenceCount = 4,
  preservedEvidenceBadge = "All SHA-256 Verified",
  threatAssessmentsCount = 2,
  lastThreatCheckLabel = "Last check: Dec 04, 2026",
  anonymousReportsCount = 1,
  anonymousReportsBadge = "Zero-ID Protected",
  navItems,
  recentEvidence = DEFAULT_EVIDENCE,
  recentReports = DEFAULT_REPORTS,
  safetyTipText,
  onNavigate,
}) => {
  const { t } = useTranslation();
  const displayName = userName.includes(" ") ? userName : `${userName} B.`;

  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: string,
  ) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(route);
    }
  };

  return (
    <AppShell
      activeId="dashboard"
      userName={displayName}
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
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <h1
                className="font-headline text-headline-lg text-on-surface"
                data-design-text-token="headline-lg"
              >
                {t("dashboard.welcome")}, {userName}
              </h1>
              <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                {badgeLabel}
              </span>
            </div>
            <p className="text-body-md text-on-surface-variant">
              {t("dashboard.overviewSubtitle")}
            </p>
          </div>
          <a
            href={evidenceLockerHref}
            onClick={(e) => handleLink(e, "/evidence-locker")}
            data-component-id="button-with-icon"
            data-component-type="button"
            data-component-variant="with-icon"
            className="inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-lg py-3 rounded transition-colors duration-state-change self-start sm:self-auto"
          >
            <ShieldPlus className="w-5 h-5" aria-hidden="true" />
            <span data-design-text-token="label-lg">
              {t("dashboard.qa.evidence")}
            </span>
          </a>
        </div>

        {/* Emergency Guidance Banner */}
        <div
          role="alert"
          data-component-id="alert-error"
          data-component-type="alert"
          data-component-variant="error"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md bg-error-container border border-error/20 text-on-error-container rounded-md p-gutter-md"
        >
          <div className="flex items-start gap-gutter-sm">
            <ShieldAlert
              className="w-5 h-5 text-error shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-0.5">
              <span
                className="font-label text-label-lg"
                data-design-text-token="label-lg"
              >
                {t("landing.urgentDanger")}
              </span>
              <p className="text-body-md" data-design-text-token="body-md">
                {t("threat.urgentPhysicalStep")}
              </p>
            </div>
          </div>
          <a
            href={threatAssessmentHref}
            onClick={(e) => handleLink(e, "/threat-assessment")}
            className="inline-flex items-center justify-center bg-error hover:bg-on-error-container text-on-error font-label text-label-lg px-gutter-md py-2 rounded shrink-0 transition-colors duration-state-change"
          >
            {t("dashboard.qa.threat")}
          </a>
        </div>

        {/* Safety Overview Cards */}
        <section
          aria-label="Safety overview metrics"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
        >
          <article
            data-component-id="card-elevated"
            data-component-type="card"
            data-component-variant="elevated"
            className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full"
          >
            <header className="flex items-center justify-between">
              <span className="font-label text-label-lg text-on-surface-variant">
                {t("dashboard.statEvidence")}
              </span>
              <span
                className="text-primary bg-primary-container p-gutter-sm rounded inline-flex"
                aria-hidden="true"
              >
                <FolderKanban className="w-5 h-5" />
              </span>
            </header>
            <div className="flex items-baseline justify-between">
              <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                {preservedEvidenceCount}
              </span>
              <span className="text-label-sm text-on-primary-container bg-primary-container px-gutter-sm py-0.5 rounded-full">
                {preservedEvidenceBadge}
              </span>
            </div>
          </article>

          <article
            data-component-id="card-elevated"
            data-component-type="card"
            data-component-variant="elevated"
            className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full"
          >
            <header className="flex items-center justify-between">
              <span className="font-label text-label-lg text-on-surface-variant">
                {t("dashboard.statThreats")}
              </span>
              <span
                className="text-primary bg-primary-container p-gutter-sm rounded inline-flex"
                aria-hidden="true"
              >
                <ShieldCheck className="w-5 h-5" />
              </span>
            </header>
            <div className="flex items-baseline justify-between">
              <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                {threatAssessmentsCount}
              </span>
              <span className="text-label-sm text-on-surface-variant">
                {lastThreatCheckLabel}
              </span>
            </div>
          </article>

          <article
            data-component-id="card-elevated"
            data-component-type="card"
            data-component-variant="elevated"
            className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full"
          >
            <header className="flex items-center justify-between">
              <span className="font-label text-label-lg text-on-surface-variant">
                {t("dashboard.statReports")}
              </span>
              <span
                className="text-primary bg-primary-container p-gutter-sm rounded inline-flex"
                aria-hidden="true"
              >
                <Megaphone className="w-5 h-5" />
              </span>
            </header>
            <div className="flex items-baseline justify-between">
              <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                {anonymousReportsCount}
              </span>
              <span className="text-label-sm text-on-primary-container bg-primary-container px-gutter-sm py-0.5 rounded-full">
                {anonymousReportsBadge}
              </span>
            </div>
          </article>
        </section>

        {/* Quick Actions */}
        <section
          aria-label={t("dashboard.quickActions")}
          className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md"
        >
          <a
            href={evidenceLockerHref}
            onClick={(e) => handleLink(e, "/evidence-locker")}
            data-component-id="card-interactive"
            data-component-type="card"
            data-component-variant="interactive"
            className="bg-surface border border-outline hover:border-primary rounded-md p-gutter-md shadow-sm flex items-center justify-between gap-gutter-sm transition-colors duration-state-change"
          >
            <div className="flex items-center gap-gutter-sm">
              <FileUp className="w-5 h-5 text-primary" aria-hidden="true" />
              <div>
                <span className="font-label text-label-lg text-on-surface block">
                  {t("dashboard.qa.evidence")}
                </span>
                <span className="text-label-sm text-on-surface-variant">
                  {t("dashboard.qa.evidenceSub")}
                </span>
              </div>
            </div>
            <ArrowRight
              className="w-4 h-4 text-on-surface-variant"
              aria-hidden="true"
            />
          </a>
          <a
            href={threatAssessmentHref}
            onClick={(e) => handleLink(e, "/threat-assessment")}
            data-component-id="card-interactive"
            data-component-type="card"
            data-component-variant="interactive"
            className="bg-surface border border-outline hover:border-primary rounded-md p-gutter-md shadow-sm flex items-center justify-between gap-gutter-sm transition-colors duration-state-change"
          >
            <div className="flex items-center gap-gutter-sm">
              <ListChecks className="w-5 h-5 text-primary" aria-hidden="true" />
              <div>
                <span className="font-label text-label-lg text-on-surface block">
                  {t("dashboard.qa.threat")}
                </span>
                <span className="text-label-sm text-on-surface-variant">
                  {t("dashboard.qa.threatSub")}
                </span>
              </div>
            </div>
            <ArrowRight
              className="w-4 h-4 text-on-surface-variant"
              aria-hidden="true"
            />
          </a>
          <a
            href={anonymousReportingHref}
            onClick={(e) => handleLink(e, "/anonymous-reporting")}
            data-component-id="card-interactive"
            data-component-type="card"
            data-component-variant="interactive"
            className="bg-surface border border-outline hover:border-primary rounded-md p-gutter-md shadow-sm flex items-center justify-between gap-gutter-sm transition-colors duration-state-change"
          >
            <div className="flex items-center gap-gutter-sm">
              <EyeOff className="w-5 h-5 text-primary" aria-hidden="true" />
              <div>
                <span className="font-label text-label-lg text-on-surface block">
                  {t("dashboard.qa.report")}
                </span>
                <span className="text-label-sm text-on-surface-variant">
                  {t("dashboard.qa.reportSub")}
                </span>
              </div>
            </div>
            <ArrowRight
              className="w-4 h-4 text-on-surface-variant"
              aria-hidden="true"
            />
          </a>
        </section>

        {/* Recent Evidence, Recent Reports, Safety Tips */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          {/* Recent Evidence */}
          <section className="lg:col-span-7 bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                {t("dashboard.recentEvidence")}
              </h2>
              <a
                href={evidenceLockerHref}
                onClick={(e) => handleLink(e, "/evidence-locker")}
                className="font-label text-label-sm text-primary hover:text-primary-dark"
              >
                {t("landing.explore")} →
              </a>
            </div>
            <div className="divide-y divide-outline">
              {recentEvidence.map((item) => (
                <div
                  key={item.id}
                  className="py-gutter-sm flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-sm">
                    {renderEvidenceIcon(item.icon)}
                    <div>
                      <p className="font-label text-label-lg text-on-surface">
                        {item.fileName}
                      </p>
                      <p className="text-label-sm text-on-surface-variant tabular-nums">
                        {item.meta}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {item.badgeText ?? "SHA-256"}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Reports & Safety Tips */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {t("dashboard.recentReports")}
                </h2>
                <a
                  href={anonymousReportingHref}
                  onClick={(e) => handleLink(e, "/anonymous-reporting")}
                  className="font-label text-label-sm text-primary hover:text-primary-dark"
                >
                  {t("dashboard.qa.report")}
                </a>
              </div>
              {recentReports.map((report) => (
                <div
                  key={report.id}
                  className="p-gutter-md rounded bg-surface-container border border-outline flex items-center justify-between gap-gutter-sm"
                >
                  <div>
                    <p className="font-label text-label-lg text-on-surface">
                      {report.title}
                    </p>
                    <p className="text-label-sm text-on-surface-variant tabular-nums">
                      {report.meta}
                    </p>
                  </div>
                  <span className="px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                    {report.status}
                  </span>
                </div>
              ))}
            </section>

            <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <Lightbulb
                  className="w-5 h-5 text-primary"
                  aria-hidden="true"
                />
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {t("dashboard.safetyTips")}
                </h2>
              </div>
              <p className="text-body-md text-on-surface-variant">
                {safetyTipText ?? t("dashboard.tip1")}
              </p>
              <a
                href={deepfakeSafetyHref}
                onClick={(e) => handleLink(e, "/deepfake-safety")}
                className="font-label text-label-lg text-primary hover:text-primary-dark self-start"
              >
                {t("landing.readDeepfake")} →
              </a>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default Dashboard;
