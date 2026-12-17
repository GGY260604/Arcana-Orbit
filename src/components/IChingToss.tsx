'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Coins, Dices, Hash, RotateCcw, Sparkles } from 'lucide-react';
import {
  buildReadingFromCoinLines,
  buildReadingFromTwoNumbers,
  CoinLineValue,
  HexagramReading,
} from '@/data/iching';
import { Language, UI_COPY } from '@/lib/i18n';

interface IChingTossProps {
  language: Language;
  reading: HexagramReading | null;
  onReadingChange: (next: HexagramReading | null) => void;
}

type CoinFace = 'heads' | 'tails'; // heads = Yang (3), tails = Yin (2)

function tossThreeCoins(): { faces: [CoinFace, CoinFace, CoinFace]; sum: CoinLineValue } {
  const faces: [CoinFace, CoinFace, CoinFace] = [
    Math.random() < 0.5 ? 'heads' : 'tails',
    Math.random() < 0.5 ? 'heads' : 'tails',
    Math.random() < 0.5 ? 'heads' : 'tails',
  ];
  const sum = faces.reduce<number>((acc, f) => acc + (f === 'heads' ? 3 : 2), 0) as CoinLineValue;
  return { faces, sum };
}

function getLineDescription(val: CoinLineValue, lang: Language): string {
  if (lang === 'zh') {
    if (val === 9) return '9 · 老阳 (动爻 ○)';
    if (val === 7) return '7 · 少阳';
    if (val === 8) return '8 · 少阴';
    return '6 · 老阴 (动爻 ×)';
  }
  if (val === 9) return '9 · Old Yang (Moving ○)';
  if (val === 7) return '7 · Young Yang';
  if (val === 8) return '8 · Young Yin';
  return '6 · Old Yin (Moving ×)';
}

