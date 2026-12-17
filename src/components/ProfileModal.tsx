'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Clock, ShieldCheck, Sparkles, Trash2, User, X } from 'lucide-react';
import {
  calculateZodiacSign,
  clearLocalProfile,
  DEFAULT_PROFILE,
  DivinationMethod,
  saveLocalProfile,
  UserProfile,
} from '@/lib/astrology';
import { Language, METHOD_META, UI_COPY } from '@/lib/i18n';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  profile: UserProfile;
  onProfileChange: (nextProfile: UserProfile) => void;
}

const METHODS: DivinationMethod[] = ['tarot', 'lenormand', 'runes', 'iching'];

interface ProfileModalBodyProps {
  onClose: () => void;
  language: Language;
  profile: UserProfile;
  onProfileChange: (nextProfile: UserProfile) => void;
}

function ProfileModalBody({
  onClose,
  language,
  profile,
  onProfileChange,
}: ProfileModalBodyProps) {
  const t = UI_COPY[language];
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [feedback, setFeedback] = useState<string | null>(null);

  const zodiac = calculateZodiacSign(draft.birthDate);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveLocalProfile(draft);
    onProfileChange(draft);
    setFeedback(t.profileSavedToast);
    window.setTimeout(() => {
      onClose();
    }, 550);
  };

  const handleClear = () => {
    clearLocalProfile();
    const empty = { ...DEFAULT_PROFILE };
    setDraft(empty);
    onProfileChange(empty);
    setFeedback(t.profileClearedToast);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      aria-modal="true"
      role="dialog"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-md dark:bg-black/75"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ duration: 0.22 }}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[#b8923a]/35 bg-[#fcfaf4]/98 p-6 shadow-[0_24px_80px_rgba(30,22,10,0.25)] dark:border-[#d4af37]/30 dark:bg-[#100e1c]/95 dark:shadow-[0_24px_80px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-amber-900/10 pb-4 dark:border-white/10">
          <div>
            <div className="flex items-center gap-2 text-[#8a5d10] dark:text-[#f3d98b]">
              <User className="h-5 w-5" />
              <h2
                id="profile-modal-title"
                className="font-serif text-xl font-semibold tracking-wide"
              >
                {t.profileModalTitle}
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {t.profileModalDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="rounded-lg border border-amber-900/15 p-1.5 text-slate-500 transition hover:border-amber-900/35 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:border-white/25 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium tracking-wider text-slate-700 uppercase dark:text-slate-300">
              {t.nicknameLabel}
            </label>
            <input
              type="text"
              value={draft.nickname}
              onChange={(e) => setDraft((prev) => ({ ...prev, nickname: e.target.value }))}
              placeholder={t.nicknamePlaceholder}
              className="w-full rounded-xl border border-amber-900/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#9a6f14] dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#d4af37]/70 dark:focus:bg-white/10"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium tracking-wider text-slate-700 uppercase dark:text-slate-300">
                <Calendar className="h-3.5 w-3.5 text-[#9a6f14] dark:text-[#d4af37]" />
                {t.birthDateLabel}
              </label>
              <input
                type="date"
                value={draft.birthDate}
                onChange={(e) => setDraft((prev) => ({ ...prev, birthDate: e.target.value }))}
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition scheme-light focus:border-[#9a6f14] dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:scheme-dark dark:focus:border-[#d4af37]/70 dark:focus:bg-white/10"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium tracking-wider text-slate-700 uppercase dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-indigo-600 dark:text-[#818cf8]" />
                {t.birthTimeLabel}
              </label>
              <input
                type="time"
                value={draft.birthTime}
                onChange={(e) => setDraft((prev) => ({ ...prev, birthTime: e.target.value }))}
                className="w-full rounded-xl border border-amber-900/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition scheme-light focus:border-indigo-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:scheme-dark dark:focus:border-[#818cf8]/70 dark:focus:bg-white/10"
              />
            </div>
          </div>

          {zodiac ? (
            <div className="flex items-center justify-between rounded-xl border border-[#b8923a]/35 bg-[#d4af37]/12 px-4 py-2.5 dark:border-[#d4af37]/30 dark:bg-[#d4af37]/10">
              <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <Sparkles className="h-4 w-4 text-[#9a6f14] dark:text-[#f3d98b]" />
                <span>{t.zodiacDetected}</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#7a5410] dark:font-medium dark:text-[#f3d98b]">
                <span className="text-lg leading-none">{zodiac.symbol}</span>
                <span>
                  {language === 'zh'
                    ? `${zodiac.zhName} · ${zodiac.zhElement}`
                    : `${zodiac.name} (${zodiac.element})`}
                </span>
              </div>
            </div>
          ) : null}

          <div>
            <label className="mb-2 block text-xs font-medium tracking-wider text-slate-700 uppercase dark:text-slate-300">
              {t.preferredMethodLabel}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {METHODS.map((methodKey) => {
                const meta = METHOD_META[methodKey];
                const active = draft.preferredMethod === methodKey;
                return (
                  <button
                    key={methodKey}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, preferredMethod: methodKey }))
                    }
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                      active
                        ? 'border-[#b8923a] bg-[#d4af37]/20 text-[#7a5410] dark:border-[#d4af37] dark:bg-[#d4af37]/15 dark:text-[#f3d98b]'
                        : 'border-amber-900/15 bg-white text-slate-700 hover:border-amber-900/35 hover:text-slate-950 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/25 dark:hover:text-white'
                    }`}
                  >
                    {language === 'zh' ? meta.zhTitle : meta.enTitle}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-600/25 bg-emerald-50/90 px-3 py-2 text-[11px] text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/5 dark:text-emerald-200/80">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{t.privacyBadge}</span>
          </div>

          {feedback ? (
            <p className="text-center text-xs font-semibold text-[#8a5d10] dark:font-medium dark:text-[#f3d98b]">
              {feedback}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-500/20 dark:border-rose-500/30 dark:text-rose-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.clearProfileBtn}
            </button>

            <button
              type="submit"
              className="rounded-xl bg-linear-to-r from-[#c89b2b] via-[#ebd07f] to-[#c89b2b] px-5 py-2 text-xs font-semibold text-[#191204] shadow-lg shadow-[#d4af37]/20 transition hover:brightness-105 dark:from-[#d4af37] dark:to-[#f3d98b] dark:text-[#09090f]"
            >
              {t.saveProfileBtn}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function ProfileModal({
  isOpen,
  onClose,
  language,
  profile,
  onProfileChange,
}: ProfileModalProps) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <ProfileModalBody
          key="profile-modal-open"
          onClose={onClose}
          language={language}
          profile={profile}
          onProfileChange={onProfileChange}
        />
      ) : null}
    </AnimatePresence>
  );
}
