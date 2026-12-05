import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Language } from '../types';
import { am } from './am';
import { en, type TranslationKey } from './en';
import { om } from './om';

export type { TranslationKey };

const DICTIONARIES: Record<Language, Record<TranslationKey, string>> = {
  en,
  am,
  om,
};

export const LANGUAGE_OPTIONS: Array<{
  code: Language;
  label: string;
  nativeLabel: string;
}> = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'am', label: 'Amharic', nativeLabel: 'አማርኛ' },
  { code: 'om', label: 'Afaan Oromo', nativeLabel: 'Afaan Oromoo' },
];

export function needsTranslationReview(language: Language): boolean {
  return language === 'am' || language === 'om';
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{
  initialLanguage?: Language;
  onLanguageChange?: (lang: Language) => void;
  children: React.ReactNode;
}> = ({ initialLanguage = 'en', onLanguageChange, children }) => {
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  useEffect(() => {
    setLanguageState(initialLanguage);
  }, [initialLanguage]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    onLanguageChange?.(lang);
  };

  const t = (key: TranslationKey): string => {
    const dict = DICTIONARIES[language] ?? en;
    return dict[key] ?? en[key] ?? key;
  };

  return React.createElement(
    LanguageContext.Provider,
    { value: { language, setLanguage, t } },
    children
  );
};

export function useTranslation(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useTranslation must be used inside LanguageProvider');
  }
  return ctx;
}
