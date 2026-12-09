import { useMemo, useState } from 'react';
import { Check, Lock, Trophy, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  AchievementProgressState,
} from '../game/achievements';
import { PermanentUpgradeLevels } from '../game/shop';
import { CardIcon } from './CardIcon';

interface AchievementsModalProps {
  achievementState: AchievementProgressState;
  coins: number;
  upgradeLevels: PermanentUpgradeLevels;
  onClose: () => void;
}

type AchievementFilter = 'todas' | 'desbloqueadas' | 'bloqueadas';

export function AchievementsModal({
  achievementState,
  coins,
  upgradeLevels,
  onClose,
}: AchievementsModalProps) {
  const [filter, setFilter] = useState<AchievementFilter>('todas');

  const items = useMemo(
    () =>
      ACHIEVEMENTS.map((def) => {
        const unlocked =
          Boolean(achievementState.unlocked[def.id]) ||
          def.checkUnlocked(achievementState, coins, upgradeLevels);
        const progress = def.getProgress(achievementState, coins, upgradeLevels);
        return { def, unlocked, progress };
      }),
    [achievementState, coins, upgradeLevels]
  );

  const unlockedCount = items.filter((item) => item.unlocked).length;
  const lockedCount = items.length - unlockedCount;
  const completionPct = Math.round((unlockedCount / items.length) * 100);

  const filteredItems = items.filter((item) => {
    if (filter === 'desbloqueadas') return item.unlocked;
    if (filter === 'bloqueadas') return !item.unlocked;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/82 backdrop-blur-md p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievements-heading"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-slate-900/95 border border-purple-500/35 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="achievements-heading"
                className="font-display text-xl sm:text-2xl font-bold text-slate-50 leading-tight"
              >
                Conquistas
              </h2>
              <p className="font-mono-tabular text-xs text-slate-400">
                {unlockedCount}/{items.length} desbloqueadas · {completionPct}%
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="Fechar conquistas"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Overall progress + Filter tabs */}
        <div className="px-5 sm:px-6 pt-4 pb-2 space-y-3 shrink-0">
          <div className="h-1.5 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>

          <div
            className="grid grid-cols-3 gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800"
            role="tablist"
            aria-label="Filtrar conquistas"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'todas'}
              onClick={() => setFilter('todas')}
              className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                filter === 'todas'
                  ? 'bg-purple-500/20 text-purple-200 border border-purple-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Todas ({items.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'desbloqueadas'}
              onClick={() => setFilter('desbloqueadas')}
              className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                filter === 'desbloqueadas'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                  : 'text-slate-400 hover:text-amber-200 border border-transparent'
              }`}
            >
              Desbloqueadas ({unlockedCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'bloqueadas'}
              onClick={() => setFilter('bloqueadas')}
              className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                filter === 'bloqueadas'
                  ? 'bg-slate-800 text-slate-100 border border-slate-600/60'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Bloqueadas ({lockedCount})
            </button>
          </div>
        </div>

        {/* Achievements list */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div key={filter} className="animate-tab-in">
            {filteredItems.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <Trophy className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">
                  {filter === 'desbloqueadas'
                    ? 'Nenhuma conquista desbloqueada ainda.'
                    : 'Todas as conquistas já foram desbloqueadas!'}
                </p>
                <p className="text-xs text-slate-500">
                  {filter === 'desbloqueadas'
                    ? 'Jogue partidas e visite a loja para começar sua coleção.'
                    : 'Você completou 100% dos desafios espaciais.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {filteredItems.map(({ def, unlocked, progress }) => {
                  const pct = progress
                    ? Math.min(
                        100,
                        Math.round(
                          (Math.min(progress.current, progress.target) /
                            Math.max(1, progress.target)) *
                            100
                        )
                      )
                    : unlocked
                      ? 100
                      : 0;

                  return (
                    <div
                      key={def.id}
                      className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                        unlocked
                          ? 'bg-slate-950/90 border-amber-400/50'
                          : 'bg-slate-950/65 border-slate-800/90'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                            unlocked
                              ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                              : 'bg-slate-900 border-slate-800 text-slate-500'
                          }`}
                        >
                          <CardIcon icon={def.icon} className="w-5 h-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3
                              className={`font-display font-bold text-sm sm:text-base leading-snug ${
                                unlocked ? 'text-amber-200' : 'text-slate-200'
                              }`}
                            >
                              {def.name}
                            </h3>
                            <span
                              className={`shrink-0 mt-0.5 flex items-center gap-1 text-[11px] font-bold ${
                                unlocked ? 'text-emerald-400' : 'text-slate-500'
                              }`}
                            >
                              {unlocked ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Feito</span>
                                </>
                              ) : (
                                <Lock className="w-3.5 h-3.5" />
                              )}
                            </span>
                          </div>

                          <p className="text-xs text-slate-400 leading-relaxed mt-1">
                            {def.description}
                          </p>
                        </div>
                      </div>

                      {progress && (
                        <div className="space-y-1.5 pt-0.5">
                          <div className="flex items-center justify-between text-[11px] font-mono-tabular">
                            <span className="text-slate-500">Progresso</span>
                            <span
                              className={
                                unlocked
                                  ? 'text-amber-300 font-semibold'
                                  : 'text-slate-300 font-semibold'
                              }
                            >
                              {Math.min(progress.current, progress.target).toLocaleString(
                                'pt-BR'
                              )}
                              /{progress.target.toLocaleString('pt-BR')}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                unlocked ? 'bg-amber-400' : 'bg-purple-400/80'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
