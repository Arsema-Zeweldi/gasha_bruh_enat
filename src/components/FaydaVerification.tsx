import React from "react";
import { IdCard, Lock, Shield, ShieldCheck } from "lucide-react";
import { useTranslation } from "../i18n";
import { LanguageDropdown } from "./LanguageDropdown";

export interface FaydaProps {
  homeHref?: string;
  dashboardHref?: string;
  illustrationSrc?: string;
  illustrationAlt?: string;
  onNavigate?: (route: string) => void;
  onContinueToFayda?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  onContinueWithoutVerification?: (
    e: React.MouseEvent<HTMLAnchorElement>,
  ) => void;
}

export const Fayda: React.FC<FaydaProps> = ({
  homeHref = "#/",
  dashboardHref = "#/dashboard",
  illustrationSrc = "https://lh3.googleusercontent.com/aida/ALJJyrBXcl1l-xI0CXE_8C9kFLZtRL8t2ZFASsb360ac_ZggsdDfmAYduign7fbJUwEh4NxVjnlpr7_nhcwfUiazbCIKjdkzkgKV9ut78ayrG29_yH8_pEgj0Pj8PeNjMejedKhj5Kd7OXVmYQDuhqxL5q0XgM8EItGneZc9Lli-iUTjk_zSBVBWGGsD9ingpXPskIokdzBaRnJkVuQBiYhPMvonovRdkY3bRh_zMaZzackq5iu4C2o2yh2NCO2REGmpRJ4MkXTqxs9a",
  illustrationAlt = "Fayda digital identity verification connecting securely to GASHA protection shield",
  onNavigate,
  onContinueToFayda,
  onContinueWithoutVerification,
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-surface-container text-on-surface font-body min-h-screen flex flex-col">
      <header className="bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-2">
          <a
            href={homeHref}
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate("/");
              }
            }}
            className="flex items-center gap-gutter-sm"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary">
              <Shield className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-headline-sm text-on-surface">
              {t("app.brand")}
            </span>
            <span className="font-ethiopic text-ethiopic-sm text-primary">
              ጋሻ
            </span>
          </a>
          <div className="flex items-center gap-gutter-sm">
            <LanguageDropdown />
            <span className="hidden sm:inline-flex items-center gap-1.5 px-gutter-sm py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              {t("auth.statusPending")}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-md py-gutter-xl">
        <div className="w-full max-w-4xl bg-surface border border-outline rounded-lg p-gutter-lg md:p-gutter-xl shadow-sm grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-center">
          <div className="md:col-span-5 bg-surface-container border border-outline rounded-md p-gutter-md">
            <img
              src={illustrationSrc}
              alt={illustrationAlt}
              className="w-full h-auto rounded object-cover"
            />
          </div>

          <div className="md:col-span-7 flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-primary uppercase tracking-wider">
                {t("auth.statusIdentity")}
              </span>
              <h1
                className="font-headline text-headline-md text-on-surface"
                data-design-text-token="headline-md"
              >
                {t("auth.faydaDemoTitle")}
              </h1>
              <p
                className="text-body-md text-on-surface-variant"
                data-design-text-token="body-md"
              >
                {t("auth.faydaDemoWarn")}
              </p>
            </div>

            {/* Separation Guarantee Alert */}
            <div
              role="note"
              data-component-id="alert-info"
              data-component-type="alert"
              data-component-variant="info"
              className="flex items-start gap-gutter-sm bg-primary-container border border-primary/20 text-on-primary-container rounded-md p-gutter-md"
            >
              <ShieldCheck
                className="w-5 h-5 text-primary shrink-0"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-gutter-xs">
                <p className="text-body-md" data-design-text-token="body-md">
                  {t("auth.isolationNote")}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-gutter-sm pt-gutter-xs">
              <a
                href={dashboardHref}
                onClick={(e) => {
                  if (onContinueToFayda) {
                    onContinueToFayda(e);
                  } else if (onNavigate) {
                    e.preventDefault();
                    onNavigate("/dashboard");
                  }
                }}
                data-component-id="button-primary"
                data-component-type="button"
                data-component-variant="primary"
                className="inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-lg py-3 rounded transition-colors duration-state-change"
              >
                <IdCard className="w-5 h-5" aria-hidden="true" />
                <span data-design-text-token="label-lg">
                  {t("auth.faydaBtn")}
                </span>
              </a>
              <a
                href={dashboardHref}
                onClick={(e) => {
                  if (onContinueWithoutVerification) {
                    onContinueWithoutVerification(e);
                  } else if (onNavigate) {
                    e.preventDefault();
                    onNavigate("/dashboard");
                  }
                }}
                data-component-id="button-secondary"
                data-component-type="button"
                data-component-variant="secondary"
                className="inline-flex items-center justify-center bg-surface hover:bg-surface-container text-on-surface border border-outline font-label text-label-lg px-gutter-lg py-3 rounded transition-colors duration-state-change"
              >
                <span data-design-text-token="label-lg">
                  {t("auth.faydaDemoContinue")}
                </span>
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Fayda;
