import { Coins, Home, RotateCcw, Skull, Trophy } from 'lucide-react';
import { CARD_BY_ID } from '../game/cards';
import { RunSummary } from '../game/types';
import { CardIcon } from './CardIcon';

interface GameOverModalProps {
  summary: RunSummary;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export function GameOverModal({
  summary,
  onPlayAgain,
  onMainMenu,
}: GameOverModalProps) {
  const cardEntries = Object.entries(summary.acquiredCards);
  const mins = Math.floor(summary.durationSeconds / 60);
  const secs = summary.durationSeconds % 60;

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
        <div className="flex items-center justify-between gap-3 bg-slate-950 border border-amber-500/40 rounded-xl px-4 py-3 mb-5">
          <div className="flex items-center gap-2.5">
            <Coins className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-xs text-slate-400">Moedas ganhas na partida</div>
              <div className="font-mono-tabular text-base font-bold text-amber-300">
                +{summary.coinsEarned.toLocaleString('pt-BR')} moedas
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400">Saldo total</div>
            <div className="font-mono-tabular text-sm font-bold text-slate-100">
              {summary.totalCoins.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400 mb-0.5">Pontuação</div>
            <div className="font-mono-tabular text-lg font-bold text-slate-100">
              {summary.score.toLocaleString('pt-BR')}
            </div>
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400 mb-0.5">Onda Alcançada</div>
            <div className="font-mono-tabular text-lg font-bold text-sky-400">
              {summary.wave}
            </div>
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400 mb-0.5">Nível</div>
            <div className="font-mono-tabular text-lg font-bold text-slate-100">
              {summary.level}
            </div>
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400 mb-0.5">Abates</div>
            <div className="font-mono-tabular text-lg font-bold text-slate-100">
              {summary.kills}
            </div>
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400 mb-0.5">Chefes Derrotados</div>
            <div className="font-mono-tabular text-lg font-bold text-purple-400">
              {summary.bossesDefeated}
            </div>
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3">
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
