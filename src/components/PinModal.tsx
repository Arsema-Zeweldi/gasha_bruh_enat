import React, { useEffect, useState } from 'react';
import { Delete, Lock, ShieldCheck, X } from 'lucide-react';
import type { Language } from '../types/gasha';
import { TRANSLATIONS } from '../i18n/translations';

interface PinModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
  onSubmitPin: (pin: string) => Promise<boolean>;
}

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  lang,
  onClose,
  onSubmitPin,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const t = TRANSLATIONS[lang].pinModal;

  useEffect(() => {
    if (!isOpen) {
      setPin('');
      setError(false);
      setVerifying(false);
    }
  }, [isOpen]);

  const submitValue = async (candidate: string) => {
    if (candidate.length < 4 || verifying) return;
    setVerifying(true);
    setError(false);
    const ok = await onSubmitPin(candidate);
    setVerifying(false);
    if (!ok) {
      setError(true);
      setPin('');
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key >= '0' && e.key <= '9') {
        setError(false);
        setPin((prev) => {
          if (prev.length >= 4) return prev;
          const next = prev + e.key;
          if (next.length === 4) {
            void submitValue(next);
          }
          return next;
        });
      } else if (e.key === 'Backspace') {
        setPin((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter' && pin.length === 4) {
        void submitValue(pin);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    if (verifying || pin.length >= 4) return;
    setError(false);
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      void submitValue(next);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm rounded-3xl border border-slate-700/80 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">{t.title}</h2>
              <p className="text-xs text-slate-400">{t.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label={t.cancelBtn}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Masked PIN Dots */}
        <div className="my-6 flex flex-col items-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">
            {t.enterPin}
          </p>
          <div className="flex gap-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`h-4 w-4 rounded-full border-2 transition-all ${
                  idx < pin.length
                    ? 'scale-110 border-sky-400 bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.6)]'
                    : 'border-slate-600 bg-slate-800'
                }`}
              />
            ))}
          </div>
          {error && (
            <p className="mt-3 text-xs font-medium text-rose-400">{t.invalidPin}</p>
          )}
        </div>

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="rounded-2xl border border-slate-700/70 bg-slate-800/80 py-3.5 text-lg font-semibold text-white transition hover:bg-slate-700 active:scale-95"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setPin('');
              setError(false);
            }}
            className="rounded-2xl border border-slate-800 bg-slate-800/40 py-3.5 text-xs font-semibold text-slate-300 transition hover:bg-slate-800"
          >
            {t.clearBtn}
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="rounded-2xl border border-slate-700/70 bg-slate-800/80 py-3.5 text-lg font-semibold text-white transition hover:bg-slate-700 active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setPin((p) => p.slice(0, -1))}
            aria-label="Backspace"
            className="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-800/40 py-3.5 text-slate-300 transition hover:bg-slate-800"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => void submitValue(pin)}
          disabled={pin.length < 4 || verifying}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ShieldCheck className="h-4 w-4" />
          {verifying ? '...' : t.unlockBtn}
        </button>

        <p className="mt-3 text-center text-[11px] text-slate-500">{t.hintText}</p>
      </div>
    </div>
  );
};
