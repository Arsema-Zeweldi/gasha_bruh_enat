import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Globe,
  HardDriveDownload,
  Lock,
  ShieldCheck,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { Language, SafeContact } from '../types/gasha';
import { TRANSLATIONS } from '../i18n/translations';
import { saveSafeContact } from '../services/vaultDb';

interface SettingsPwaTabProps {
  vaultKey: CryptoKey;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  safeContact: SafeContact;
  onSafeContactUpdated: (contact: SafeContact) => void;
  onPanicExit: () => void;
}

export const SettingsPwaTab: React.FC<SettingsPwaTabProps> = ({
  vaultKey,
  lang,
  onChangeLang,
  safeContact,
  onSafeContactUpdated,
  onPanicExit,
}) => {
  const [name, setName] = useState(safeContact.name);
  const [phone, setPhone] = useState(safeContact.phone);
  const [relationship, setRelationship] = useState(safeContact.relationship);
  const [savedNotice, setSavedNotice] = useState(false);

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [swRegistered, setSwRegistered] = useState(false);

  const t = TRANSLATIONS[lang].settingsTab;

  useEffect(() => {
    setName(safeContact.name);
    setPhone(safeContact.phone);
    setRelationship(safeContact.relationship);
  }, [safeContact]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.getRegistration().then((reg) => {
        setSwRegistered(Boolean(reg));
      });
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: SafeContact = {
      name: name.trim(),
      phone: phone.trim(),
      relationship: relationship.trim(),
    };
    await saveSafeContact(vaultKey, updated);
    onSafeContactUpdated(updated);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">{t.title}</h2>
        <p className="mt-1 text-sm text-slate-400">{t.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Bilingual Switcher Card */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <div className="flex items-center gap-2.5 text-cyan-400">
            <Globe className="h-5 w-5" />
            <h3 className="text-base font-bold text-white">{t.langCardTitle}</h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {t.langCardDesc}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`rounded-xl border py-3 text-sm font-bold transition ${
                lang === 'en'
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800'
              }`}
            >
              English (EN)
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('am')}
              className={`rounded-xl border py-3 text-sm font-bold transition ${
                lang === 'am'
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800'
              }`}
            >
              አማርኛ (Amharic)
            </button>
          </div>
        </section>

        {/* Offline PWA Status Card */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <div className="flex items-center gap-2.5 text-emerald-400">
            <HardDriveDownload className="h-5 w-5" />
            <h3 className="text-base font-bold text-white">{t.pwaTitle}</h3>
          </div>

          <div className="mt-4 space-y-2.5">
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                isOnline
                  ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200'
                  : 'border-amber-500/30 bg-amber-950/30 text-amber-200'
              }`}
            >
              {isOnline ? (
                <Wifi className="h-4 w-4 shrink-0" />
              ) : (
                <WifiOff className="h-4 w-4 shrink-0" />
              )}
              {isOnline ? t.pwaOnline : t.pwaOffline}
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs text-slate-200">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  swRegistered ? 'text-emerald-400' : 'text-cyan-400'
                }`}
              />
              {swRegistered ? t.swActive : t.swPending}
            </div>
          </div>
        </section>

        {/* Encrypted Safe Contact */}
        <form
          onSubmit={(e) => void handleSaveContact(e)}
          className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-5"
        >
          <div className="flex items-center gap-2.5 text-cyan-400">
            <UserCheck className="h-5 w-5" />
            <h3 className="text-base font-bold text-white">{t.safeContactTitle}</h3>
          </div>
          <p className="text-xs text-slate-400">{t.safeContactDesc}</p>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.contactName}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.contactPhone}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          <input
            type="text"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            placeholder={t.contactRelation}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
            >
              <Lock className="h-3.5 w-3.5" />
              {t.saveContactBtn}
            </button>
            {savedNotice && (
              <span className="text-xs font-medium text-emerald-400">
                {t.contactSaved}
              </span>
            )}
          </div>
        </form>

        {/* Zero-Knowledge Architecture & Panic Wipe */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <div>
            <div className="flex items-center gap-2.5 text-cyan-400">
              <Cpu className="h-5 w-5" />
              <h3 className="text-base font-bold text-white">{t.cryptoTitle}</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {t.cryptoDesc}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-slate-300">
              <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono">
                PBKDF2-SHA256
              </span>
              <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono">
                AES-256-GCM
              </span>
              <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono">
                IndexedDB Local-Only
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onPanicExit}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/50 bg-rose-950/60 py-3 text-xs font-bold text-rose-200 transition hover:bg-rose-900/70"
          >
            <ShieldCheck className="h-4 w-4" />
            {t.wipeMemoryBtn}
          </button>
        </section>
      </div>
    </div>
  );
};