export default function IChingToss({
  language,
  reading,
  onReadingChange,
}: IChingTossProps) {
  const t = UI_COPY[language];
  const [mode, setMode] = useState<'coins' | 'numbers'>('coins');
  const [coinLines, setCoinLines] = useState<CoinLineValue[]>([]);
  const [lastCoins, setLastCoins] = useState<[CoinFace, CoinFace, CoinFace]>([
    'heads',
    'tails',
    'heads',
  ]);
  const [isTossing, setIsTossing] = useState(false);
  const [tossAnimKey, setTossAnimKey] = useState(0);

  const [num1, setNum1] = useState('18');
  const [num2, setNum2] = useState('27');

  const handleReset = () => {
    setCoinLines([]);
    setIsTossing(false);
    onReadingChange(null);
  };

  const handleSwitchMode = (nextMode: 'coins' | 'numbers') => {
    setMode(nextMode);
    setCoinLines([]);
    setIsTossing(false);
    onReadingChange(null);
  };

  const handleTossOnce = () => {
    if (isTossing || coinLines.length >= 6) return;
    setIsTossing(true);
    setTossAnimKey((k) => k + 1);

    const { faces, sum } = tossThreeCoins();
    setLastCoins(faces);

    window.setTimeout(() => {
      const next = [...coinLines, sum];
      setCoinLines(next);
      setIsTossing(false);

      if (next.length === 6) {
        onReadingChange(buildReadingFromCoinLines(next));
      }
    }, 520);
  };

  const handleTossRemaining = () => {
    if (isTossing || coinLines.length >= 6) return;
    setIsTossing(true);
    setTossAnimKey((k) => k + 1);

    const remaining = 6 - coinLines.length;
    const generated: CoinLineValue[] = [];
    let latestFaces: [CoinFace, CoinFace, CoinFace] = lastCoins;

    for (let i = 0; i < remaining; i += 1) {
      const result = tossThreeCoins();
      generated.push(result.sum);
      latestFaces = result.faces;
    }

    setLastCoins(latestFaces);

    window.setTimeout(() => {
      const next = [...coinLines, ...generated];
      setCoinLines(next);
      setIsTossing(false);
      onReadingChange(buildReadingFromCoinLines(next));
    }, 560);
  };

  const handleGenerateFromNumbers = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed1 = Math.max(1, Math.trunc(Number(num1) || 1));
    const parsed2 = Math.max(1, Math.trunc(Number(num2) || 1));
    setNum1(String(parsed1));
    setNum2(String(parsed2));
    onReadingChange(buildReadingFromTwoNumbers(parsed1, parsed2));
  };

  const handleRandomNumbers = () => {
    const r1 = Math.floor(Math.random() * 99) + 1;
    const r2 = Math.floor(Math.random() * 99) + 1;
    setNum1(String(r1));
    setNum2(String(r2));
    onReadingChange(buildReadingFromTwoNumbers(r1, r2));
  };

  // Lines displayed from top (Line 6) to bottom (Line 1) visually
  const displaySlots = [5, 4, 3, 2, 1, 0];

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[#b8923a]/35 bg-[#f2e8d4] p-1 shadow-xs dark:border-white/15 dark:bg-[#161326] dark:shadow-none">
          <button
            type="button"
            onClick={() => handleSwitchMode('coins')}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs transition ${
              mode === 'coins'
                ? 'border-[#b8923a]/45 bg-white font-semibold text-[#7a5410] shadow-sm dark:border-[#d4af37]/40 dark:bg-[#d4af37]/20 dark:text-[#f3d98b]'
                : 'border-transparent font-medium text-slate-800 hover:bg-white/60 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
            }`}
          >
            <Coins className="h-3.5 w-3.5" />
            {t.ichingCoinTab}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('numbers')}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs transition ${
              mode === 'numbers'
                ? 'border-[#b8923a]/45 bg-white font-semibold text-[#7a5410] shadow-sm dark:border-[#d4af37]/40 dark:bg-[#d4af37]/20 dark:text-[#f3d98b]'
                : 'border-transparent font-medium text-slate-800 hover:bg-white/60 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
            }`}
          >
            <Hash className="h-3.5 w-3.5" />
            {t.ichingNumberTab}
          </button>
        </div>

        {(coinLines.length > 0 || reading) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-900/20 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-800 shadow-xs transition hover:border-[#9a6f14] hover:text-slate-950 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:shadow-none dark:hover:border-[#d4af37]/50 dark:hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.ichingResetBtn}
          </button>
        )}
      </div>

      {/* Main Casting Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Coin Toss or 2-Number Form */}
        <div className="rounded-2xl border border-[#b8923a]/25 bg-white/85 p-5 shadow-[0_12px_36px_rgba(45,34,16,0.06)] backdrop-blur-md lg:col-span-6 dark:border-white/10 dark:bg-[#12101f]/80 dark:shadow-none">
          {mode === 'coins' ? (
            <div className="flex h-full flex-col items-center justify-between space-y-6">
              <div className="flex w-full items-center justify-between text-xs text-slate-700 dark:text-slate-400">
                <span className="font-medium">
                  {t.ichingProgressLabel}: {coinLines.length} / 6
                </span>
                {coinLines.length > 0 ? (
                  <span className="font-semibold text-[#8a5d10] dark:text-[#f3d98b]">
                    {getLineDescription(coinLines[coinLines.length - 1], language)}
                  </span>
                ) : null}
              </div>

              {/* 3 Ancient Bronze Coins */}
              <div
                className="flex items-center justify-center gap-4 py-4 sm:gap-6"
                style={{ perspective: '900px' }}
              >
                {lastCoins.map((face, idx) => (
                  <motion.div
                    key={`${tossAnimKey}-${idx}`}
                    initial={
                      tossAnimKey > 0
                        ? { y: 0, rotateX: 0, rotateY: 0, scale: 1 }
                        : false
                    }
                    animate={
                      isTossing
                        ? {
                            y: [0, -56, 0],
                            rotateX: [0, 540 + idx * 180, 1080],
                            rotateY: [0, 180 + idx * 90, 360],
                            scale: [1, 1.15, 1],
                          }
                        : { y: 0, rotateX: 0, rotateY: 0, scale: 1 }
                    }
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                    className={`relative flex h-20 w-20 items-center justify-center rounded-full border-2 shadow-[0_10px_24px_rgba(30,22,10,0.28)] sm:h-24 sm:w-24 dark:shadow-[0_12px_30px_rgba(0,0,0,0.6)] ${
                      face === 'heads'
                        ? 'border-[#f3d98b] bg-linear-to-br from-[#c99e32] via-[#8c6817] to-[#4f3a0b]'
                        : 'border-indigo-400/80 bg-linear-to-br from-[#5e6285] via-[#31334a] to-[#1a1b2b]'
                    }`}
                  >
                    <div className="flex h-[74%] w-[74%] items-center justify-center rounded-full border border-white/25">
                      <div className="flex h-6 w-6 items-center justify-center border border-[#f3d98b]/65 bg-[#0d0b17] text-[10px] font-bold text-[#f3d98b]">
                        {face === 'heads' ? '阳' : '阴'}
                      </div>
                    </div>
                    <span className="absolute -bottom-6 text-[11px] font-medium text-slate-700 dark:text-slate-400">
                      {face === 'heads'
                        ? language === 'zh'
                          ? '正面 (3)'
                          : 'Heads (3)'
                        : language === 'zh'
                          ? '背面 (2)'
                          : 'Tails (2)'}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Toss Controls */}
              <div className="flex w-full flex-wrap items-center justify-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleTossOnce}
                  disabled={isTossing || coinLines.length >= 6}
                  className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#c89b2b] via-[#ebd07f] to-[#c89b2b] px-5 py-2.5 text-xs font-semibold text-[#191204] shadow-lg shadow-[#d4af37]/20 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45 dark:from-[#d4af37] dark:to-[#f3d98b] dark:text-[#09090f]"
                >
                  <Coins className="h-4 w-4" />
                  {t.ichingTossBtn} ({coinLines.length}/6)
                </button>

                {coinLines.length < 6 ? (
                  <button
                    type="button"
                    onClick={handleTossRemaining}
                    disabled={isTossing}
                    className="rounded-full border border-[#b8923a]/50 bg-[#f6ebd3] px-4 py-2.5 text-xs font-semibold text-[#7a5410] transition hover:bg-[#efe0be] disabled:opacity-45 dark:border-[#d4af37]/40 dark:bg-[#d4af37]/10 dark:font-medium dark:text-[#f3d98b] dark:hover:bg-[#d4af37]/20"
                  >
                    {t.ichingTossAllBtn}
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <form onSubmit={handleGenerateFromNumbers} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.ichingNum1Label}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    required
                    value={num1}
                    onChange={(e) => setNum1(e.target.value)}
                    className="w-full rounded-xl border border-amber-900/20 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#9a6f14] dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.ichingNum2Label}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    required
                    value={num2}
                    onChange={(e) => setNum2(e.target.value)}
                    className="w-full rounded-xl border border-amber-900/20 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#9a6f14] dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#c89b2b] via-[#ebd07f] to-[#c89b2b] px-5 py-2.5 text-xs font-semibold text-[#191204] shadow-lg shadow-[#d4af37]/20 transition hover:brightness-105 dark:from-[#d4af37] dark:to-[#f3d98b] dark:text-[#09090f]"
                >
                  <Sparkles className="h-4 w-4" />
                  {t.ichingGenerateBtn}
                </button>

                <button
                  type="button"
                  onClick={handleRandomNumbers}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-900/20 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 transition hover:border-[#9a6f14] dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#d4af37]/50"
                >
                  <Dices className="h-4 w-4 text-indigo-600 dark:text-[#818cf8]" />
                  {t.ichingRandomNumsBtn}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right: 6-Line Hexagram Builder & Result */}
        <div className="rounded-2xl border border-[#b8923a]/25 bg-white/85 p-5 shadow-[0_12px_36px_rgba(45,34,16,0.06)] backdrop-blur-md lg:col-span-6 dark:border-white/10 dark:bg-[#12101f]/80 dark:shadow-none">
          <div className="space-y-2.5">
            {displaySlots.map((lineIdx) => {
              const lineFromReading = reading?.lines[lineIdx];
              const coinVal = coinLines[lineIdx];
              const isPresent = Boolean(lineFromReading) || coinVal !== undefined;
              const isYang = lineFromReading
                ? lineFromReading.isYang
                : coinVal === 7 || coinVal === 9;
              const isMoving = lineFromReading
                ? lineFromReading.isMoving
                : coinVal === 6 || coinVal === 9;

              return (
                <div
                  key={lineIdx}
                  className="flex items-center gap-3 rounded-lg border border-amber-900/10 bg-amber-50/60 px-3 py-2 dark:border-white/5 dark:bg-black/25"
                >
                  <span className="w-12 shrink-0 text-[11px] font-medium text-slate-700 dark:text-slate-400">
                    {language === 'zh'
                      ? `${t.ichingLineLabel}${lineIdx + 1}爻`
                      : `${t.ichingLineLabel} ${lineIdx + 1}`}
                  </span>

                  <div className="flex flex-1 items-center justify-center">
                    {isPresent ? (
                      <motion.div
                        initial={{ scaleX: 0.4, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        transition={{ duration: 0.28 }}
                        className="flex w-full max-w-55 items-center justify-between gap-4"
                      >
                        {isYang ? (
                          <div
                            className={`h-2.5 w-full rounded-full ${
                              isMoving
                                ? 'bg-linear-to-r from-[#b8860b] via-amber-400 to-[#b8860b] shadow-[0_0_10px_rgba(184,134,11,0.5)] dark:from-[#f3d98b] dark:via-amber-300 dark:to-[#f3d98b] dark:shadow-[0_0_12px_rgba(243,217,139,0.65)]'
                                : 'bg-[#b8860b] dark:bg-[#d4af37]'
                            }`}
                          />
                        ) : (
                          <>
                            <div
                              className={`h-2.5 w-[43%] rounded-full ${
                                isMoving
                                  ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)] dark:bg-indigo-300 dark:shadow-[0_0_12px_rgba(129,140,248,0.65)]'
                                  : 'bg-indigo-600/80 dark:bg-[#818cf8]/85'
                              }`}
                            />
                            <div
                              className={`h-2.5 w-[43%] rounded-full ${
                                isMoving
                                  ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)] dark:bg-indigo-300 dark:shadow-[0_0_12px_rgba(129,140,248,0.65)]'
                                  : 'bg-indigo-600/80 dark:bg-[#818cf8]/85'
                              }`}
                            />
                          </>
                        )}
                      </motion.div>
                    ) : (
                      <div className="h-2.5 w-full max-w-55 rounded-full border border-dashed border-amber-900/20 dark:border-white/15" />
                    )}
                  </div>

                  <span className="w-16 shrink-0 text-right text-[11px] font-semibold">
                    {isPresent ? (
                      isMoving ? (
                        <span className="text-[#8a5d10] dark:text-[#f3d98b]">
                          {isYang ? '○ ' : '× '}
                          {language === 'zh' ? '动' : 'Move'}
                        </span>
                      ) : (
                        <span className="text-slate-600 dark:text-slate-500">
                          {isYang ? '—' : '- -'}
                        </span>
                      )
                    ) : (
                      <span className="text-slate-400 dark:text-slate-600">·</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          {reading ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 grid grid-cols-1 gap-3 border-t border-amber-900/10 pt-4 sm:grid-cols-2 dark:border-white/10"
            >
              <div className="rounded-xl border border-[#b8923a]/35 bg-[#d4af37]/12 p-3.5 dark:border-[#d4af37]/35 dark:bg-[#d4af37]/10">
                <div className="text-[11px] font-semibold tracking-wider text-[#9a6f14] uppercase dark:text-[#d4af37]">
                  {t.ichingBaseHexLabel} · #{reading.base.number}
                </div>
                <div className="mt-1 flex items-center gap-2.5">
                  <span className="text-3xl leading-none text-[#8a5d10] dark:text-[#f3d98b]">
                    {reading.base.unicode}
                  </span>
                  <div>
                    <div className="font-serif text-sm font-semibold text-slate-900 dark:text-white">
                      {language === 'zh' ? reading.base.zhName : reading.base.name}
                    </div>
                    <div className="text-[11px] text-slate-700 dark:text-slate-300">
                      {language === 'zh'
                        ? `上${reading.upperTrigram.zhName}(${reading.upperTrigram.zhNature}) 下${reading.lowerTrigram.zhName}(${reading.lowerTrigram.zhNature})`
                        : `${reading.upperTrigram.name} (${reading.upperTrigram.nature}) / ${reading.lowerTrigram.name} (${reading.lowerTrigram.nature})`}
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {language === 'zh' ? reading.base.zhSummary : reading.base.summary}
                </p>
              </div>

              <div className="rounded-xl border border-indigo-400/35 bg-indigo-50/85 p-3.5 dark:border-[#818cf8]/30 dark:bg-[#818cf8]/10">
                <div className="text-[11px] font-semibold tracking-wider text-indigo-700 uppercase dark:text-[#818cf8]">
                  {t.ichingChangedHexLabel}
                </div>
                {reading.changed ? (
                  <>
                    <div className="mt-1 flex items-center gap-2.5">
                      <span className="text-3xl leading-none text-indigo-800 dark:text-indigo-200">
                        {reading.changed.unicode}
                      </span>
                      <div>
                        <div className="font-serif text-sm font-semibold text-slate-900 dark:text-white">
                          {language === 'zh' ? reading.changed.zhName : reading.changed.name}
                        </div>
                        <div className="text-[11px] text-indigo-700 dark:text-indigo-200/80">
                          {t.ichingMovingLabel}:{' '}
                          {reading.movingLines
                            .map((l) => (language === 'zh' ? `${l}爻` : `L${l}`))
                            .join(', ')}
                        </div>
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {language === 'zh' ? reading.changed.zhSummary : reading.changed.summary}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-xs text-slate-700 dark:text-slate-300">
                    {t.ichingNoMoving}
                  </p>
                )}
              </div>
            </motion.div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
