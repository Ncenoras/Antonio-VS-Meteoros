import { useEffect, useState } from 'react';
import { Award, Coins, Home, RotateCcw, Skull, Trophy } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { CARD_BY_ID, UPGRADE_CARDS } from '../game/cards';
import { ALL_FICHAS } from '../game/fichas';
import { CardRarity, RunSummary } from '../game/types';
import { CardIcon } from './CardIcon';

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

export function GameOverModal({
  summary,
  onPlayAgain,
  onMainMenu,
}: GameOverModalProps) {
  const [anim, setAnim] = useState<AnimationSnapshot>(INITIAL_ANIM);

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

    // Build timeline offsets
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

  const cardEntries = Object.entries(summary.acquiredCards).sort(
    ([idA], [idB]) => {
      const cA = CARD_BY_ID[idA];
      const cB = CARD_BY_ID[idB];
      if (!cA || !cB) return 0;
      const rDiff = RARITY_RANK[cA.rarity] - RARITY_RANK[cB.rarity];
      if (rDiff !== 0) return rDiff;
      return (CARD_ORDER_RANK[idA] ?? 999) - (CARD_ORDER_RANK[idB] ?? 999);
    }
  );
  const unlockedFichas = ALL_FICHAS.filter((f) =>
    Boolean(summary.acquiredFichas?.[f.cardId])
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
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/82 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-7 shadow-2xl">
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-rose-400">
            <Skull className="w-4 h-4" />
            <span>Base destruída</span>
          </span>
          {summary.isNewRecord && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
              <Trophy className="w-4 h-4" />
              <span>Novo Recorde</span>
            </span>
          )}
        </div>

        <h2 className="text-3xl font-extrabold text-slate-50 mb-4">
          Fim de Jogo
        </h2>

        {/* Coins Earned Banner */}
        <div
          className={`flex items-center justify-between gap-3 bg-slate-950 rounded-xl px-4 py-3 mb-5 border transition-all duration-200 ${
            anim.activeStage === 6 || anim.activeStage === 7
              ? 'border-amber-400 shadow-[0_0_24px_rgba(250,204,21,0.22)] scale-[1.015]'
              : 'border-amber-500/40'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Coins className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs text-slate-400">
                Moedas ganhas na partida
              </div>
              <div className="flex items-center flex-wrap gap-2">
                <span className="font-mono-tabular text-base font-bold text-amber-300">
                  +{animCoinsEarned.toLocaleString('pt-BR')} moedas
                </span>
                {showMultiplierBadge && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/55 text-amber-300 font-mono-tabular text-xs font-extrabold animate-tab-in">
                    +{animBonusPercent}%
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs text-slate-400">Saldo total</div>
            <div className="font-mono-tabular text-sm font-bold text-slate-100">
              {animTotalCoins.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        {/* Summary Stats (Sequential 1-by-1 count up) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <div
            className={`bg-slate-950/75 border rounded-xl p-3 transition-all duration-200 ${
              anim.activeStage === 0
                ? 'border-sky-400/75 shadow-[0_0_16px_rgba(56,189,248,0.18)] scale-[1.02]'
                : 'border-slate-800'
            }`}
          >
            <div className="text-xs text-slate-400 mb-0.5">Pontuação</div>
            <div className="font-mono-tabular text-lg font-bold text-slate-100">
              {animScore.toLocaleString('pt-BR')}
            </div>
          </div>

          <div
            className={`bg-slate-950/75 border rounded-xl p-3 transition-all duration-200 ${
              anim.activeStage === 1
                ? 'border-sky-400/75 shadow-[0_0_16px_rgba(56,189,248,0.18)] scale-[1.02]'
                : 'border-slate-800'
            }`}
          >
            <div className="text-xs text-slate-400 mb-0.5">Onda Alcançada</div>
            <div className="font-mono-tabular text-lg font-bold text-sky-400">
              {animWave}
            </div>
          </div>

          <div
            className={`bg-slate-950/75 border rounded-xl p-3 transition-all duration-200 ${
              anim.activeStage === 2
                ? 'border-sky-400/75 shadow-[0_0_16px_rgba(56,189,248,0.18)] scale-[1.02]'
                : 'border-slate-800'
            }`}
          >
            <div className="text-xs text-slate-400 mb-0.5">Nível</div>
            <div className="font-mono-tabular text-lg font-bold text-slate-100">
              {animLevel}
            </div>
          </div>

          <div
            className={`bg-slate-950/75 border rounded-xl p-3 transition-all duration-200 ${
              anim.activeStage === 3
                ? 'border-sky-400/75 shadow-[0_0_16px_rgba(56,189,248,0.18)] scale-[1.02]'
                : 'border-slate-800'
            }`}
          >
            <div className="text-xs text-slate-400 mb-0.5">Abates</div>
            <div className="font-mono-tabular text-lg font-bold text-slate-100">
              {animKills.toLocaleString('pt-BR')}
            </div>
          </div>

          <div
            className={`bg-slate-950/75 border rounded-xl p-3 transition-all duration-200 ${
              anim.activeStage === 4
                ? 'border-purple-400/75 shadow-[0_0_16px_rgba(192,132,252,0.2)] scale-[1.02]'
                : 'border-slate-800'
            }`}
          >
            <div className="text-xs text-slate-400 mb-0.5">
              Chefes Derrotados
            </div>
            <div className="font-mono-tabular text-lg font-bold text-purple-400">
              {animBosses}
            </div>
          </div>

          <div
            className={`bg-slate-950/75 border rounded-xl p-3 transition-all duration-200 ${
              anim.activeStage === 5
                ? 'border-sky-400/75 shadow-[0_0_16px_rgba(56,189,248,0.18)] scale-[1.02]'
                : 'border-slate-800'
            }`}
          >
            <div className="text-xs text-slate-400 mb-0.5">Duração</div>
            <div className="font-mono-tabular text-lg font-bold text-slate-100">
              {mins}:{String(secs).padStart(2, '0')}
            </div>
          </div>
        </div>

        {/* Acquired Cards Recap */}
        {cardEntries.length > 0 && (
          <div className="mb-6">
            <div className="text-xs font-semibold text-slate-400 mb-2">
              Cartas equipadas ({cardEntries.reduce((s, [, n]) => s + n, 0)})
            </div>
            <div className="max-h-28 overflow-y-auto flex flex-wrap gap-2">
              {cardEntries.map(([cardId, count]) => {
                const card = CARD_BY_ID[cardId];
                if (!card) return null;
                const colorCls =
                  card.rarity === 'especial'
                    ? 'border-yellow-400/60 text-yellow-300'
                    : card.rarity === 'epica'
                      ? 'border-purple-500/50 text-purple-300'
                      : card.rarity === 'rara'
                        ? 'border-orange-500/50 text-orange-300'
                        : 'border-sky-500/40 text-sky-300';
                return (
                  <div
                    key={cardId}
                    className={`flex items-center gap-1.5 text-xs bg-slate-950 border ${colorCls} rounded-lg px-2.5 py-1`}
                  >
                    <CardIcon icon={card.icon} className="w-3.5 h-3.5" />
                    <span>{card.name}</span>
                    {count > 1 && (
                      <span className="font-mono-tabular text-slate-400">
                        x{count}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {unlockedFichas.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-2">
              <Award className="w-3.5 h-3.5" />
              <span>Fichas desbloqueadas ({unlockedFichas.length})</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {unlockedFichas.map((ficha) => {
                const isEpic = ficha.rarity === 'epica';
                const isRare = ficha.rarity === 'rara';
                return (
                  <div
                    key={ficha.cardId}
                    className={`flex items-center gap-1.5 text-xs bg-slate-950 border rounded-lg px-2.5 py-1 ${
                      isEpic
                        ? 'border-purple-400/55 text-purple-200'
                        : isRare
                          ? 'border-orange-400/55 text-orange-200'
                          : 'border-sky-400/55 text-sky-200'
                    }`}
                    title={ficha.description}
                  >
                    <CardIcon
                      icon={ficha.icon}
                      className={`w-3.5 h-3.5 ${
                        isEpic
                          ? 'text-purple-300'
                          : isRare
                            ? 'text-orange-300'
                            : 'text-sky-300'
                      }`}
                    />
                    <span>{ficha.name.replace(/^Ficha:\s*/, '')}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Jogar Novamente</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
