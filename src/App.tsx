import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  FileImage,
  Globe,
  LogOut,
  Map as MapIcon,
  QrCode,
  Shield,
} from 'lucide-react';
import type {
  Language,
  SafeContact,
  ThreatTriageResult,
  VaultMode,
  VaultTab,
} from './types/gasha';
import { TRANSLATIONS } from './i18n/translations';
import { analyzeThreatText } from './services/triageEngine';
import {
  ensureVaultInitialized,
  loadSafeContact,
  unlockVaultWithPin,
} from './services/vaultDb';
import { WeatherDisguise } from './components/WeatherDisguise';
import { PinModal } from './components/PinModal';
import { DecoyVaultView } from './components/DecoyVaultView';
import { EmergencyBanner } from './components/EmergencyBanner';
import { EvidenceLockerTab } from './components/EvidenceLockerTab';
import { DeepfakeSealTab } from './components/DeepfakeSealTab';
import { HotspotMapTab } from './components/HotspotMapTab';
import { SettingsPwaTab } from './components/SettingsPwaTab';

const EMPTY_TRIAGE: ThreatTriageResult = {
  tier: 'none',
  category: null,
  matchedTerms: [],
  severityScore: 0,
  analyzedAt: '',
};

const EMPTY_CONTACT: SafeContact = {
  name: '',
  phone: '',
  relationship: '',
};

export function App() {
  const [vaultMode, setVaultMode] = useState<VaultMode>('locked');
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);
  const [pinModalOpen, setPinModalOpen] = useState(false);

  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<VaultTab>('evidence');
  const [safeContact, setSafeContact] = useState<SafeContact>(EMPTY_CONTACT);

  // Real-time threat triage state
  const [liveTriage, setLiveTriage] = useState<ThreatTriageResult>(EMPTY_TRIAGE);
  const [tier1Acknowledged, setTier1Acknowledged] = useState(false);

  const lastEscTimeRef = useRef<number>(0);

  useEffect(() => {
    void ensureVaultInitialized();
  }, []);

  // Keep page title disguised while locked
  useEffect(() => {
    document.title =
      vaultMode === 'real' ? 'Gasha (ጋሻ) • Shield Vault' : 'Addis Ababa Weather';
  }, [vaultMode]);

  const handlePanicExit = useCallback(() => {
    // Wipe session key and all decrypted state from memory immediately
    setVaultKey(null);
    setVaultMode('locked');
    setPinModalOpen(false);
    setLiveTriage(EMPTY_TRIAGE);
    setTier1Acknowledged(false);
    setSafeContact(EMPTY_CONTACT);
    setActiveTab('evidence');
  }, []);

  // Panic Quick-Exit: Pressing Escape twice within 1.5s wipes keys & snaps to Weather
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && vaultMode !== 'locked') {
        const now = Date.now();
        if (now - lastEscTimeRef.current < 1500) {
          lastEscTimeRef.current = 0;
          handlePanicExit();
        } else {
          lastEscTimeRef.current = now;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vaultMode, handlePanicExit]);

  const handlePinSubmit = async (pin: string): Promise<boolean> => {
    const result = await unlockVaultWithPin(pin);
    if (!result) return false;

    setVaultKey(result.key);
    setVaultMode(result.mode);
    setPinModalOpen(false);

    if (result.mode === 'real') {
      const contact = await loadSafeContact(result.key);
      setSafeContact(contact);
    }
    return true;
  };

  const handleThreatTextUpdate = useCallback((combinedText: string) => {
    const res = analyzeThreatText(combinedText);
    setLiveTriage(res);
    if (res.tier !== 'tier1') {
      setTier1Acknowledged(false);
    }
  }, []);

  const tier1Paused = liveTriage.tier === 'tier1' && !tier1Acknowledged;
  const t = TRANSLATIONS[lang];

  if (vaultMode === 'locked' || !vaultKey) {
    return (
      <>
        <WeatherDisguise onTriggerPinModal={() => setPinModalOpen(true)} />
        <PinModal
          isOpen={pinModalOpen}
          lang={lang}
          onClose={() => setPinModalOpen(false)}
          onSubmitPin={handlePinSubmit}
        />
      </>
    );
  }

  if (vaultMode === 'decoy') {
    return (
      <DecoyVaultView
        vaultKey={vaultKey}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'am' : 'en'))}
        onPanicExit={handlePanicExit}
      />
    );
  }

  const navItems: { id: VaultTab; label: string; icon: React.ReactNode }[] = [
    { id: 'evidence', label: t.tabs.evidence, icon: <FileImage className="h-4 w-4" /> },
    { id: 'deepfake', label: t.tabs.deepfake, icon: <QrCode className="h-4 w-4" /> },
    { id: 'hotspots', label: t.tabs.hotspots, icon: <MapIcon className="h-4 w-4" /> },
    { id: 'settings', label: t.tabs.settings, icon: <Globe className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Persistent Top Vault Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                {t.appName}
              </h1>
              <p className="text-[11px] font-medium text-emerald-400">
                {t.vaultSecuredBadge}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Prominent Bilingual Switcher in Header */}
            <div className="flex overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 text-xs font-bold transition ${
                  lang === 'en'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('am')}
                className={`px-3 py-1.5 text-xs font-bold transition ${
                  lang === 'am'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                አማርኛ
              </button>
            </div>

            {/* Persistent Red Quick Exit Button */}
            <button
              type="button"
              onClick={handlePanicExit}
              title={t.quickExitHint}
              className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-lg shadow-rose-950/50 transition hover:bg-rose-500 active:scale-95"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.quickExit}</span>
              <span className="hidden rounded bg-rose-800/80 px-1.5 py-0.5 text-[10px] font-medium sm:inline">
                {t.quickExitHint}
              </span>
            </button>
          </div>
        </div>

        {/* 4 Vault Tabs */}
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2.5 sm:px-6">
          {navItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Real-Time Triage Status Pill */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3.5 py-2 text-xs text-slate-300">
          <span className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            {t.triage.activeMonitor}
          </span>
          <span className="text-[11px] text-slate-400">
            991 Police • 7711 GBV Helpline
          </span>
        </div>

        {/* Always-Active Tier 1 Emergency Danger Banner */}
        <EmergencyBanner
          triage={liveTriage}
          lang={lang}
          safeContact={safeContact}
          onAcknowledgeSafe={() => setTier1Acknowledged(true)}
        />

        {activeTab === 'evidence' && (
          <EvidenceLockerTab
            vaultKey={vaultKey}
            lang={lang}
            tier1Paused={tier1Paused}
            liveTriage={liveTriage}
            onThreatTextUpdate={handleThreatTextUpdate}
          />
        )}

        {activeTab === 'deepfake' && (
          <DeepfakeSealTab
            vaultKey={vaultKey}
            lang={lang}
            onThreatTextUpdate={handleThreatTextUpdate}
          />
        )}

        {activeTab === 'hotspots' && (
          <HotspotMapTab
            lang={lang}
            tier1Paused={tier1Paused}
            liveTriage={liveTriage}
            onThreatTextUpdate={handleThreatTextUpdate}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPwaTab
            vaultKey={vaultKey}
            lang={lang}
            onChangeLang={setLang}
            safeContact={safeContact}
            onSafeContactUpdated={setSafeContact}
            onPanicExit={handlePanicExit}
          />
        )}
      </main>
    </div>
  );
}

export default App;
