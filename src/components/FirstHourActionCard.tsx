import React from 'react';
import { AlertTriangle, CheckCircle, Shield, Sparkles } from 'lucide-react';
import type { Language, ThreatTriageResult } from '../types/gasha';
import { TRANSLATIONS } from '../i18n/translations';

interface FirstHourActionCardProps {
  triage: ThreatTriageResult;
  lang: Language;
}

export const FirstHourActionCard: React.FC<FirstHourActionCardProps> = ({
  triage,
  lang,
}) => {
  if (!triage.category) return null;

  const t = TRANSLATIONS[lang];
  const plan = t.actionPlans[triage.category];

  return (
    <div className="mt-4 rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-950/50 via-slate-900 to-slate-900 p-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
          <AlertTriangle className="h-3.5 w-3.5" />
          {t.triage.tier2Badge}
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          {t.triage.firstHourTitle}
        </span>
      </div>

      <h3 className="mt-3 text-lg font-bold text-amber-100">{plan.title}</h3>
      <p className="mt-1 text-sm text-slate-300">{plan.subtitle}</p>

      <ul className="mt-4 space-y-2.5">
        {plan.steps.map((step, i) => (
          <li
            key={i}
            className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-sm text-slate-100"
          >
            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>{step}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/20 bg-cyan-950/30 px-3.5 py-2.5 text-xs text-cyan-200">
        <span className="flex items-center gap-2">
          <Shield className="h-4 w-4 shrink-0 text-cyan-400" />
          {plan.helplineNote}
        </span>
        {triage.matchedTerms.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {triage.matchedTerms.slice(0, 5).map((term) => (
              <span
                key={term}
                className="rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-200"
              >
                {term}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
