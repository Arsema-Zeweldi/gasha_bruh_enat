import React, { useState } from 'react';
import { AlertOctagon, CheckCircle2, PhoneCall, Share2, ShieldAlert } from 'lucide-react';
import type { Language, SafeContact, ThreatTriageResult } from '../types/gasha';
import { TRANSLATIONS } from '../i18n/translations';

interface EmergencyBannerProps {
  triage: ThreatTriageResult;
  lang: Language;
  safeContact: SafeContact;
  onAcknowledgeSafe: () => void;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({
  triage,
  lang,
  safeContact,
  onAcknowledgeSafe,
}) => {
  const [copied, setCopied] = useState(false);
  const t = TRANSLATIONS[lang].emergency;

  if (triage.tier !== 'tier1') return null;

  const handleAlertSafeContact = async () => {
    const contactLabel = safeContact.name
      ? `${safeContact.name} (${safeContact.phone || 'No phone saved'})`
      : 'Trusted Safe Contact';
    const message =
      lang === 'am'
        ? `አስቸኳይ የደህንነት መልዕክት (${contactLabel}): አፋጣኝ እርዳታ እፈልጋለሁ! እባክዎ ወዲያውኑ ይደውሉልኝ ወይም 991 / 7711 ያሳውቁ።`
        : `URGENT SAFETY ALERT for ${contactLabel}: I may be in immediate physical danger. Please call me right away or contact 991 / 7711 if I do not answer.`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Urgent Safety Alert',
          text: message,
        });
        setCopied(true);
        setTimeout(() => setCopied(false), 4000);
        return;
      } catch {
        // User cancelled or share unsupported; fall back to clipboard + SMS link
      }
    }

    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 4000);
    } catch {
      // Ignore clipboard failure in restricted contexts
    }

    if (safeContact.phone.trim()) {
      window.location.href = `sms:${encodeURIComponent(safeContact.phone.trim())}?body=${encodeURIComponent(message)}`;
    }
  };

  return (
    <div
      role="alert"
      className="mb-6 rounded-2xl border-2 border-rose-500 bg-gradient-to-r from-rose-950 via-red-950 to-rose-900 p-5 text-white shadow-[0_0_35px_rgba(244,63,94,0.35)]"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-rose-100">
            <AlertOctagon className="h-4 w-4 animate-pulse text-rose-300" />
            {t.badge}
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            {t.title}
          </h2>
          <p className="max-w-3xl text-sm text-rose-100/95">{t.subtitle}</p>

          {triage.matchedTerms.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs font-semibold text-rose-200">{t.matchedLabel}</span>
              {triage.matchedTerms.map((term) => (
                <span
                  key={term}
                  className="rounded-md border border-rose-400/40 bg-rose-900/70 px-2 py-0.5 text-xs font-semibold text-rose-100"
                >
                  {term}
                </span>
              ))}
            </div>
          )}

          <p className="rounded-xl border border-rose-400/30 bg-black/25 px-3 py-2 text-xs text-rose-100">
            <ShieldAlert className="mr-1.5 inline h-4 w-4 text-amber-300" />
            {t.pausedNotice}
          </p>
        </div>

        {/* One-Tap Emergency Action Buttons */}
        <div className="flex shrink-0 flex-col gap-2.5 sm:min-w-[260px]">
          <a
            href="tel:991"
            className="flex items-center justify-center gap-2.5 rounded-xl bg-rose-500 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-rose-400 active:scale-[0.99]"
          >
            <PhoneCall className="h-4 w-4" />
            {t.callPolice}
          </a>

          <a
            href="tel:7711"
            className="flex items-center justify-center gap-2.5 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-amber-300 active:scale-[0.99]"
          >
            <PhoneCall className="h-4 w-4" />
            {t.callHelpline}
          </a>

          <button
            type="button"
            onClick={() => void handleAlertSafeContact()}
            className="flex items-center justify-center gap-2 rounded-xl border border-rose-300/40 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <Share2 className="h-4 w-4" />
            {safeContact.name
              ? `${t.shareSafeContact}: ${safeContact.name}`
              : t.shareSafeContact}
          </button>

          {copied && (
            <p className="text-center text-xs font-medium text-emerald-300">
              {t.alertCopied}
            </p>
          )}

          <button
            type="button"
            onClick={onAcknowledgeSafe}
            className="mt-1 flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-slate-900/60 px-3 py-2 text-xs font-medium text-rose-100 transition hover:bg-slate-900"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            {t.dismissConfirm}
          </button>
        </div>
      </div>
    </div>
  );
};
