'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, Shuffle, Sparkles } from 'lucide-react';
import { Language, UI_COPY } from '@/lib/i18n';

export interface RingCardItem {
  id: string;
  number?: number;
  name: string;
  zhName: string;
  symbol: string;
  keywords: string[];
  zhKeywords: string[];
  uprightMeaning: string;
  reversedMeaning?: string;
  zhUprightMeaning: string;
  zhReversedMeaning?: string;
  subtitle?: string;
}

export interface DrawnRingCard {
  item: RingCardItem;
  orientation?: 'upright' | 'reversed';
  positionIndex: number;
}

type ShuffleStage = 'ready' | 'gathering' | 'riffling' | 'expanding';

interface DeckEntry {
  item: RingCardItem;
  orientation?: 'upright' | 'reversed';
}

interface CardRing3DProps {
  items: RingCardItem[];
  variant: 'tarot' | 'lenormand' | 'runes';
  supportsOrientation: boolean;
  language: Language;
  positions: [string, string, string];
  selectedCards: DrawnRingCard[];
  onSelectCard: (drawn: DrawnRingCard) => void;
  onResetDraw: () => void;
}

function shuffleWithOrientation(
  source: RingCardItem[],
  supportsOrientation: boolean
): DeckEntry[] {
  const copy = [...source];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.map((item) => ({
    item,
    orientation: supportsOrientation
      ? Math.random() < 0.5
        ? 'upright'
        : 'reversed'
      : undefined,
  }));
}

function normalizeDeg(deg: number): number {
  let d = (((deg + 180) % 360) + 360) % 360 - 180;
  if (d === -180) d = 180;
  return d;
}

