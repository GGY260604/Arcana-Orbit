'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';
import { Cpu, RotateCcw, Sparkles } from 'lucide-react';
import { Language, UI_COPY } from '@/lib/i18n';

export interface DisplaySymbolItem {
  position: string;
  symbol: string;
  name: string;
  zhName?: string;
  orientation?: 'upright' | 'reversed';
  keywords?: string[];
  extra?: string;
}

interface ReadingResultProps {
  language: Language;
  markdown: string;
  modelUsed: string;
  topicLabel: string;
  question?: string;
  items: DisplaySymbolItem[];
  onStartNewReading: () => void;
}

export default function ReadingResult({
  language,
  markdown,
  modelUsed,
  topicLabel,
  question,
  items,
  onStartNewReading,
}: ReadingResultProps) {
  const t = UI_COPY[language];

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mx-auto w-full max-w-4xl space-y-6"
    >
      <div className="rounded-2xl border border-[#b8923a]/30 bg-white/85 p-6 shadow-[0_20px_60px_rgba(45,34,16,0.08)] backdrop-blur-md dark:border-[#d4af37]/30 dark:bg-[#12101f]/85 dark:shadow-[0_24px_70px_rgba(0,0,0,0.6)]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-amber-900/10 pb-4 dark:border-white/10">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-[#9a6f14] uppercase dark:font-medium dark:text-[#d4af37]">
              <Sparkles className="h-4 w-4" />
              <span>{topicLabel}</span>
            </div>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#8a5d10] dark:text-[#f3d98b]">
              {t.readingResultHeading}
            </h2>
            {question?.trim() ? (
              <p className="mt-1.5 text-sm italic text-slate-600 dark:text-slate-300">
                “{question.trim()}”
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {modelUsed ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-50 px-3 py-1 text-[11px] font-medium text-indigo-700 dark:border-[#818cf8]/30 dark:bg-[#818cf8]/10 dark:text-indigo-200">
                <Cpu className="h-3 w-3 text-indigo-600 dark:text-[#818cf8]" />
                {t.modelUsedPrefix}: {modelUsed}
              </span>
            ) : null}
          </div>
        </div>

        <div className="mt-5">
          <p className="mb-3 text-xs font-medium tracking-wider text-slate-600 uppercase dark:text-slate-400">
            {t.drawnSymbolsLabel}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {items.map((item, index) => {
              const displayTitle =
                language === 'zh' && item.zhName ? item.zhName : item.name;
              const secondaryTitle =
                language === 'zh' && item.zhName ? item.name : item.zhName;
              const isReversed = item.orientation === 'reversed';

              return (
                <div
                  key={`${item.name}-${index}`}
                  className="flex flex-col justify-between rounded-xl border border-amber-900/15 bg-amber-50/55 p-4 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold tracking-wider text-indigo-700 uppercase dark:text-[#818cf8]">
                        {item.position}
                      </span>
                      {item.orientation ? (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isReversed
                              ? 'border border-rose-600/30 bg-rose-500/15 text-rose-800 dark:border-rose-400/30 dark:bg-rose-400/15 dark:text-rose-200'
                              : 'border border-emerald-600/30 bg-emerald-500/15 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-200'
                          }`}
                        >
                          {isReversed ? t.reversed : t.upright}
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#b8923a]/35 bg-white text-2xl transition-transform dark:border-[#d4af37]/30 dark:bg-[#1a1630] ${
                          isReversed ? 'rotate-180' : ''
                        }`}
                      >
                        {item.symbol}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-serif text-base font-semibold text-slate-900 dark:text-slate-100">
                          {displayTitle}
                        </div>
                        {secondaryTitle ? (
                          <div className="truncate text-xs text-slate-600 dark:text-slate-400">
                            {secondaryTitle}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {item.keywords?.length ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.keywords.slice(0, 3).map((kw) => (
                        <span
                          key={kw}
                          className="rounded-md border border-amber-900/10 bg-white/85 px-2 py-0.5 text-[10px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {item.extra ? (
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.extra}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <article className="arcana-markdown mt-7 border-t border-amber-900/10 pt-6 text-sm leading-relaxed text-slate-700 dark:border-white/10 dark:text-slate-200">
          <ReactMarkdown>{markdown}</ReactMarkdown>
        </article>

        <div className="mt-8 flex justify-center border-t border-amber-900/10 pt-6 dark:border-white/10">
          <button
            type="button"
            onClick={onStartNewReading}
            className="inline-flex items-center gap-2 rounded-full border border-[#b8923a]/55 bg-gradient-to-r from-[#d4af37]/20 to-[#818cf8]/15 px-6 py-3 text-sm font-semibold text-[#7a5410] transition hover:border-[#9a6f14] hover:bg-[#d4af37]/30 dark:border-[#d4af37]/50 dark:to-[#818cf8]/20 dark:text-[#f3d98b] dark:hover:border-[#f3d98b]"
          >
            <RotateCcw className="h-4 w-4" />
            {t.startNewReadingBtn}
          </button>
        </div>
      </div>
    </motion.section>
  );
}
