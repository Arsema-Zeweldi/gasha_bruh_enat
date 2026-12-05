import React, { useState } from "react";
import { Eye, EyeOff, KeyRound, Lock, Shield, User } from "lucide-react";
import { useTranslation } from "../i18n";
import { LanguageDropdown } from "./LanguageDropdown";

interface LoginPageProps {
  onNavigate?: (route: string) => void;
  onSubmitLogin?: (data: { identifier: string; password: string }) => void;
  onForgotPassword?: () => void;
  onTriggerPinModal?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigate,
  onSubmitLogin,
  onForgotPassword,
  onTriggerPinModal,
}) => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);
  const { t } = useTranslation();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (onSubmitLogin) {
      onSubmitLogin({ identifier, password });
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
              href="#/register"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate("/register");
                }
              }}
              className="font-label text-label-lg text-primary hover:text-primary-dark transition-colors duration-state-change"
            >
              {t("landing.ctaPrimary")}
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
              {t("auth.submitLogin")}
            </h1>
            <p
              className="text-body-md text-on-surface-variant"
              data-design-text-token="body-md"
            >
              {t("app.subtitle")}
            </p>
          </div>

          <form className="flex flex-col gap-gutter-md" onSubmit={handleSubmit}>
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
                <User
                  className="w-4 h-4 absolute left-3 text-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t("auth.contactPlaceholder")}
                  className="w-full rounded border border-outline bg-surface pl-10 pr-gutter-md py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
              </div>
            </label>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="font-label text-label-lg text-on-surface"
                  data-design-text-token="label-lg"
                >
                  {t("auth.passwordLabel")}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (onForgotPassword) {
                      onForgotPassword();
                    } else {
                      setForgotNotice((prev) => !prev);
                    }
                  }}
                  className="font-label text-label-sm text-primary hover:text-primary-dark transition-colors duration-state-change"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative flex items-center">
                <Lock
                  className="w-4 h-4 absolute left-3 text-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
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
              {forgotNotice && (
                <p className="text-label-sm text-primary bg-primary-container/60 border border-primary/20 rounded px-3 py-2">
                  {t("auth.statusNote")}
                </p>
              )}
            </div>

            <button
              type="submit"
              data-component-id="button-primary"
              data-component-type="button"
              data-component-variant="primary"
              className="w-full inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-dark text-on-primary font-label text-label-lg px-gutter-lg py-3 rounded transition-colors duration-state-change cursor-pointer"
            >
              <span data-design-text-token="label-lg">{t("auth.login")}</span>
            </button>
          </form>

          <div className="pt-gutter-md border-t border-outline text-center">
            <p className="text-body-md text-on-surface-variant">
              <a
                href="#/register"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate("/register");
                  }
                }}
                className="font-label text-label-lg text-primary hover:text-primary-dark"
              >
                {t("auth.signup")}
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
