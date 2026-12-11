import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Coins,
  Crown,
  Flame,
  Home,
  Layers,
  RotateCcw,
  Skull,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { CARD_BY_ID, UPGRADE_CARDS } from '../game/cards';
import { ALL_FICHAS } from '../game/fichas';
import { CardRarity, RunSummary } from '../game/types';
import { CardIcon } from './CardIcon';
import { FichaToken } from './FichaToken';

interface GameOverModalProps {
  summary: RunSummary;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

const RARITY_RANK: Record<CardRarity, number> = {
  comum: 0,
  rara: 1,
  epica: 2,
  especial: 3,
};

const CARD_ORDER_RANK: Record<string, number> = Object.fromEntries(
  UPGRADE_CARDS.map((card, i) => [card.id, i])
);

const RARITY_TILE_STYLE: Record<
  CardRarity,
  {
    tile: string;
    icon: string;
    badge: string;
    label: string;
    labelColor: string;
  }
> = {
  comum: {
    tile: 'bg-sky-950/60 border-sky-500/45 hover:border-sky-300',
    icon: 'text-sky-300',
    badge: 'bg-sky-400 text-slate-950',
    label: 'Comum',
    labelColor: 'text-sky-300',
  },
  rara: {
    tile: 'bg-orange-950/60 border-orange-500/50 hover:border-orange-300',
    icon: 'text-orange-300',
    badge: 'bg-orange-400 text-slate-950',
    label: 'Rara',
    labelColor: 'text-orange-300',
  },
  epica: {
    tile: 'bg-purple-950/65 border-purple-500/55 hover:border-purple-300',
    icon: 'text-purple-300',
    badge: 'bg-purple-400 text-slate-950',
    label: 'Épica',
    labelColor: 'text-purple-300',
  },
  especial: {
    tile: 'bg-yellow-950/65 border-yellow-400/60 hover:border-yellow-300',
    icon: 'text-yellow-300',
    badge: 'bg-yellow-400 text-slate-950',
    label: 'Lendária',
    labelColor: 'text-yellow-300',
  },
};

interface AnimationSnapshot {
  activeStage: number; // 0..7, 99 = completed
  scorePct: number;
  wavePct: number;
  levelPct: number;
  killsPct: number;
  bossesPct: number;
  durationPct: number;
  baseCoinsPct: number;
  bonusPct: number;
}

const INITIAL_ANIM: AnimationSnapshot = {
  activeStage: 0,
  scorePct: 0,
  wavePct: 0,
  levelPct: 0,
  killsPct: 0,
  bossesPct: 0,
  durationPct: 0,
  baseCoinsPct: 0,
  bonusPct: 0,
};

const COMPLETED_ANIM: AnimationSnapshot = {
  activeStage: 99,
  scorePct: 1,
  wavePct: 1,
  levelPct: 1,
  killsPct: 1,
  bossesPct: 1,
  durationPct: 1,
  baseCoinsPct: 1,
  bonusPct: 1,
};

interface InspectedArsenalItem {
  title: string;
  subtitle: string;
  subtitleColor: string;
  description: string;
}

export function GameOverModal({
  summary,
  onPlayAgain,
  onMainMenu,
}: GameOverModalProps) {
  const [anim, setAnim] = useState<AnimationSnapshot>(INITIAL_ANIM);
  const [inspectedItem, setInspectedItem] =
    useState<InspectedArsenalItem | null>(null);

  const hasCoinMultiplier =
    summary.coinBonusPercent > 0 &&
    summary.coinsEarned > summary.baseCoinsEarned;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setAnim(COMPLETED_ANIM);
      return;
    }

    setAnim(INITIAL_ANIM);

    const stages: Array<{
      key: keyof Omit<AnimationSnapshot, 'activeStage'>;
      duration: number;
      pauseBefore?: number;
      hasCountValue: boolean;
      isMultiplierStage?: boolean;
    }> = [
      {
        key: 'scorePct',
        duration: summary.score > 0 ? 400 : 110,
        hasCountValue: summary.score > 0,
      },
      {
        key: 'wavePct',
        duration: 270,
        hasCountValue: summary.wave > 0,
      },
      {
        key: 'levelPct',
        duration: 250,
        hasCountValue: summary.level > 0,
      },
      {
        key: 'killsPct',
        duration: summary.kills > 0 ? 360 : 110,
        hasCountValue: summary.kills > 0,
      },
      {
        key: 'bossesPct',
        duration: summary.bossesDefeated > 0 ? 290 : 120,
        hasCountValue: summary.bossesDefeated > 0,
      },
      {
        key: 'durationPct',
        duration: summary.durationSeconds > 0 ? 330 : 120,
        hasCountValue: summary.durationSeconds > 0,
      },
      {
        key: 'baseCoinsPct',
        duration: summary.baseCoinsEarned > 0 ? 420 : 130,
        hasCountValue: summary.baseCoinsEarned > 0,
      },
    ];

