import React, { useState } from "react";
import {
  EyeOff,
  Fingerprint,
  FolderLock,
  HeartHandshake,
  IdCard,
  KeyRound,
  Lock,
  LockKeyhole,
  Megaphone,
  Menu,
  ScanFace,
  Shield,
  ShieldCheck,
  UserX,
  X,
} from "lucide-react";
import { useTranslation } from "../i18n";
import { LanguageDropdown } from "./LanguageDropdown";

interface WeatherDisguiseProps {
  onTriggerPinModal?: () => void;
  onNavigate?: (route: string) => void;
}

export const WeatherDisguise: React.FC<WeatherDisguiseProps> = ({
  onTriggerPinModal,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useTranslation();

  const navigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: string,
  ) => {
    setMobileMenuOpen(false);
    if (onNavigate) {
      e.preventDefault();
      onNavigate(route);
    }
  };

  return (
    <div>
      <header className="sticky top-0 z-30 bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <a
            href="#/"
            onClick={(e) => navigate(e, "/")}
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary">
              <Shield className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="flex items-baseline gap-gutter-xs">
              <span
                className="font-headline text-headline-sm text-on-surface"
                data-design-text-token="headline-sm"
              >
                GASHA
              </span>
              <span
                className="font-ethiopic text-ethiopic-sm text-primary"
                data-design-text-token="ethiopic-sm"
              >
                ጋሻ
              </span>
            </div>
          </a>

          <nav
            className="hidden md:flex items-center gap-gutter-lg"
            aria-label="Primary navigation"
          >
            <a
              href="#features"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
            >
              {t("landing.navPillars")}
            </a>
            <a
              href="#privacy"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
            >
              {t("landing.navPrivacy")}
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
            >
              {t("landing.navHow")}
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-gutter-sm">
            <LanguageDropdown />
            {onTriggerPinModal && (
              <button
                type="button"
                onClick={onTriggerPinModal}
                className="inline-flex items-center justify-center gap-1.5 bg-surface hover:bg-surface-container text-on-surface-variant hover:text-on-surface border border-outline font-label text-label-sm px-gutter-sm py-2 rounded transition-colors duration-state-change"
                title="Quick Vault PIN Unlock"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>Vault PIN</span>
              </button>
            )}
            <a
              href="#/login"
              onClick={(e) => navigate(e, "/login")}
              className="inline-flex items-center justify-center bg-surface hover:bg-surface-container text-on-surface border border-outline font-label text-label-lg px-gutter-md py-2 rounded transition-colors duration-state-change"
            >
              <span data-design-text-token="label-lg">{t("auth.login")}</span>
            </a>
            <a
              href="#/register"
              onClick={(e) => navigate(e, "/register")}
              data-component-id="button-nav-cta"
              data-component-type="button"
              data-component-variant="primary"
              className="inline-flex items-center justify-center bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-md py-2 rounded transition-colors duration-state-change"
            >
              <span data-design-text-token="label-lg">
                {t("landing.ctaPrimary")}
              </span>
            </a>
          </div>

          <div className="md:hidden flex items-center gap-2">
            <LanguageDropdown />
            <button
              type="button"
              id="mobile-menu-btn"
              aria-label={
                mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-10 h-10 rounded border border-outline text-on-surface hover:bg-surface-container"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            id="mobile-menu"
            className="md:hidden border-t border-outline bg-surface px-gutter-md py-gutter-md"
          >
            <div className="flex flex-col gap-gutter-sm">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg text-on-surface py-2"
              >
                {t("landing.navPillars")}
              </a>
              <a
                href="#privacy"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg text-on-surface py-2"
              >
                {t("landing.navPrivacy")}
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg text-on-surface py-2"
              >
                {t("landing.navHow")}
              </a>
              <div className="pt-gutter-sm border-t border-outline flex flex-col gap-gutter-sm">
                <a
                  href="#/login"
                  onClick={(e) => navigate(e, "/login")}
                  className="inline-flex items-center justify-center bg-surface border border-outline text-on-surface font-label text-label-lg px-gutter-md py-2.5 rounded"
                >
                  {t("auth.login")}
                </a>
                <a
                  href="#/register"
                  onClick={(e) => navigate(e, "/register")}
                  className="inline-flex items-center justify-center bg-primary text-on-primary font-label text-label-lg px-gutter-md py-2.5 rounded"
                >
                  {t("landing.ctaPrimary")}
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <section className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-sm self-start px-gutter-md py-1.5 rounded-full bg-primary-container text-on-primary-container">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span
                  className="font-label text-label-sm"
                  data-design-text-token="label-sm"
                >
                  {t("app.tagline")}
                </span>
              </div>

              <h1
                data-component-id="typography-display"
                data-component-type="typography"
                data-component-variant="display"
                data-design-text-token="display-lg"
                className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
              >
                {t("landing.title")}
              </h1>

              <p
                className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose"
                data-design-text-token="body-lg"
              >
                {t("landing.problem")}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md pt-gutter-xs">
                <a
                  href="#/register"
                  onClick={(e) => navigate(e, "/register")}
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  className="inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-lg py-3 rounded transition-colors duration-state-change"
                >
                  <LockKeyhole
                    className="w-5 h-5 shrink-0"
                    aria-hidden="true"
                  />
                  <span data-design-text-token="label-lg">
                    {t("landing.ctaPrimary")}
                  </span>
                </a>
                <a
                  href="#how-it-works"
                  data-component-id="button-secondary"
                  data-component-type="button"
                  data-component-variant="secondary"
                  className="inline-flex items-center justify-center gap-gutter-sm bg-surface hover:bg-surface-container text-on-surface border border-outline font-label text-label-lg px-gutter-lg py-3 rounded transition-colors duration-state-change"
                >
                  <span data-design-text-token="label-lg">
                    {t("landing.ctaSecondary")}
                  </span>
                </a>
              </div>

              <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-lg text-label-sm text-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <Fingerprint
                    className="w-4 h-4 text-primary shrink-0"
                    aria-hidden="true"
                  />
                  SHA-256 Evidence Sealing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <EyeOff
                    className="w-4 h-4 text-primary shrink-0"
                    aria-hidden="true"
                  />
                  Anonymous Reporting
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IdCard
                    className="w-4 h-4 text-primary shrink-0"
                    aria-hidden="true"
                  />
                  Optional Fayda ID
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-surface-container border border-outline rounded-lg p-gutter-md md:p-gutter-lg">
                <img
                  src="https://lh3.googleusercontent.com/aida/ALJJyrAWJPXee1hyThcLnCbZ9bZvZMn056lYmJQlgX50n-ZGE9OIhJHES8BJrE4sHBq55vBNl_qIOQv6I21uTJkCuSU4QUUXbFUHS0_Ec5XmWOjE-fiGoJtMqGpQdghvcHLe0cyHkq0Q91z3GsTh6O3EAGr9R_OAFNNDgYEB862tvw2dZNkf0Z-49Y6GwoZud8DFSPS80m7thEsR1N2qBY71GizE6GLFcFWxHmCnZjrNT3PCpADTEMr9TxqwkY9RImQ"
                  alt="GASHA digital protection shield and cryptographic lock illustration"
                  className="w-full h-auto rounded-md object-cover"
                  data-stitch-original-src="872152fee5335253===../../images/hero_shield_ethiopia.jpg"
                />
              </div>
            </div>
          </div>
        </section>

        <section
          id="features"
          className="bg-surface-container py-gutter-xl md:py-section border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
            <div className="max-w-2xl mb-gutter-xl flex flex-col gap-gutter-sm">
              <h2
                className="font-headline text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                {t("landing.pillarsTitle")}
              </h2>
              <p
                className="font-body text-body-lg text-on-surface-variant text-pretty"
                data-design-text-token="body-lg"
              >
                {t("landing.pillarsSubtitle")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
              <article
                data-component-id="card-elevated"
                data-component-type="card"
                data-component-variant="elevated"
                className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full"
              >
                <header className="flex items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <h3
                      className="font-headline text-headline-sm text-on-surface"
                      data-design-text-token="headline-sm"
                    >
                      {t("nav.evidence")}
                    </h3>
                    <p
                      className="text-label-sm text-primary font-label"
                      data-design-text-token="label-sm"
                    >
                      {t("landing.pillar.protect.title")}
                    </p>
                  </div>
                  <span
                    className="inline-flex items-center justify-center text-primary bg-primary-container p-gutter-sm rounded"
                    aria-hidden="true"
                  >
                    <FolderLock className="w-6 h-6" />
                  </span>
                </header>
                <p
                  className="text-body-md text-on-surface-variant text-pretty"
                  data-design-text-token="body-md"
                >
                  {t("landing.pillar.protect.detail")}
                </p>
              </article>

              <article
                data-component-id="card-elevated"
                data-component-type="card"
                data-component-variant="elevated"
                className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full"
              >
                <header className="flex items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <h3
                      className="font-headline text-headline-sm text-on-surface"
                      data-design-text-token="headline-sm"
                    >
                      {t("nav.threat")}
                    </h3>
                    <p
                      className="text-label-sm text-primary font-label"
                      data-design-text-token="label-sm"
                    >
                      {t("landing.pillar.prevent.title")}
                    </p>
                  </div>
                  <span
                    className="inline-flex items-center justify-center text-primary bg-primary-container p-gutter-sm rounded"
                    aria-hidden="true"
                  >
                    <HeartHandshake className="w-6 h-6" />
                  </span>
                </header>
                <p
                  className="text-body-md text-on-surface-variant text-pretty"
                  data-design-text-token="body-md"
                >
                  {t("landing.pillar.prevent.detail")}
                </p>
              </article>

              <article
                data-component-id="card-elevated"
                data-component-type="card"
                data-component-variant="elevated"
                className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full"
              >
                <header className="flex items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <h3
                      className="font-headline text-headline-sm text-on-surface"
                      data-design-text-token="headline-sm"
                    >
                      {t("nav.report")}
                    </h3>
                    <p
                      className="text-label-sm text-primary font-label"
                      data-design-text-token="label-sm"
                    >
                      {t("landing.pillar.respond.title")}
                    </p>
                  </div>
                  <span
                    className="inline-flex items-center justify-center text-primary bg-primary-container p-gutter-sm rounded"
                    aria-hidden="true"
                  >
                    <Megaphone className="w-6 h-6" />
                  </span>
                </header>
                <p
                  className="text-body-md text-on-surface-variant text-pretty"
                  data-design-text-token="body-md"
                >
                  {t("landing.pillar.respond.detail")}
                </p>
              </article>

              <article
                data-component-id="card-elevated"
                data-component-type="card"
                data-component-variant="elevated"
                className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full"
              >
                <header className="flex items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <h3
                      className="font-headline text-headline-sm text-on-surface"
                      data-design-text-token="headline-sm"
                    >
                      {t("nav.deepfake")}
                    </h3>
                    <p
                      className="text-label-sm text-primary font-label"
                      data-design-text-token="label-sm"
                    >
                      {t("landing.pillar.learn.title")}
                    </p>
                  </div>
                  <span
                    className="inline-flex items-center justify-center text-primary bg-primary-container p-gutter-sm rounded"
                    aria-hidden="true"
                  >
                    <ScanFace className="w-6 h-6" />
                  </span>
                </header>
                <p
                  className="text-body-md text-on-surface-variant text-pretty"
                  data-design-text-token="body-md"
                >
                  {t("landing.pillar.learn.detail")}
                </p>
              </article>
            </div>
          </div>
        </section>

        <section
          id="privacy"
          className="bg-surface py-gutter-xl md:py-section border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-md">
              <span className="inline-flex items-center gap-1.5 self-start px-gutter-sm py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {t("landing.privacyBadge")}
              </span>
              <h2
                className="font-headline text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                {t("landing.privacyTitle")}
              </h2>
              <p
                className="text-body-lg text-on-surface-variant text-pretty"
                data-design-text-token="body-lg"
              >
                {t("landing.privacyBody")}
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
                <KeyRound
                  className="w-6 h-6 text-primary shrink-0"
                  aria-hidden="true"
                />
                <h3 className="font-headline text-headline-sm text-on-surface">
                  {t("landing.archPoint1Title")}
                </h3>
                <p className="text-body-md text-on-surface-variant">
                  {t("landing.archPoint1Body")}
                </p>
              </div>
              <div className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
                <UserX
                  className="w-6 h-6 text-primary shrink-0"
                  aria-hidden="true"
                />
                <h3 className="font-headline text-headline-sm text-on-surface">
                  {t("landing.archPoint2Title")}
                </h3>
                <p className="text-body-md text-on-surface-variant">
                  {t("landing.archPoint2Body")}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="bg-surface-container py-gutter-xl md:py-section"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
            <div className="max-w-2xl mb-gutter-xl flex flex-col gap-gutter-sm">
              <h2
                className="font-headline text-headline-lg text-on-surface text-balance"
                data-design-text-token="headline-lg"
              >
                {t("landing.howTitle")}
              </h2>
              <p
                className="text-body-lg text-on-surface-variant text-pretty"
                data-design-text-token="body-lg"
              >
                {t("landing.howSubtitle")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <div className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-container text-on-primary-container font-headline text-headline-sm">
                  1
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">
                  {t("landing.how.3.title")}
                </h3>
                <p className="text-body-md text-on-surface-variant">
                  {t("landing.how.3.detail")}
                </p>
              </div>
              <div className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-container text-on-primary-container font-headline text-headline-sm">
                  2
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">
                  {t("landing.how.2.title")}
                </h3>
                <p className="text-body-md text-on-surface-variant">
                  {t("landing.how.2.detail")}
                </p>
              </div>
              <div className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-container text-on-primary-container font-headline text-headline-sm">
                  3
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">
                  {t("landing.how.4.title")}
                </h3>
                <p className="text-body-md text-on-surface-variant">
                  {t("landing.how.4.detail")}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-surface border-t border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-headline text-headline-sm text-on-surface">
                {t("app.brand")}
              </span>
              <span className="font-ethiopic text-ethiopic-sm text-primary">
                ጋሻ
              </span>
            </div>
            <p className="text-body-md text-on-surface-variant">
              {t("landing.badge")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-lg text-body-md text-on-surface-variant">
            <a
              href="#/register"
              onClick={(e) => navigate(e, "/register")}
              className="hover:text-on-surface"
            >
              {t("landing.ctaPrimary")}
            </a>
            <a
              href="#/login"
              onClick={(e) => navigate(e, "/login")}
              className="hover:text-on-surface"
            >
              {t("auth.login")}
            </a>
            <a href="#privacy" className="hover:text-on-surface">
              {t("landing.navPrivacy")}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
