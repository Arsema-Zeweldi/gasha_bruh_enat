import React, { useEffect, useState } from 'react';
import { FileText, FolderOpen, LogOut, Plus, Shield } from 'lucide-react';
import type { DecoyNote, Language } from '../types/gasha';
import { TRANSLATIONS } from '../i18n/translations';
import { loadDecoyNotes, saveDecoyNote } from '../services/vaultDb';

interface DecoyVaultViewProps {
  vaultKey: CryptoKey;
  lang: Language;
  onToggleLang: (nextLang?: Language) => void;
  onPanicExit: () => void;
}

export const DecoyVaultView: React.FC<DecoyVaultViewProps> = ({
  vaultKey,
  lang,
  onToggleLang,
  onPanicExit,
}) => {
  const [notes, setNotes] = useState<DecoyNote[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [showComposer, setShowComposer] = useState(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    void loadDecoyNotes(vaultKey).then(setNotes);
  }, [vaultKey]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    const note: DecoyNote = {
      id: `decoy-${Date.now()}`,
      title: title.trim() || 'Untitled Note',
      body: body.trim(),
      updatedAt: new Date().toISOString(),
      tag: 'Personal',
    };
    await saveDecoyNote(vaultKey, note);
    setNotes((prev) => [note, ...prev]);
    setTitle('');
    setBody('');
    setShowComposer(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header matching vault shell so attacker sees an ordinary empty notes/file vault */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white">{t.appName}</h1>
              <p className="text-[11px] text-slate-400">{t.vaultDecoyBadge}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Select language"
              value={lang}
              onChange={(e) => onToggleLang(e.target.value as Language)}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 focus:outline-none"
            >
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
              <option value="om">Afaan Oromoo</option>
            </select>
            <button
              type="button"
              onClick={onPanicExit}
              className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white shadow transition hover:bg-rose-500"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.quickExit}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Clean "Empty" Documents Panel */}
        <div className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-slate-400">
            <FolderOpen className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-slate-200">
            {t.decoyVault.emptyLockerTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-400">{t.decoyVault.emptyLockerDesc}</p>
        </div>

        {/* Harmless Personal Notes */}
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
            <FileText className="h-4 w-4 text-sky-400" />
            Personal Notes ({notes.length})
          </h3>
          <button
            type="button"
            onClick={() => setShowComposer((s) => !s)}
            className="flex items-center gap-1.5 rounded-xl bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/30"
          >
            <Plus className="h-4 w-4" />
            {t.decoyVault.newNoteBtn}
          </button>
        </div>

        {showComposer && (
          <form
            onSubmit={(e) => void handleAddNote(e)}
            className="mb-6 space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4"
          >
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.decoyVault.noteTitlePlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
            />
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t.decoyVault.noteBodyPlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
            >
              {t.decoyVault.saveNoteBtn}
            </button>
          </form>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-sky-300">
                  {note.tag}
                </span>
                <span className="text-[11px] text-slate-500">
                  {note.updatedAt.slice(0, 10)}
                </span>
              </div>
              <h4 className="mt-3 font-semibold text-white">{note.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{note.body}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};