    if (hasCoinMultiplier) {
      stages.push({
        key: 'bonusPct',
        duration: 540,
        pauseBefore: 190,
        hasCountValue: true,
        isMultiplierStage: true,
      });
    }

    let cursor = 0;
    const timeline = stages.map((stage, idx) => {
      const start = cursor + (stage.pauseBefore ?? 0);
      const end = start + stage.duration;
      cursor = end + 45;
      return { ...stage, idx, start, end };
    });
    const totalDuration = cursor;

    let rafId = 0;
    let startTime = 0;
    let lastTickAt = 0;
    let completedCount = 0;
    let multiplierSparkPlayed = false;
    let finishedAll = false;

    const step = (now: number) => {
      const elapsed = now - startTime;

      const next: AnimationSnapshot = {
        activeStage: 99,
        scorePct: 0,
        wavePct: 0,
        levelPct: 0,
        killsPct: 0,
        bossesPct: 0,
        durationPct: 0,
        baseCoinsPct: 0,
        bonusPct: hasCoinMultiplier ? 0 : 1,
      };

      let currentlyCounting = false;

      for (const item of timeline) {
        if (elapsed >= item.end) {
          next[item.key] = 1;
          if (completedCount <= item.idx) {
            completedCount = item.idx + 1;
            soundEngine.playStatStepDone(item.idx);
          }
        } else if (elapsed >= item.start) {
          const raw = Math.max(
            0,
            Math.min(1, (elapsed - item.start) / item.duration)
          );
          const eased = 1 - Math.pow(1 - raw, 3);
          next[item.key] = eased;
          next.activeStage = item.idx;
          currentlyCounting = item.hasCountValue;

          if (item.isMultiplierStage && !multiplierSparkPlayed) {
            multiplierSparkPlayed = true;
            soundEngine.playMultiplierSpark();
          }
        } else if (next.activeStage === 99) {
          next.activeStage = item.idx;
        }
      }

      if (currentlyCounting && now - lastTickAt >= 62) {
        lastTickAt = now;
        const overall = Math.min(1, elapsed / Math.max(1, totalDuration));
        soundEngine.playCountTick(overall);
      }

      setAnim(next);

      if (elapsed < totalDuration) {
        rafId = requestAnimationFrame(step);
      } else if (!finishedAll) {
        finishedAll = true;
        setAnim(COMPLETED_ANIM);
        soundEngine.playCountComplete(summary.isNewRecord);
      }
    };

    const startTimer = window.setTimeout(() => {
      startTime = performance.now();
      rafId = requestAnimationFrame(step);
    }, 150);