export default function CardRing3D({
  items,
  variant,
  supportsOrientation,
  language,
  positions,
  selectedCards,
  onSelectCard,
  onResetDraw,
}: CardRing3DProps) {
  const t = UI_COPY[language];
  const [viewportWidth, setViewportWidth] = useState(1024);
  const [stage, setStage] = useState<ShuffleStage>('ready');
  const [deck, setDeck] = useState<DeckEntry[]>(() =>
    items.map((item) => ({
      item,
      orientation: supportsOrientation ? 'upright' : undefined,
    }))
  );

  const stageTimersRef = useRef<number[]>([]);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const cardElsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const stageBoxRef = useRef<HTMLDivElement | null>(null);

  const rotationRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragLastXRef = useRef(0);
  const dragTravelRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);

  const drawnIds = useMemo(
    () => new Set(selectedCards.map((c) => c.item.id)),
    [selectedCards]
  );
  const drawnIdsRef = useRef(drawnIds);

  useEffect(() => {
    drawnIdsRef.current = drawnIds;
  }, [drawnIds]);

  const isSelectionFull = selectedCards.length >= 3;
  const total = deck.length;
  const stepAngle = total > 0 ? 360 / total : 15;

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const isMobile = viewportWidth < 768;

  const { cardWidth, cardHeight, radius } = useMemo(() => {
    const n = Math.max(total, 1);
    let w = isMobile ? 76 : 102;
    let h = isMobile ? 118 : 154;
    let spacing = isMobile ? 84 : 114;

    if (variant === 'runes') {
      w = isMobile ? 74 : 96;
      h = isMobile ? 104 : 134;
      spacing = isMobile ? 82 : 108;
    } else if (n > 50) {
      w = isMobile ? 68 : 84;
      h = isMobile ? 106 : 132;
      spacing = isMobile ? 42 : 52;
    } else if (n >= 32) {
      w = isMobile ? 72 : 92;
      h = isMobile ? 112 : 140;
      spacing = isMobile ? 72 : 94;
    }

    const r = Math.round(Math.max(240, (n * spacing) / (2 * Math.PI)));
    return { cardWidth: w, cardHeight: h, radius: r };
  }, [isMobile, total, variant]);

  const applyCardVisuals = useCallback(
    (currentRot: number) => {
      if (ringRef.current) {
        ringRef.current.style.transform =
          stage === 'gathering' || stage === 'riffling'
            ? 'translateZ(0px) rotateY(0deg)'
            : `translateZ(${-radius}px) rotateY(${currentRot}deg)`;
      }

      const n = deck.length;
      if (n === 0) return;
      const step = 360 / n;
      const drawn = drawnIdsRef.current;

      for (let i = 0; i < n; i += 1) {
        const el = cardElsRef.current[i];
        if (!el) continue;

        const isDrawn = drawn.has(deck[i].item.id);
        if (stage !== 'ready') {
          el.style.opacity = isDrawn ? '0' : '1';
          el.style.pointerEvents = 'none';
          continue;
        }

        if (isDrawn) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const rel = normalizeDeg(step * i + currentRot);
        const absRel = Math.abs(rel);

        if (absRel > 94) {
          el.style.opacity = '0.07';
          el.style.pointerEvents = 'none';
        } else {
          const opacity = Math.max(0.32, 1 - absRel / 118);
          el.style.opacity = opacity.toFixed(3);
          el.style.pointerEvents = 'auto';
        }
      }
    },
    [deck, radius, stage]
  );

  const clearStageTimers = useCallback(() => {
    for (const id of stageTimersRef.current) {
      window.clearTimeout(id);
    }
    stageTimersRef.current = [];
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      rotationRef.current = 0;
      velocityRef.current = 0;
      setDeck(shuffleWithOrientation(items, supportsOrientation));
      setStage('ready');
    }, 0);

    return () => {
      window.clearTimeout(timer);
      clearStageTimers();
    };
  }, [items, supportsOrientation, clearStageTimers]);

  useEffect(() => {
    applyCardVisuals(rotationRef.current);
  }, [applyCardVisuals, selectedCards]);

  const startInertiaLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const tick = () => {
      if (!isDraggingRef.current && Math.abs(velocityRef.current) > 0.035) {
        rotationRef.current += velocityRef.current;
        velocityRef.current *= 0.93;
        applyCardVisuals(rotationRef.current);
        rafIdRef.current = window.requestAnimationFrame(tick);
      } else {
        velocityRef.current = 0;
        rafIdRef.current = null;
      }
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [applyCardVisuals]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const box = stageBoxRef.current;
    if (!box) return;

    const handleWheel = (e: WheelEvent) => {
      if (stage !== 'ready') return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      velocityRef.current += -delta * 0.032;
      velocityRef.current = Math.max(-14, Math.min(14, velocityRef.current));
      startInertiaLoop();
    };

    box.addEventListener('wheel', handleWheel, { passive: false });
    return () => box.removeEventListener('wheel', handleWheel);
  }, [stage, startInertiaLoop]);

  const spinBySteps = (steps: number) => {
    if (stage !== 'ready') return;
    velocityRef.current += steps * stepAngle * 0.16;
    startInertiaLoop();
  };

  const triggerShuffle = () => {
    if (stage !== 'ready') return;
    clearStageTimers();
    if (selectedCards.length > 0) {
      onResetDraw();
    }
    velocityRef.current = 0;
    setStage('gathering');

    const t1 = window.setTimeout(() => {
      setDeck(shuffleWithOrientation(items, supportsOrientation));
      rotationRef.current = 0;
      setStage('riffling');
    }, 260);

    const t2 = window.setTimeout(() => {
      setStage('expanding');
    }, 820);

    const t3 = window.setTimeout(() => {
      setStage('ready');
    }, 1260);

    stageTimersRef.current = [t1, t2, t3];
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'ready') return;
    isDraggingRef.current = true;
    velocityRef.current = 0;
    dragLastXRef.current = e.clientX;
    dragTravelRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || stage !== 'ready') return;
    const dx = e.clientX - dragLastXRef.current;
    dragLastXRef.current = e.clientX;
    dragTravelRef.current += Math.abs(dx);

    const sensitivity = isMobile ? 0.28 : 0.2;
    const deltaDeg = dx * sensitivity;
    rotationRef.current += deltaDeg;
    velocityRef.current = deltaDeg * 0.85;
    applyCardVisuals(rotationRef.current);
  };

  const handlePointerUpOrCancel = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (Math.abs(velocityRef.current) > 0.08) {
      startInertiaLoop();
    }
  };

  const handleCardClick = (entry: DeckEntry) => {
    if (stage !== 'ready' || isSelectionFull) return;
    if (dragTravelRef.current > 8) return;
    if (drawnIds.has(entry.item.id)) return;

    onSelectCard({
      item: entry.item,
      orientation: entry.orientation,
      positionIndex: selectedCards.length,
    });
  };

  const getCardTransform = (idx: number): string => {
    const baseAngle = stepAngle * idx;
    const isDrawn = drawnIds.has(deck[idx]?.item.id);

    if (stage === 'gathering') {
      const stackOffset = (idx - total / 2) * 0.35;
      return `translateX(${stackOffset}px) translateY(0px) translateZ(${idx * 0.25}px) rotateY(0deg) scale(0.92)`;
    }

    if (stage === 'riffling') {
      const fanWidth = isMobile ? 130 : 240;
      const normalized = total > 1 ? (idx / (total - 1)) * 2 - 1 : 0;
      const tx = Math.sin(normalized * Math.PI * 1.5) * fanWidth;
      const ty = Math.cos(idx * 0.55) * 20;
      const tz = Math.cos(normalized * Math.PI) * 90;
      const rz = normalized * 18;
      const ry = idx * 14;
      return `translateX(${tx.toFixed(1)}px) translateY(${ty.toFixed(1)}px) translateZ(${tz.toFixed(1)}px) rotateZ(${rz.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(0.95)`;
    }

    if (isDrawn) {
      return `rotateY(${baseAngle}deg) translateZ(${radius}px) translateY(-48px) scale(0.86)`;
    }

    return `rotateY(${baseAngle}deg) translateZ(${radius}px)`;
  };

  return (
    <div className="space-y-6">
      {/* Selected Spread Slots (3 Cards / Runes) */}
      <div className="rounded-2xl border border-[#b8923a]/25 bg-white/80 p-4 shadow-[0_12px_36px_rgba(45,34,16,0.06)] backdrop-blur-md sm:p-5 dark:border-white/10 dark:bg-[#12101f]/75 dark:shadow-none">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-[#8a5d10] uppercase dark:text-[#f3d98b]">
            <Sparkles className="h-3.5 w-3.5 text-[#9a6f14] dark:text-[#d4af37]" />
            <span>
              {t.selectedSpreadHeading} ({selectedCards.length}/3)
            </span>
          </div>

          {selectedCards.length > 0 ? (
            <button
              type="button"
              onClick={onResetDraw}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-900/15 bg-amber-50/70 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#9a6f14] hover:text-slate-950 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:border-[#d4af37]/50 dark:hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              {t.resetSpread}
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {positions.map((posLabel, slotIdx) => {
            const drawn = selectedCards[slotIdx];
            const isReversed = drawn?.orientation === 'reversed';

            return (
              <div
                key={`${posLabel}-${slotIdx}`}
                className="relative min-h-42 rounded-xl border border-dashed border-amber-900/20 bg-amber-50/45 p-3 dark:border-white/15 dark:bg-white/2"
                style={{ perspective: '1000px' }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-wider text-indigo-700 uppercase dark:text-[#818cf8]">
                    {slotIdx + 1}. {posLabel}
                  </span>
                  {drawn?.orientation ? (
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

                {drawn ? (
                  <motion.div
                    key={drawn.item.id}
                    initial={{ opacity: 0, y: 28, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="h-29.5 w-full"
                    style={{ perspective: '1000px' }}
                  >
                    <motion.div
                      initial={{ rotateY: 0 }}
                      animate={{ rotateY: 180 }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      className="relative h-full w-full"
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      <div
                        className="absolute inset-0 flex items-center justify-center rounded-xl border border-[#d4af37]/60 bg-linear-to-br from-[#231d45] via-[#171330] to-[#231b40]"
                        style={{ backfaceVisibility: 'hidden' }}
                      >
                        <span className="text-2xl text-[#f3d98b]">✦</span>
                      </div>

                      <div
                        className={`absolute inset-0 flex flex-col justify-between rounded-xl border p-3 shadow-sm dark:shadow-none ${
                          variant === 'runes'
                            ? 'border-indigo-300/70 bg-linear-to-br from-[#f8f9fc] to-[#eaeef7] dark:border-indigo-400/35 dark:bg-linear-to-br dark:from-[#191b2a] dark:to-[#0f101a]'
                            : 'border-[#b8923a]/45 bg-linear-to-br from-[#fffdf9] via-[#fbf5e7] to-[#f2e7ce] dark:border-[#d4af37]/45 dark:bg-linear-to-br dark:from-[#1c1733] dark:via-[#131024] dark:to-[#0c0a16]'
                        }`}
                        style={{
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                      >
                        <div className="flex items-start gap-2.5">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#b8923a]/30 bg-amber-100/70 text-xl transition-transform dark:border-[#d4af37]/30 dark:bg-black/30 ${
                              isReversed ? 'rotate-180' : ''
                            }`}
                          >
                            {drawn.item.symbol}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-serif text-sm font-semibold text-[#7a5410] dark:text-[#f3d98b]">
                              {language === 'zh' ? drawn.item.zhName : drawn.item.name}
                            </div>
                            <div className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                              {language === 'zh' ? drawn.item.name : drawn.item.zhName}
                              {drawn.item.subtitle ? ` · ${drawn.item.subtitle}` : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {(language === 'zh'
                            ? drawn.item.zhKeywords
                            : drawn.item.keywords
                          )
                            .slice(0, 3)
                            .map((kw) => (
                              <span
                                key={kw}
                                className="rounded border border-amber-900/10 bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:border-transparent dark:bg-white/10 dark:font-normal dark:text-slate-200"
                              >
                                {kw}
                              </span>
                            ))}
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                ) : (
                  <div className="flex h-29.5 flex-col items-center justify-center rounded-xl border border-amber-900/10 bg-white/55 text-center dark:border-white/5 dark:bg-black/20">
                    <span className="text-lg text-[#b8923a]/55 dark:text-slate-600">✧</span>
                    <span className="mt-1 text-xs text-slate-500">{t.slotEmpty}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Shuffle + Ring Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={triggerShuffle}
          disabled={stage !== 'ready'}
          className="inline-flex items-center gap-2 rounded-full border border-[#b8923a]/55 bg-linear-to-r from-[#d4af37]/25 via-[#f3d98b]/30 to-[#818cf8]/20 px-5 py-2.5 text-xs font-semibold tracking-wide text-[#7a5410] shadow-[0_6px_20px_rgba(184,134,11,0.14)] transition hover:border-[#9a6f14] hover:shadow-[0_6px_24px_rgba(184,134,11,0.24)] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#d4af37]/50 dark:from-[#d4af37]/20 dark:via-[#f3d98b]/15 dark:to-[#818cf8]/20 dark:text-[#f3d98b] dark:shadow-[0_0_24px_rgba(212,175,55,0.18)] dark:hover:border-[#f3d98b] dark:hover:shadow-[0_0_30px_rgba(212,175,55,0.3)]"
        >
          <Shuffle className={`h-4 w-4 ${stage !== 'ready' ? 'animate-spin' : ''}`} />
          <span>{stage !== 'ready' ? t.shufflingLabel : t.shuffleBtn}</span>
        </button>

        <p className="text-xs text-slate-600 dark:text-slate-400">{t.dragHint}</p>
      </div>

      {/* 3D Circular Carousel Stage */}
      <div
        ref={stageBoxRef}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') spinBySteps(1.5);
          if (e.key === 'ArrowRight') spinBySteps(-1.5);
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onPointerLeave={handlePointerUpOrCancel}
        className="relative flex h-57.5 w-full cursor-grab select-none items-center justify-center overflow-hidden rounded-2xl border border-[#b8923a]/30 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.16)_0%,rgba(245,238,224,0.92)_58%,rgba(232,222,202,0.98)_100%)] outline-none focus-visible:ring-1 focus-visible:ring-[#d4af37]/60 active:cursor-grabbing sm:h-67.5 dark:border-white/10 dark:bg-[radial-gradient(ellipse_at_center,rgba(129,140,248,0.14)_0%,rgba(18,16,31,0.85)_58%,rgba(9,9,15,0.96)_100%)]"
        style={{
          perspective: isMobile ? '950px' : '1250px',
          touchAction: 'pan-y',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-45 w-[82%] max-w-170 rounded-full border border-[#9a6f14]/20 shadow-[0_0_50px_rgba(184,134,11,0.12)] dark:border-[#d4af37]/15 dark:shadow-[0_0_60px_rgba(212,175,55,0.08)]"
          style={{ transform: 'rotateX(76deg) translateY(58px)' }}
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            spinBySteps(2);
          }}
          aria-label="Rotate Left"
          className="absolute left-2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-amber-900/20 bg-white/90 text-slate-700 shadow-sm backdrop-blur-sm transition hover:border-[#9a6f14] hover:text-[#8a5d10] sm:left-4 dark:border-white/15 dark:bg-[#09090f]/80 dark:text-slate-200 dark:shadow-none dark:hover:border-[#d4af37] dark:hover:text-[#f3d98b]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            spinBySteps(-2);
          }}
          aria-label="Rotate Right"
          className="absolute right-2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-amber-900/20 bg-white/90 text-slate-700 shadow-sm backdrop-blur-sm transition hover:border-[#9a6f14] hover:text-[#8a5d10] sm:right-4 dark:border-white/15 dark:bg-[#09090f]/80 dark:text-slate-200 dark:shadow-none dark:hover:border-[#d4af37] dark:hover:text-[#f3d98b]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div
          ref={ringRef}
          className="relative flex items-center justify-center"
          style={{
            width: `${cardWidth}px`,
            height: `${cardHeight}px`,
            transformStyle: 'preserve-3d',
            transition:
              stage === 'ready'
                ? 'none'
                : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {deck.map((entry, idx) => {
            const isDrawn = drawnIds.has(entry.item.id);
            const transform = getCardTransform(idx);

            return (
              <button
                key={entry.item.id}
                ref={(el) => {
                  cardElsRef.current[idx] = el;
                }}
                type="button"
                disabled={isDrawn || isSelectionFull || stage !== 'ready'}
                onClick={() => handleCardClick(entry)}
                aria-label={`${entry.item.name} (${idx + 1})`}
                className={`group absolute inset-0 flex flex-col items-center justify-center rounded-xl transition-[transform,box-shadow,border-color] duration-300 ${
                  variant === 'runes'
                    ? 'border border-indigo-300/60 bg-linear-to-b from-[#2f3452] via-[#22253c] to-[#161829] shadow-[0_10px_24px_rgba(25,20,40,0.35)] hover:border-[#f3d98b] hover:shadow-[0_0_22px_rgba(99,102,241,0.45)] dark:border-indigo-300/35 dark:from-[#1e2136] dark:via-[#131524] dark:to-[#0b0c14] dark:shadow-[0_10px_28px_rgba(0,0,0,0.65)] dark:hover:shadow-[0_0_24px_rgba(129,140,248,0.45)]'
                    : variant === 'lenormand'
                      ? 'border border-[#d4af37]/70 bg-linear-to-b from-[#2b2248] via-[#1c1632] to-[#120e24] shadow-[0_10px_24px_rgba(30,22,10,0.32)] hover:border-[#f3d98b] hover:shadow-[0_0_24px_rgba(212,175,55,0.45)] dark:border-[#d4af37]/45 dark:from-[#201933] dark:via-[#130f22] dark:to-[#0a0814] dark:shadow-[0_10px_28px_rgba(0,0,0,0.65)]'
                      : 'border border-[#d4af37]/70 bg-linear-to-b from-[#241d4a] via-[#181333] to-[#100c22] shadow-[0_10px_24px_rgba(30,22,10,0.35)] hover:border-[#f3d98b] hover:shadow-[0_0_26px_rgba(212,175,55,0.5)] dark:border-[#d4af37]/45 dark:from-[#1a1535] dark:via-[#110e24] dark:to-[#090814] dark:shadow-[0_10px_28px_rgba(0,0,0,0.7)]'
                }`}
                style={{
                  transform,
                  backfaceVisibility: 'hidden',
                  transitionDuration:
                    stage === 'gathering'
                      ? '240ms'
                      : stage === 'riffling'
                        ? '420ms'
                        : '440ms',
                }}
              >
                <div className="pointer-events-none relative flex h-[86%] w-[84%] flex-col items-center justify-center rounded-lg border border-[#d4af37]/35">
                  {variant === 'runes' ? (
                    <svg
                      viewBox="0 0 64 88"
                      className="h-full w-full p-1.5 text-indigo-200/80 transition-colors group-hover:text-[#f3d98b]"
                      fill="none"
                    >
                      <rect
                        x="4"
                        y="4"
                        width="56"
                        height="80"
                        rx="8"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeDasharray="3 2"
                      />
                      <circle cx="32" cy="44" r="16" stroke="currentColor" strokeWidth="1.3" />
                      <path
                        d="M32 20V68M20 34L44 54M44 34L20 54"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : variant === 'lenormand' ? (
                    <svg
                      viewBox="0 0 64 96"
                      className="h-full w-full p-1.5 text-[#ebd07f]/85 transition-colors group-hover:text-[#f3d98b]"
                      fill="none"
                    >
                      <rect x="4" y="4" width="56" height="88" rx="6" stroke="currentColor" strokeWidth="1.2" />
                      <circle cx="32" cy="48" r="15" stroke="currentColor" strokeWidth="1.2" />
                      <polygon
                        points="32,22 44,48 32,74 20,48"
                        stroke="currentColor"
                        strokeWidth="1.1"
                      />
                      <circle cx="32" cy="48" r="3" fill="currentColor" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 64 96"
                      className="h-full w-full p-1.5 text-[#ebd07f]/85 transition-colors group-hover:text-[#f3d98b]"
                      fill="none"
                    >
                      <rect x="4" y="4" width="56" height="88" rx="5" stroke="currentColor" strokeWidth="1.2" />
                      <circle cx="32" cy="48" r="17" stroke="currentColor" strokeWidth="1.2" />
                      <circle cx="32" cy="48" r="7" stroke="currentColor" strokeWidth="1" />
                      <path
                        d="M32 14V82M14 48H50M20 26L44 70M44 26L20 70"
                        stroke="currentColor"
                        strokeWidth="0.9"
                        strokeOpacity="0.7"
                      />
                      <circle cx="32" cy="14" r="2" fill="currentColor" />
                      <circle cx="32" cy="82" r="2" fill="currentColor" />
                    </svg>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
