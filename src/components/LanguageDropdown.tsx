import React from "react";
import { Globe } from "lucide-react";
import { LANGUAGE_OPTIONS, useTranslation } from "../i18n";
import type { Language } from "../types";

export interface LanguageDropdownProps {
  value?: Language;
  onChange?: (lang: Language) => void;
  className?: string;
}

export const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  value,
  onChange,
  className = "",
}) => {
  const { language, setLanguage } = useTranslation();
  const currentLang = value ?? language;

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value as Language;
    setLanguage(next);
    onChange?.(next);
  };

  return (
    <label
      className={`inline-flex items-center gap-1.5 rounded border border-outline bg-surface px-2.5 py-1.5 text-on-surface hover:border-primary focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-container transition-colors duration-state-change ${className}`}
    >
      <Globe className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
      <span className="sr-only">Language</span>
      <select
        aria-label="Select language"
        value={currentLang}
        onChange={handleChange}
        className="bg-transparent font-label text-label-sm sm:text-label-lg text-on-surface focus:outline-none cursor-pointer pr-1"
      >
        {LANGUAGE_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.nativeLabel}
          </option>
        ))}
      </select>
    </label>
  );
};

export default LanguageDropdown;