    return () => {
      window.clearTimeout(startTimer);
      cancelAnimationFrame(rafId);
    };
  }, [hasCoinMultiplier, summary]);

  const cardEntries = useMemo(() => {
    return Object.entries(summary.acquiredCards)
      .filter(([, count]) => count > 0)
      .map(([id, count]) => ({ card: CARD_BY_ID[id], count }))
      .filter((item): item is { card: NonNullable<typeof item.card>; count: number } =>
        Boolean(item.card)
      )
      .sort((a, b) => {
        const rDiff =
          RARITY_RANK[a.card.rarity] - RARITY_RANK[b.card.rarity];
        if (rDiff !== 0) return rDiff;
        return (
          (CARD_ORDER_RANK[a.card.id] ?? 999) -
          (CARD_ORDER_RANK[b.card.id] ?? 999)
        );
      });
  }, [summary.acquiredCards]);

  const totalCardCopies = useMemo(
    () => cardEntries.reduce((sum, item) => sum + item.count, 0),
    [cardEntries]
  );

  const unlockedFichas = useMemo(
    () => ALL_FICHAS.filter((f) => Boolean(summary.acquiredFichas?.[f.cardId])),
    [summary.acquiredFichas]
  );

  const animScore = Math.round(summary.score * anim.scorePct);
  const animWave =
    anim.activeStage === 0
      ? 0
      : Math.max(
          summary.wave > 0 ? 1 : 0,
          Math.round(summary.wave * anim.wavePct)
        );
  const animLevel =
    anim.activeStage < 2
      ? 0
      : Math.max(
          summary.level > 0 ? 1 : 0,
          Math.round(summary.level * anim.levelPct)
        );
  const animKills = Math.round(summary.kills * anim.killsPct);
  const animBosses = Math.round(summary.bossesDefeated * anim.bossesPct);
  const animDuration = Math.round(summary.durationSeconds * anim.durationPct);
  const mins = Math.floor(animDuration / 60);
  const secs = animDuration % 60;

  const baseCoinsStep = Math.round(summary.baseCoinsEarned * anim.baseCoinsPct);
  const bonusCoinsExtra = hasCoinMultiplier
    ? Math.round(
        (summary.coinsEarned - summary.baseCoinsEarned) * anim.bonusPct
      )
    : 0;
  const animCoinsEarned = baseCoinsStep + bonusCoinsExtra;
  const animBonusPercent = Math.round(
    summary.coinBonusPercent * anim.bonusPct
  );
  const startTotalCoins = Math.max(0, summary.totalCoins - summary.coinsEarned);
  const animTotalCoins = startTotalCoins + animCoinsEarned;
  const showMultiplierBadge =
    hasCoinMultiplier && (anim.activeStage >= 7 || anim.bonusPct > 0);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/84 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
    >
      <div
        className={`relative w-full max-w-4xl bg-slate-900/95 border rounded-2xl shadow-[0_28px_90px_rgba(2,6,23,0.92)] overflow-hidden my-auto ${
          summary.isNewRecord
            ? 'border-amber-400/45'
            : 'border-slate-700/80'
        }`}
      >
        {/* Top Atmospheric Rim & Ambient Radial Glow */}
        <div
          className={`h-[2px] w-full bg-gradient-to-r from-transparent ${
            summary.isNewRecord ? 'via-amber-400' : 'via-sky-400/80'
          } to-transparent`}
          aria-hidden="true"
        />
        <div
          className={`pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[540px] h-56 rounded-full blur-3xl ${
            summary.isNewRecord ? 'bg-amber-500/14' : 'bg-sky-500/10'
          }`}
          aria-hidden="true"
        />

        <div className="relative p-5 sm:p-7">
          {/* Header Row */}
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 mb-5 border-b border-slate-800/90">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-rose-400 font-semibold">
                  <Skull className="w-3.5 h-3.5" />
                  <span>Base Destruída</span>
                </span>
                {summary.isNewRecord && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
                      <Trophy className="w-3.5 h-3.5" />
                      <span>Novo Recorde Pessoal</span>
                    </span>
                  </>
                )}
              </div>

              <h2
                id="gameover-title"
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-50"
              >
                Fim de Jogo
              </h2>
            </div>

            {summary.isNewRecord ? (
              <div className="inline-flex items-center gap-2 self-start sm:self-end text-xs font-semibold text-amber-300">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>Melhor pontuação registrada</span>
              </div>
            ) : (
              <div className="text-xs font-mono-tabular text-slate-400 self-start sm:self-end">
                Onda {summary.wave} · Nível {summary.level}
              </div>
            )}
          </header>

          {/* Main 2-Column Debrief Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Column: Hero Score + Combat Ledger + Coins Reward */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {/* Focal Anchor: Score & Wave Reached */}
              <div className="rounded-xl bg-slate-950/85 border border-slate-800/90 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-0 items-center">
                <div
                  className={`sm:col-span-7 sm:pr-5 transition-opacity duration-200 ${
                    anim.activeStage === 0 ? 'opacity-100' : 'opacity-95'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 mb-1">
                    <Flame
                      className={`w-3.5 h-3.5 ${
                        summary.isNewRecord ? 'text-amber-400' : 'text-sky-400'
                      }`}
                    />
                    <span>Pontuação Final</span>
                  </div>
                  <div
                    className={`font-mono-tabular text-3xl sm:text-4xl font-extrabold tracking-tight transition-colors duration-200 ${
                      anim.activeStage === 0
                        ? 'text-sky-300'
                        : summary.isNewRecord
                          ? 'text-amber-300'
                          : 'text-slate-50'
                    }`}
                  >
                    {animScore.toLocaleString('pt-BR')}
                  </div>
                </div>

                <div className="sm:col-span-5 sm:pl-5 sm:border-l border-slate-800/90 flex sm:flex-col items-baseline sm:items-start justify-between">
                  <div className="text-xs font-medium text-slate-400 sm:mb-1">
                    Onda Alcançada
                  </div>
                  <div
                    className={`font-mono-tabular text-2xl sm:text-3xl font-extrabold transition-colors duration-200 ${
                      anim.activeStage === 1
                        ? 'text-sky-300'
                        : 'text-sky-400'
                    }`}
                  >
                    {animWave}
                  </div>
                </div>
              </div>

              {/* 4-Metric Combat Ledger (Hairline-divided grid, no cloned floating boxes) */}
              <div className="rounded-xl bg-slate-950/70 border border-slate-800/90 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800/80 overflow-hidden">
                <div
                  className={`p-3.5 transition-colors duration-200 ${
                    anim.activeStage === 2 ? 'bg-sky-500/12' : ''
                  }`}
                >
                  <div className="text-[11px] font-medium text-slate-400 mb-1">
                    Nível
                  </div>
                  <div
                    className={`font-mono-tabular text-xl font-bold ${
                      anim.activeStage === 2 ? 'text-sky-300' : 'text-slate-100'
                    }`}
                  >
                    {animLevel}
                  </div>
                </div>

                <div
                  className={`p-3.5 transition-colors duration-200 ${
                    anim.activeStage === 3 ? 'bg-sky-500/12' : ''
                  }`}
                >
                  <div className="text-[11px] font-medium text-slate-400 mb-1">
                    Abates
                  </div>
                  <div
                    className={`font-mono-tabular text-xl font-bold ${
                      anim.activeStage === 3 ? 'text-sky-300' : 'text-slate-100'
                    }`}
                  >
                    {animKills.toLocaleString('pt-BR')}
                  </div>
                </div>

                <div
                  className={`p-3.5 transition-colors duration-200 ${
                    anim.activeStage === 4 ? 'bg-purple-500/14' : ''
                  }`}
                >
                  <div className="text-[11px] font-medium text-slate-400 mb-1">
                    Chefes
                  </div>
                  <div
                    className={`font-mono-tabular text-xl font-bold ${
                      anim.activeStage === 4
                        ? 'text-purple-300'
                        : 'text-purple-400'
                    }`}
                  >
                    {animBosses}
                  </div>
                </div>

                <div
                  className={`p-3.5 transition-colors duration-200 ${
                    anim.activeStage === 5 ? 'bg-sky-500/12' : ''
                  }`}
                >
                  <div className="text-[11px] font-medium text-slate-400 mb-1">
                    Duração
                  </div>
                  <div
                    className={`font-mono-tabular text-xl font-bold ${
                      anim.activeStage === 5 ? 'text-sky-300' : 'text-slate-100'
                    }`}
                  >
                    {mins}:{String(secs).padStart(2, '0')}
                  </div>
                </div>
              </div>

              {/* Coins Earned Showcase */}
              <div
                className={`mt-auto rounded-xl bg-slate-950/90 px-4 py-3.5 border transition-all duration-200 flex items-center justify-between gap-4 ${
                  anim.activeStage === 6 || anim.activeStage === 7
                    ? 'border-amber-400/85 shadow-[0_0_28px_rgba(250,204,21,0.2)]'
                    : 'border-amber-500/35'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/12 border border-amber-400/35 flex items-center justify-center shrink-0">
                    <Coins className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-slate-400">
                      Moedas ganhas na partida
                    </div>
                    <div className="flex items-baseline flex-wrap gap-2">
                      <span className="font-mono-tabular text-lg sm:text-xl font-extrabold text-amber-300">
                        +{animCoinsEarned.toLocaleString('pt-BR')}
                      </span>
                      {showMultiplierBadge && (
                        <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-bold text-amber-200/95 animate-tab-in">
                          <Sparkles className="w-3 h-3 text-amber-400" />+
                          {animBonusPercent}% bônus
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 pl-3 border-l border-slate-800/80">
                  <div className="text-[11px] text-slate-400">Saldo total</div>
                  <div className="font-mono-tabular text-base font-bold text-slate-100">
                    {animTotalCoins.toLocaleString('pt-BR')}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Run Arsenal (Cards & Unlocked Fichas) */}
            <aside className="lg:col-span-5 flex flex-col rounded-xl bg-slate-950/75 border border-slate-800/90 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-sky-400" />
                  <h3 className="font-display text-sm font-bold text-slate-100">
                    Cartas Equipadas
                  </h3>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-slate-400">
                  {totalCardCopies}{' '}
                  {totalCardCopies === 1 ? 'carta' : 'cartas'}
                </span>
              </div>

              {cardEntries.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-center py-6 text-xs text-slate-500">
                  Nenhuma carta coletada nesta partida.
                </div>
              ) : (
                <div className="max-h-44 overflow-y-auto pr-1 pt-1 pb-2 flex flex-wrap gap-2.5 content-start">
                  {cardEntries.map(({ card, count }) => {
                    const style = RARITY_TILE_STYLE[card.rarity];
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onMouseEnter={() =>
                          setInspectedItem({
                            title: `${card.name}${count > 1 ? ` (×${count})` : ''}`,
                            subtitle: style.label,
                            subtitleColor: style.labelColor,
                            description: card.description,
                          })
                        }
                        onFocus={() =>
                          setInspectedItem({
                            title: `${card.name}${count > 1 ? ` (×${count})` : ''}`,
                            subtitle: style.label,
                            subtitleColor: style.labelColor,
                            description: card.description,
                          })
                        }
                        onMouseLeave={() => setInspectedItem(null)}
                        onBlur={() => setInspectedItem(null)}
                        aria-label={`${card.name} (${count}x): ${card.description}`}
                        className={`relative w-11 h-11 rounded-lg border ${style.tile} flex items-center justify-center transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-default`}
                      >
                        <CardIcon
                          icon={card.icon}
                          className={`w-5 h-5 ${style.icon}`}
                        />
                        <span
                          className={`absolute -bottom-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded text-[10px] font-mono-tabular font-extrabold flex items-center justify-center border border-slate-950 ${style.badge}`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Unlocked Fichas Section */}
              {unlockedFichas.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-800/80">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-amber-400" />
                      <span className="font-display text-xs font-bold text-amber-200">
                        Fichas Desbloqueadas
                      </span>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-slate-400">
                      {unlockedFichas.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {unlockedFichas.map((ficha) => {
                      const isEpic = ficha.rarity === 'epica';
                      const isRare = ficha.rarity === 'rara';
                      const rarityLabel = isEpic
                        ? 'Ficha Épica'
                        : isRare
                          ? 'Ficha Rara'
                          : 'Ficha Comum';
                      const subtitleColor = isEpic
                        ? 'text-purple-300'
                        : isRare
                          ? 'text-orange-300'
                          : 'text-sky-300';
                      const displayName = ficha.name.replace(/^Ficha:\s*/, '');
                      return (
                        <button
                          key={ficha.cardId}
                          type="button"
                          onMouseEnter={() =>
                            setInspectedItem({
                              title: displayName,
                              subtitle: rarityLabel,
                              subtitleColor,
                              description: ficha.description,
                            })
                          }
                          onFocus={() =>
                            setInspectedItem({
                              title: displayName,
                              subtitle: rarityLabel,
                              subtitleColor,
                              description: ficha.description,
                            })
                          }
                          onMouseLeave={() => setInspectedItem(null)}
                          onBlur={() => setInspectedItem(null)}
                          aria-label={`${displayName}: ${ficha.description}`}
                          className="rounded-full transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-default"
                        >
                          <FichaToken
                            icon={ficha.icon}
                            rarity={ficha.rarity}
                            size="xs"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Non-clipping Arsenal Inspector Strip */}
              {(cardEntries.length > 0 || unlockedFichas.length > 0) && (
                <div className="mt-auto pt-3 border-t border-slate-800/80 min-h-[54px] flex flex-col justify-center">
                  {inspectedItem ? (
                    <div className="text-left">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-display font-bold text-slate-100 truncate">
                          {inspectedItem.title}
                        </span>
                        <span
                          className={`font-mono-tabular text-[11px] font-semibold shrink-0 ${inspectedItem.subtitleColor}`}
                        >
                          {inspectedItem.subtitle}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug mt-0.5 line-clamp-2">
                        {inspectedItem.description}
                      </p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 text-center">
                      Passe o mouse sobre uma carta ou ficha para ver os detalhes.
                    </p>
                  )}
                </div>
              )}
            </aside>
          </div>

          {/* Action Footer */}
          <footer className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-5 mt-5 border-t border-slate-800/90">
            <button
              type="button"
              onClick={onMainMenu}
              className="flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 text-slate-200 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>Menu Principal</span>
            </button>

            <button
              type="button"
              onClick={onPlayAgain}
              className="flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-[0_6px_24px_rgba(56,189,248,0.28)] transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Jogar Novamente</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
