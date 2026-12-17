'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Compass,
  Globe,
  Layers,
  Loader2,
  Moon,
  Orbit,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  Wand2,
} from 'lucide-react';
import CardRing3D, { DrawnRingCard, RingCardItem } from '@/components/CardRing3D';
import IChingToss from '@/components/IChingToss';
import ProfileModal from '@/components/ProfileModal';
import ReadingResult, { DisplaySymbolItem } from '@/components/ReadingResult';
import { HexagramReading } from '@/data/iching';
import { LENORMAND_DECK } from '@/data/lenormand';
import { ELDER_FUTHARK_RUNES } from '@/data/runes';
import { TAROT_DECK, TAROT_MAJOR_DECK, TarotCard } from '@/data/tarot';
import {
  calculateZodiacSign,
  DEFAULT_PROFILE,
  DivinationMethod,
  loadLocalProfile,
  UserProfile,
} from '@/lib/astrology';
import { Language, METHOD_META, TOPIC_OPTIONS, UI_COPY } from '@/lib/i18n';
import type { DivinationRequestPayload } from '@/lib/prompts';

function toRoman(num: number): string {
  if (num === 0) return '0';
  const map: Array<[number, string]> = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = num;
  let out = '';
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

function mapTarotCard(card: TarotCard): RingCardItem {
  return {
    id: card.id,
    number: card.number,
    name: card.name,
    zhName: card.zhName,
    symbol: card.symbol,
    keywords: card.keywords,
    zhKeywords: card.zhKeywords,
    uprightMeaning: card.uprightMeaning,
    reversedMeaning: card.reversedMeaning,
    zhUprightMeaning: card.zhUprightMeaning,
    zhReversedMeaning: card.zhReversedMeaning,
    subtitle:
      card.arcana === 'major' ? `Major ${toRoman(card.number)}` : card.suit?.toUpperCase(),
  };
}

const TAROT_FULL_ITEMS: RingCardItem[] = TAROT_DECK.map(mapTarotCard);
const TAROT_MAJOR_ITEMS: RingCardItem[] = TAROT_MAJOR_DECK.map(mapTarotCard);

const LENORMAND_ITEMS: RingCardItem[] = LENORMAND_DECK.map((card) => ({
  id: card.id,
  number: card.number,
  name: card.name,
  zhName: card.zhName,
  symbol: card.symbol,
  keywords: card.keywords,
  zhKeywords: card.zhKeywords,
  uprightMeaning: card.shortMeaning,
  zhUprightMeaning: card.zhShortMeaning,
  subtitle: `#${card.number}`,
}));

const RUNE_ITEMS: RingCardItem[] = ELDER_FUTHARK_RUNES.map((rune, index) => ({
  id: rune.id,
  number: index + 1,
  name: rune.name,
  zhName: rune.zhName,
  symbol: rune.symbol,
  keywords: rune.keywords,
  zhKeywords: rune.zhKeywords,
  uprightMeaning: rune.shortMeaning,
  reversedMeaning: rune.reversedMeaning,
  zhUprightMeaning: rune.zhShortMeaning,
  zhReversedMeaning: rune.zhReversedMeaning,
  subtitle: `Ætt ${Math.floor(index / 8) + 1}`,
}));

const METHOD_LIST: DivinationMethod[] = ['tarot', 'lenormand', 'runes', 'iching'];

export default function ArcanaOrbitApp() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [language, setLanguage] = useState<Language>('en');
  const [method, setMethod] = useState<DivinationMethod>('tarot');
  const [tarotScope, setTarotScope] = useState<'major' | 'full'>('major');
  const [spreadType, setSpreadType] = useState<'time' | 'action'>('time');

  const [topicId, setTopicId] = useState<string>('general');
  const [question, setQuestion] = useState<string>('');
  const [includeProfile, setIncludeProfile] = useState<boolean>(true);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);

  const [drawnCards, setDrawnCards] = useState<DrawnRingCard[]>([]);
  const [hexagramReading, setHexagramReading] = useState<HexagramReading | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [readingOutput, setReadingOutput] = useState<{
    markdown: string;
    modelUsed: string;
    items: DisplaySymbolItem[];
    topicLabel: string;
    question?: string;
  } | null>(null);

  // Sync theme attribute on documentElement cleanly
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Read LocalStorage strictly inside useEffect to prevent hydration mismatch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = loadLocalProfile();
      setProfile(saved);
      if (saved.preferredMethod) {
        setMethod(saved.preferredMethod);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const t = UI_COPY[language];
  const zodiac = useMemo(() => calculateZodiacSign(profile.birthDate), [profile.birthDate]);
  const hasAnyProfileInfo = Boolean(
    profile.nickname.trim() || profile.birthDate || profile.birthTime
  );

  const spreadPositions: [string, string, string] = useMemo(() => {
    if (method === 'runes') {
      return language === 'zh'
        ? ['现状总览', '核心挑战', '指引建议']
        : ['Overview', 'Challenge', 'Guidance'];
    }
    if (spreadType === 'action') {
      return language === 'zh'
        ? ['当下处境', '行动策略', '未来走向']
        : ['Situation', 'Action', 'Outcome'];
    }
    return language === 'zh'
      ? ['过去根源', '此刻能量', '未来趋势']
      : ['Past', 'Present', 'Future'];
  }, [language, method, spreadType]);

  const activeDeckItems = useMemo(() => {
    if (method === 'tarot') {
      return tarotScope === 'major' ? TAROT_MAJOR_ITEMS : TAROT_FULL_ITEMS;
    }
    if (method === 'lenormand') return LENORMAND_ITEMS;
    return RUNE_ITEMS;
  }, [method, tarotScope]);

  const handleMethodChange = (nextMethod: DivinationMethod) => {
    setMethod(nextMethod);
    setDrawnCards([]);
    setHexagramReading(null);
    setReadingOutput(null);
    setErrorMessage(null);
  };

  const handleTarotScopeChange = (nextScope: 'major' | 'full') => {
    setTarotScope(nextScope);
    setDrawnCards([]);
    setReadingOutput(null);
    setErrorMessage(null);
  };

  const handleSelectCard = (card: DrawnRingCard) => {
    setDrawnCards((prev) => {
      if (prev.length >= 3 || prev.some((c) => c.item.id === card.item.id)) {
        return prev;
      }
      return [...prev, card];
    });
    setErrorMessage(null);
  };

  const handleResetDraw = () => {
    setDrawnCards([]);
    setErrorMessage(null);
  };

  const handleStartNewReading = () => {
    setDrawnCards([]);
    setHexagramReading(null);
    setReadingOutput(null);
    setErrorMessage(null);
  };

  const isReadyToReveal =
    method === 'iching' ? hexagramReading !== null : drawnCards.length === 3;

  const selectedTopicObj =
    TOPIC_OPTIONS.find((opt) => opt.id === topicId) ?? TOPIC_OPTIONS[0];
  const topicLabel = language === 'zh' ? selectedTopicObj.zh : selectedTopicObj.en;

  const handleRevealReading = async () => {
    if (!isReadyToReveal || isLoading) return;

    setIsLoading(true);
    setErrorMessage(null);

    let drawnItems: DivinationRequestPayload['drawnItems'] = [];
    let displayItems: DisplaySymbolItem[] = [];

    if (method === 'iching' && hexagramReading) {
      const movingDesc =
        hexagramReading.movingLines.length > 0
          ? language === 'zh'
            ? `动爻：第 ${hexagramReading.movingLines.join('、')} 爻`
            : `Moving lines: ${hexagramReading.movingLines.map((n) => `Line ${n}`).join(', ')}`
          : language === 'zh'
            ? '无动爻（静卦）'
            : 'No moving lines (static)';

      drawnItems = [
        {
          position: language === 'zh' ? '本卦' : 'Base Hexagram',
          name: `#${hexagramReading.base.number} ${hexagramReading.base.name}`,
          zhName: hexagramReading.base.zhName,
          keywords: [
            hexagramReading.upperTrigram.name,
            hexagramReading.lowerTrigram.name,
          ],
          meaning: hexagramReading.base.summary,
          extra: `${hexagramReading.upperTrigram.zhName}上${hexagramReading.lowerTrigram.zhName}下 | ${movingDesc}`,
        },
      ];

      displayItems = [
        {
          position: language === 'zh' ? '本卦' : 'Base Hexagram',
          symbol: hexagramReading.base.unicode,
          name: `#${hexagramReading.base.number} ${hexagramReading.base.name}`,
          zhName: hexagramReading.base.zhName,
          keywords:
            language === 'zh'
              ? [
                  `上${hexagramReading.upperTrigram.zhName}`,
                  `下${hexagramReading.lowerTrigram.zhName}`,
                ]
              : [
                  `Upper ${hexagramReading.upperTrigram.name}`,
                  `Lower ${hexagramReading.lowerTrigram.name}`,
                ],
          extra: movingDesc,
        },
      ];

      if (hexagramReading.changed) {
        drawnItems.push({
          position: language === 'zh' ? '变卦' : 'Changed Hexagram',
          name: `#${hexagramReading.changed.number} ${hexagramReading.changed.name}`,
          zhName: hexagramReading.changed.zhName,
          meaning: hexagramReading.changed.summary,
        });
        displayItems.push({
          position: language === 'zh' ? '变卦' : 'Changed Hexagram',
          symbol: hexagramReading.changed.unicode,
          name: `#${hexagramReading.changed.number} ${hexagramReading.changed.name}`,
          zhName: hexagramReading.changed.zhName,
          extra:
            language === 'zh'
              ? hexagramReading.changed.zhSummary
              : hexagramReading.changed.summary,
        });
      }
    } else {
      drawnItems = drawnCards.map((entry, idx) => {
        const position = spreadPositions[idx];
        const isReversed = entry.orientation === 'reversed';
        const meaning = isReversed
          ? entry.item.reversedMeaning ?? entry.item.uprightMeaning
          : entry.item.uprightMeaning;
        return {
          position,
          name: entry.item.name,
          zhName: entry.item.zhName,
          orientation: entry.orientation,
          keywords: entry.item.keywords,
          meaning,
        };
      });

      displayItems = drawnCards.map((entry, idx) => ({
        position: spreadPositions[idx],
        symbol: entry.item.symbol,
        name: entry.item.name,
        zhName: entry.item.zhName,
        orientation: entry.orientation,
        keywords: language === 'zh' ? entry.item.zhKeywords : entry.item.keywords,
      }));
    }

    const payload: DivinationRequestPayload = {
      method,
      language,
      topic: topicLabel,
      question: question.trim() || undefined,
      drawnItems,
      profile:
        includeProfile && hasAnyProfileInfo
          ? {
              nickname: profile.nickname.trim() || undefined,
              birthDate: profile.birthDate || undefined,
              birthTime: profile.birthTime || undefined,
              zodiac: zodiac
                ? language === 'zh'
                  ? `${zodiac.zhName} (${zodiac.name})`
                  : zodiac.name
                : undefined,
            }
          : undefined,
    };

    try {
      const response = await fetch('/api/divination', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        result?: string;
        modelUsed?: string;
        error?: string;
      };

      if (!response.ok || !data.result) {
        setErrorMessage(
          data.error || `Request failed with status ${response.status}.`
        );
        return;
      }

      setReadingOutput({
        markdown: data.result,
        modelUsed: data.modelUsed ?? '',
        items: displayItems,
        topicLabel,
        question: question.trim() || undefined,
      });
    } catch {
      setErrorMessage(
        language === 'zh'
          ? '网络连接异常，请稍后再试。'
          : 'Network error while reaching the oracle service. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div
        aria-hidden="true"
        className="mystic-starfield pointer-events-none fixed inset-0 opacity-75"
      />

      {/* Top Navigation & Privacy Bar */}
      <header className="relative z-20 border-b border-amber-900/10 bg-[#faf6ee]/85 backdrop-blur-md dark:border-white/10 dark:bg-[#09090f]/75">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#b8923a]/40 bg-gradient-to-br from-[#d4af37]/20 to-[#818cf8]/15 text-[#8a5d10] shadow-[0_4px_16px_rgba(184,134,11,0.14)] dark:border-[#d4af37]/40 dark:to-[#818cf8]/20 dark:text-[#f3d98b] dark:shadow-[0_0_20px_rgba(212,175,55,0.18)]">
              <Orbit className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold tracking-wider text-[#8a5d10] sm:text-xl dark:text-[#f3d98b]">
                Arcana Orbit
              </h1>
              <p className="text-[11px] tracking-wide text-slate-600 dark:text-slate-400">
                {t.brandSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsProfileOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-amber-900/15 bg-white/80 px-3.5 py-2 text-xs font-medium text-slate-800 shadow-xs transition hover:border-[#9a6f14] hover:text-[#8a5d10] dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:shadow-none dark:hover:border-[#d4af37]/60 dark:hover:text-[#f3d98b]"
            >
              <User className="h-3.5 w-3.5 text-[#9a6f14] dark:text-[#d4af37]" />
              <span>
                {profile.nickname.trim() ? profile.nickname.trim() : t.profileButton}
              </span>
              {zodiac ? (
                <span
                  className="text-sm leading-none text-[#8a5d10] dark:text-[#f3d98b]"
                  title={zodiac.name}
                >
                  {zodiac.symbol}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={t.themeAriaLabel}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#b8923a]/30 bg-amber-50/90 px-3 py-2 text-xs font-medium text-[#7a5410] transition hover:border-[#9a6f14] hover:bg-amber-100/80 dark:border-white/15 dark:bg-white/5 dark:text-[#f3d98b] dark:hover:border-[#d4af37]/60 dark:hover:bg-white/10"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.themeToLight}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.themeToDark}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setLanguage((prev) => (prev === 'en' ? 'zh' : 'en'))}
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:border-indigo-500 hover:bg-indigo-100 dark:border-[#818cf8]/35 dark:bg-[#818cf8]/15 dark:text-indigo-200 dark:hover:border-[#818cf8] dark:hover:bg-[#818cf8]/25"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{t.languageToggleLabel}</span>
            </button>
          </div>
        </div>

        {/* Subtle Reassuring Privacy Badge */}
        <div className="border-t border-amber-900/10 bg-emerald-50/90 px-4 py-1.5 text-center dark:border-white/5 dark:bg-emerald-950/20">
          <p className="inline-flex items-center justify-center gap-1.5 text-[11px] text-emerald-800 dark:text-emerald-200/80">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{t.privacyBadge}</span>
          </p>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {readingOutput ? (
          <ReadingResult
            language={language}
            markdown={readingOutput.markdown}
            modelUsed={readingOutput.modelUsed}
            topicLabel={readingOutput.topicLabel}
            question={readingOutput.question}
            items={readingOutput.items}
            onStartNewReading={handleStartNewReading}
          />
        ) : (
          <div className="space-y-8">
            {/* Hero Intro */}
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-serif text-2xl font-semibold tracking-wide text-[#8a5d10] sm:text-4xl dark:text-[#f3d98b]">
                {t.heroTitle}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {t.heroDesc}
              </p>
            </div>

            {/* Method Selector */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {METHOD_LIST.map((key) => {
                const meta = METHOD_META[key];
                const active = method === key;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleMethodChange(key)}
                    className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-[#b8923a] bg-gradient-to-br from-[#d4af37]/20 via-white to-indigo-50/90 shadow-[0_8px_28px_rgba(184,134,11,0.14)] dark:border-[#d4af37] dark:from-[#d4af37]/15 dark:via-[#18142b] dark:to-[#818cf8]/15 dark:shadow-[0_0_28px_rgba(212,175,55,0.16)]'
                        : 'border-[#b8923a]/20 bg-white/75 hover:border-[#b8923a]/50 hover:bg-white dark:border-white/10 dark:bg-[#12101f]/70 dark:hover:border-white/25 dark:hover:bg-[#161428]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-serif text-base font-semibold ${
                          active
                            ? 'text-[#7a5410] dark:text-[#f3d98b]'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {language === 'zh' ? meta.zhTitle : meta.enTitle}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          active
                            ? 'bg-[#d4af37]/25 text-[#7a5410] dark:text-[#f3d98b]'
                            : 'bg-amber-900/10 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                        }`}
                      >
                        {meta.badge}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                      {language === 'zh' ? meta.zhSubtitle : meta.enSubtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Context & Method Options Panel */}
            <section className="rounded-2xl border border-[#b8923a]/25 bg-white/80 p-5 shadow-[0_12px_36px_rgba(45,34,16,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#12101f]/75 dark:shadow-none">
              <div className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-[#9a6f14] uppercase dark:text-[#d4af37]">
                <Compass className="h-4 w-4" />
                <span>{t.setupHeading}</span>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Topic & Question */}
                <div className="space-y-4 lg:col-span-7">
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.topicLabel}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {TOPIC_OPTIONS.map((opt) => {
                        const selected = topicId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setTopicId(opt.id)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                              selected
                                ? 'border-[#b8923a] bg-[#d4af37]/20 text-[#7a5410] dark:border-[#d4af37] dark:text-[#f3d98b]'
                                : 'border-amber-900/15 bg-white/80 text-slate-700 hover:border-amber-900/35 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/25'
                            }`}
                          >
                            {language === 'zh' ? opt.zh : opt.en}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.questionLabel}
                    </label>
                    <input
                      type="text"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder={t.questionPlaceholder}
                      className="w-full rounded-xl border border-amber-900/15 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#9a6f14] dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#d4af37]/70 dark:focus:bg-white/10"
                    />
                  </div>
                </div>

                {/* Method Options & Profile Toggle */}
                <div className="flex flex-col justify-between space-y-4 lg:col-span-5">
                  {method !== 'iching' ? (
                    <div className="space-y-3">
                      {method === 'tarot' ? (
                        <div>
                          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                            <Layers className="h-3.5 w-3.5 text-indigo-600 dark:text-[#818cf8]" />
                            {t.tarotScopeLabel}
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handleTarotScopeChange('major')}
                              className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                                tarotScope === 'major'
                                  ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-[#818cf8] dark:bg-[#818cf8]/20 dark:text-indigo-100'
                                  : 'border-amber-900/15 bg-white/80 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-slate-200'
                              }`}
                            >
                              {t.tarotScopeMajor}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTarotScopeChange('full')}
                              className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                                tarotScope === 'full'
                                  ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-[#818cf8] dark:bg-[#818cf8]/20 dark:text-indigo-100'
                                  : 'border-amber-900/15 bg-white/80 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-slate-200'
                              }`}
                            >
                              {t.tarotScopeFull}
                            </button>
                          </div>
                        </div>
                      ) : null}

                      {method !== 'runes' ? (
                        <div>
                          <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                            {t.spreadTypeLabel}
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setSpreadType('time')}
                              className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                                spreadType === 'time'
                                  ? 'border-[#b8923a] bg-[#d4af37]/15 text-[#7a5410] dark:border-[#d4af37]/70 dark:text-[#f3d98b]'
                                  : 'border-amber-900/15 bg-white/80 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-slate-200'
                              }`}
                            >
                              {t.spreadTime}
                            </button>
                            <button
                              type="button"
                              onClick={() => setSpreadType('action')}
                              className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                                spreadType === 'action'
                                  ? 'border-[#b8923a] bg-[#d4af37]/15 text-[#7a5410] dark:border-[#d4af37]/70 dark:text-[#f3d98b]'
                                  : 'border-amber-900/15 bg-white/80 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-slate-200'
                              }`}
                            >
                              {t.spreadAction}
                            </button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="rounded-xl border border-amber-900/10 bg-amber-50/55 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                    <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={includeProfile}
                        onChange={(e) => setIncludeProfile(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-amber-900/30 bg-white accent-[#b8860b] dark:border-white/20 dark:bg-black/40 dark:accent-[#d4af37]"
                      />
                      <span>{t.includeProfileLabel}</span>
                    </label>
                    <p className="mt-1.5 pl-6 text-[11px] text-slate-600 dark:text-slate-400">
                      {hasAnyProfileInfo ? (
                        <>
                          {profile.nickname ? `${profile.nickname} · ` : ''}
                          {zodiac
                            ? language === 'zh'
                              ? `${zodiac.symbol} ${zodiac.zhName}`
                              : `${zodiac.symbol} ${zodiac.name}`
                            : profile.birthDate || profile.birthTime}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIsProfileOpen(true)}
                          className="text-left text-indigo-700 underline-offset-2 hover:underline dark:text-[#818cf8]"
                        >
                          {t.noProfileHint}
                        </button>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Interactive Divination Experience */}
            {method === 'iching' ? (
              <IChingToss
                language={language}
                reading={hexagramReading}
                onReadingChange={(next) => {
                  setHexagramReading(next);
                  setErrorMessage(null);
                }}
              />
            ) : (
              <CardRing3D
                key={`${method}-${method === 'tarot' ? tarotScope : 'default'}`}
                items={activeDeckItems}
                variant={method}
                supportsOrientation={method === 'tarot' || method === 'runes'}
                language={language}
                positions={spreadPositions}
                selectedCards={drawnCards}
                onSelectCard={handleSelectCard}
                onResetDraw={handleResetDraw}
              />
            )}

            {/* Reveal AI Reading CTA & Error Feedback */}
            <div className="flex flex-col items-center justify-center space-y-3 pt-2">
              {errorMessage ? (
                <div className="w-full max-w-xl rounded-xl border border-rose-500/35 bg-rose-50 px-4 py-3 text-center text-xs text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                  <span className="font-semibold">{t.readingErrorPrefix}</span> {errorMessage}
                </div>
              ) : null}

              <motion.button
                type="button"
                disabled={!isReadyToReveal || isLoading}
                onClick={handleRevealReading}
                animate={
                  isReadyToReveal && !isLoading
                    ? {
                        boxShadow: [
                          '0 0 20px rgba(212,175,55,0.28)',
                          '0 0 36px rgba(212,175,55,0.52)',
                          '0 0 20px rgba(212,175,55,0.28)',
                        ],
                      }
                    : {}
                }
                transition={{ duration: 2.2, repeat: Infinity }}
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#c89b2b] via-[#ebd07f] to-[#c89b2b] px-8 py-3.5 text-sm font-bold tracking-wide text-[#191204] shadow-xl transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40 dark:from-[#d4af37] dark:via-[#f3d98b] dark:to-[#d4af37] dark:text-[#09090f]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t.loadingReadingBtn}</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    <span>{t.revealReadingBtn}</span>
                    <Sparkles className="h-4 w-4" />
                  </>
                )}
              </motion.button>
            </div>
          </div>
        )}
      </main>

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        language={language}
        profile={profile}
        onProfileChange={(nextProfile) => {
          setProfile(nextProfile);
        }}
      />
    </div>
  );
}
