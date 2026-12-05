import React from "react";
import {
  AlertTriangle,
  AudioWaveform,
  CheckCircle2,
  ScanFace,
  ShieldPlus,
} from "lucide-react";
import { useTranslation } from "../i18n";
import { AppShell, type NavItem } from "./AppShell";

export type { NavItem };

export interface WarningSign {
  id: string;
  icon: string;
  title: string;
  description: string;
  variant?: "primary" | "error";
}

export interface ResponseStep {
  id: string;
  boldPrefix: string;
  text: string;
}

export interface DeepfakeSafetyCenterProps {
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
  illustrationSrc?: string;
  illustrationAlt?: string;
  navItems?: NavItem[];
  warningSigns?: WarningSign[];
  responseSteps?: ResponseStep[];
  preventionText?: string;
  onNavigate?: (route: string) => void;
}

function renderWarningIcon(icon: string, isError: boolean) {
  const cls = `w-5 h-5 ${isError ? "text-error" : "text-primary"}`;
  switch (icon) {
    case "graphic_eq":
      return <AudioWaveform className={cls} aria-hidden="true" />;
    case "priority_high":
      return <AlertTriangle className={cls} aria-hidden="true" />;
    case "blur_on":
    default:
      return <ScanFace className={cls} aria-hidden="true" />;
  }
}

export const DeepfakeSafetyCenter: React.FC<DeepfakeSafetyCenterProps> = ({
  userName = "Selamawit B.",
  userInitials = "SB",
  accountLabel = "Sample Demo Account",
  homeHref,
  dashboardHref,
  evidenceLockerHref = "#/evidence-locker",
  threatAssessmentHref,
  anonymousReportingHref,
  deepfakeSafetyHref,
  privacySettingsHref,
  illustrationSrc = "https://lh3.googleusercontent.com/aida/ALJJyrA2K3LJfuHPu-k1mNQi1KMu-MO9DYkG11dOVT6BLKj1ZlF1NxzXIDPuQ7ni5YVs6-Ho5CXCH6toeyAWnsVp_0rFWuKL1e3MJ2nsU_XCxLqy0T6OHqYCBzGmOs-jvuW7uo_pyajYjI39FJP9FLcPushAYPPj-sMzHMwtpm7Ha3VQjW2nvrPAuaTmP03r53MeqkXdwTfsTcNotzJAWbnNwfHNxals4qqfI6N6HSI9zW3xwjOxqhbc8_t6Sw0Q-_iFGF3zmONv9mPY",
  illustrationAlt = "Technical illustration showing facial scan markers and deepfake tampering detection",
  navItems,
  warningSigns,
  responseSteps,
  preventionText,
  onNavigate,
}) => {
  const { t } = useTranslation();

  const resolvedSigns: WarningSign[] = warningSigns ?? [
    {
      id: "ws-1",
      icon: "blur_on",
      title: t("deepfake.signsTitle"),
      description: t("deepfake.sign1"),
      variant: "primary",
    },
    {
      id: "ws-2",
      icon: "graphic_eq",
      title: t("deepfake.tabInspect"),
      description: t("deepfake.sign2"),
      variant: "primary",
    },
    {
      id: "ws-3",
      icon: "priority_high",
      title: t("deepfake.tabTakedown"),
      description: t("deepfake.sign4"),
      variant: "error",
    },
  ];

  const resolvedSteps: ResponseStep[] = responseSteps ?? [
    { id: "resp-1", boldPrefix: "1.", text: t("deepfake.step1") },
    { id: "resp-2", boldPrefix: "2.", text: t("deepfake.step2") },
    { id: "resp-3", boldPrefix: "3.", text: t("deepfake.step3") },
    { id: "resp-4", boldPrefix: "4.", text: t("deepfake.step4") },
  ];

  const handleEvidenceClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate("/evidence-locker");
    }
  };

  return (
    <AppShell
      activeId="deepfake"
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
            <h1 className="font-headline text-headline-lg text-on-surface">
              {t("deepfake.title")}
            </h1>
            <p className="text-body-md text-on-surface-variant">
              {t("deepfake.subtitle")}
            </p>
          </div>
          <a
            href={evidenceLockerHref}
            onClick={handleEvidenceClick}
            data-component-id="button-with-icon"
            data-component-type="button"
            data-component-variant="with-icon"
            className="inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-lg py-3 rounded transition-colors duration-state-change self-start sm:self-auto"
          >
            <ShieldPlus className="w-5 h-5" aria-hidden="true" />
            <span data-design-text-token="label-lg">
              {t("deepfake.preserveBtn")}
            </span>
          </a>
        </div>

        {/* What Deepfakes Are + Illustration */}
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-sm">
            <span className="inline-flex items-center gap-1.5 self-start px-gutter-sm py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              {t("deepfake.tabEdu")}
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              {t("deepfake.whatTitle")}
            </h2>
            <p className="text-body-md text-on-surface-variant text-pretty">
              {t("deepfake.whatBody")}
            </p>
          </div>
          <div className="lg:col-span-6 bg-surface-container border border-outline rounded-md p-gutter-sm">
            <img
              src={illustrationSrc}
              alt={illustrationAlt}
              className="w-full h-auto rounded object-cover"
            />
          </div>
        </section>

        {/* Common Warning Signs */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {t("deepfake.signsTitle")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {resolvedSigns.map((sign) => {
              const isError = sign.variant === "error";
              return (
                <article
                  key={sign.id}
                  className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm h-full"
                >
                  <span
                    className={`${
                      isError ? "bg-error-container" : "bg-primary-container"
                    } p-gutter-sm rounded self-start inline-flex`}
                    aria-hidden="true"
                  >
                    {renderWarningIcon(sign.icon, isError)}
                  </span>
                  <h3 className="font-headline text-headline-sm text-on-surface">
                    {sign.title}
                  </h3>
                  <p className="text-body-md text-on-surface-variant">
                    {sign.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Response & Prevention */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">
              {t("deepfake.stepsTitle")}
            </h2>
            <ul className="flex flex-col gap-gutter-sm text-body-md text-on-surface-variant">
              {resolvedSteps.map((step) => (
                <li key={step.id} className="flex items-start gap-gutter-sm">
                  <CheckCircle2
                    className="w-5 h-5 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>{step.boldPrefix}</strong> {step.text}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md justify-between">
            <div className="flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface">
                {t("deepfake.ctaTitle")}
              </h2>
              <p className="text-body-md text-on-surface-variant">
                {preventionText ?? t("deepfake.ctaBody")}
              </p>
            </div>
            <a
              href={evidenceLockerHref}
              onClick={handleEvidenceClick}
              className="inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-lg py-3 rounded self-start transition-colors duration-state-change"
            >
              <ShieldPlus className="w-5 h-5" aria-hidden="true" />
              <span>{t("deepfake.preserveBtn")}</span>
            </a>
          </section>
        </div>
      </div>
    </AppShell>
  );
};

export default DeepfakeSafetyCenter;
