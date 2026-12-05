import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  IdCard,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { useTranslation } from "../i18n";
import { LanguageDropdown } from "./LanguageDropdown";

interface RegisterPageProps {
  onNavigate?: (route: string) => void;
  onSubmitRegistration?: (data: {
    fullName: string;
    contact: string;
    password: string;
  }) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onNavigate,
  onSubmitRegistration,
}) => {
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { t } = useTranslation();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (onSubmitRegistration) {
      onSubmitRegistration({ fullName, contact, password });
    } else if (onNavigate) {
      onNavigate("/dashboard");
    }
  };

  return (
    <div className="bg-surface-container text-on-surface font-body min-h-screen flex flex-col">
      <header className="bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-2">
          <a
            href="#/"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate("/");
              }
            }}
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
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
            <a
              href="#/login"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate("/login");
                }
              }}
              className="font-label text-label-lg text-primary hover:text-primary-dark transition-colors duration-state-change"
            >
              {t("auth.login")}
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-md py-gutter-xl">
        <div className="w-full max-w-md bg-surface border border-outline rounded-lg p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              className="font-headline text-headline-md text-on-surface"
              data-design-text-token="headline-md"
            >
              {t("auth.title")}
            </h1>
            <p
              className="text-body-md text-on-surface-variant"
              data-design-text-token="body-md"
            >
              {t("app.subtitle")}
            </p>
          </div>

          {/* Fayda Option */}
          <div className="flex flex-col gap-gutter-sm">
            <a
              href="#/fayda-verification"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate("/fayda-verification");
                }
              }}
              data-component-id="button-fayda"
              data-component-type="button"
              data-component-variant="fayda"
              className="w-full inline-flex items-center justify-center gap-gutter-sm bg-primary-container hover:bg-primary/20 text-on-primary-container border border-primary/30 font-label text-label-lg px-gutter-md py-3 rounded transition-colors duration-state-change"
            >
              <IdCard className="w-5 h-5" aria-hidden="true" />
              <span data-design-text-token="label-lg">
                {t("auth.faydaBtn")}
              </span>
            </a>

            <div className="flex items-center gap-gutter-md">
              <div className="flex-1 h-px bg-outline" />
              <span className="text-label-sm text-on-surface-variant">
                {t("auth.withoutFayda")}
              </span>
              <div className="flex-1 h-px bg-outline" />
            </div>
          </div>

          <form className="flex flex-col gap-gutter-md" onSubmit={handleSubmit}>
            <label
              data-component-id="input-field-text"
              data-component-type="input-field"
              data-component-variant="text"
              className="flex flex-col gap-gutter-xs"
            >
              <span
                className="font-label text-label-lg text-on-surface"
                data-design-text-token="label-lg"
              >
                {t("auth.displayName")}
              </span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t("auth.displayNamePlaceholder")}
                className="w-full rounded border border-outline bg-surface px-gutter-md py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
              />
            </label>

            <label
              data-component-id="input-field-icon"
              data-component-type="input-field"
              data-component-variant="with-icon"
              className="flex flex-col gap-gutter-xs"
            >
              <span
                className="font-label text-label-lg text-on-surface"
                data-design-text-token="label-lg"
              >
                {t("auth.contactLabel")}
              </span>
              <div className="relative flex items-center">
                <Mail
                  className="w-4 h-4 absolute left-3 text-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={t("auth.contactPlaceholder")}
                  className="w-full rounded border border-outline bg-surface pl-10 pr-gutter-md py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span
                className="font-label text-label-lg text-on-surface"
                data-design-text-token="label-lg"
              >
                {t("auth.passwordLabel")}
              </span>
              <div className="relative flex items-center">
                <Lock
                  className="w-4 h-4 absolute left-3 text-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("auth.passwordPlaceholder")}
                  className="w-full rounded border border-outline bg-surface pl-10 pr-10 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 text-on-surface-variant hover:text-on-surface"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </label>

            <button
              type="submit"
              data-component-id="button-primary"
              data-component-type="button"
              data-component-variant="primary"
              className="w-full inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-lg py-3 rounded transition-colors duration-state-change cursor-pointer"
            >
              <span data-design-text-token="label-lg">
                {t("auth.submitSignup")}
              </span>
            </button>
          </form>

          {/* Privacy Explanation */}
          <div
            role="note"
            className="flex items-start gap-gutter-sm bg-surface-container border border-outline rounded-md p-gutter-md"
          >
            <ShieldCheck
              className="w-5 h-5 text-primary shrink-0"
              aria-hidden="true"
            />
            <p
              className="text-label-sm text-on-surface-variant"
              data-design-text-token="label-sm"
            >
              {t("auth.isolationNote")}
            </p>
          </div>

          <p className="text-center text-body-md text-on-surface-variant">
            <a
              href="#/login"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate("/login");
                }
              }}
              className="font-label text-label-lg text-primary hover:text-primary-dark"
            >
              {t("auth.login")}
            </a>
          </p>
        </div>
      </main>
    </div>
  );
};

export default RegisterPage;
