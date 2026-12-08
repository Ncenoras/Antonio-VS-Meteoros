import { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Home,
  Layers,
  Play,
  RotateCcw,
  Settings,
} from 'lucide-react';
import { CARD_BY_ID } from '../game/cards';
import { CardDefinition, CardRarity, PlayerStats } from '../game/types';
import { CardIcon } from './CardIcon';

interface PauseModalProps {
  wave: number;
  level: number;
  stats: PlayerStats;
  acquiredCards: Record<string, number>;
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onMainMenu: () => void;
}

const RARITY_TILE_STYLES: Record<
  CardRarity,
  {
    tile: string;
    icon: string;
    countBadge: string;
    label: string;
    labelColor: string;
  }
> = {
  comum: {
    tile: 'bg-sky-950/60 border-sky-500/50 hover:border-sky-400',
    icon: 'text-sky-300',
    countBadge: 'bg-sky-500 text-slate-950',
    label: 'Comum',
    labelColor: 'text-sky-400',
  },
  rara: {
    tile: 'bg-orange-950/60 border-orange-500/55 hover:border-orange-400',
    icon: 'text-orange-300',
    countBadge: 'bg-orange-500 text-slate-950',
    label: 'Rara',
    labelColor: 'text-orange-400',
  },
  epica: {
    tile: 'bg-purple-950/60 border-purple-500/60 hover:border-purple-400',
    icon: 'text-purple-300',
    countBadge: 'bg-purple-500 text-slate-950',
    label: 'Épica',
    labelColor: 'text-purple-400',
  },
  especial: {
    tile: 'bg-yellow-950/60 border-yellow-400/65 hover:border-yellow-300',
    icon: 'text-yellow-300',
    countBadge: 'bg-yellow-400 text-slate-950',
    label: 'Especial',
    labelColor: 'text-yellow-300',
  },
};

export function PauseModal({
  wave,
  level,
  stats,
  acquiredCards,
  onResume,
  onRestart,
  onOpenSettings,
  onMainMenu,
}: PauseModalProps) {
  const [showStats, setShowStats] = useState(false);

  const pickedUpgrades = Object.entries(acquiredCards)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => ({
      card: CARD_BY_ID[id] as CardDefinition | undefined,
      count,
    }))
    .filter((item): item is { card: CardDefinition; count: number } => Boolean(item.card));

  const totalPickedCount = pickedUpgrades.reduce((acc, item) => acc + item.count, 0);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/78 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex flex-col md:flex-row items-stretch justify-center gap-4 w-full max-w-3xl my-auto">
        {/* Left: Pause Menu Actions & Attributes */}
        <div className="w-full md:w-80 shrink-0 bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center shadow-2xl flex flex-col">
          <div className="text-xs font-mono-tabular text-slate-400 mb-1">
            Onda {wave} · Nível {level}
          </div>
          <h2 className="text-2xl font-bold text-slate-50 mb-5">Jogo Pausado</h2>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Continuar</span>
            </button>

            <button
              type="button"
              onClick={() => setShowStats((prev) => !prev)}
              aria-expanded={showStats}
              className={`flex items-center justify-between w-full py-2.5 px-4 rounded-xl font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap border ${
                showStats
                  ? 'bg-sky-950/60 border-sky-500/50 text-sky-200'
                  : 'bg-slate-800 hover:bg-slate-700 border-transparent text-slate-100'
              }`}
            >
              <span className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-400" />
                <span>Atributos</span>
              </span>
              {showStats ? (
                <ChevronUp className="w-4 h-4 text-sky-300" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showStats && (
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 text-left text-xs text-slate-300 space-y-1.5">
                <div className="font-display font-bold text-xs text-sky-300 pb-1 border-b border-slate-800">
                  Atributos de Antonio
                </div>
                <div className="grid grid-cols-2 gap-y-1 gap-x-2 font-mono-tabular">
                  <span className="text-slate-400">Dano Base:</span>
                  <span className="text-right text-slate-100">{stats.damage}</span>

                  <span className="text-slate-400">Cadência:</span>
                  <span className="text-right text-slate-100">
                    {Math.round(stats.fireRateMultiplier * 100)}%
                  </span>

                  <span className="text-slate-400">Velocidade:</span>
                  <span className="text-right text-slate-100">
                    {Math.round(stats.moveSpeedMultiplier * 100)}%
                  </span>

                  <span className="text-slate-400">Perfuração:</span>
                  <span className="text-right text-slate-100">{stats.pierce}</span>

                  <span className="text-slate-400">Chance Crítica:</span>
                  <span className="text-right text-slate-100">
                    {Math.round(stats.critChance * 100)}%
                  </span>

                  <span className="text-slate-400">Dano Crítico:</span>
                  <span className="text-right text-slate-100">
                    +{Math.round(stats.critBonusDamage * 100)}%
                  </span>

                  <span className="text-slate-400">Estilhaços:</span>
                  <span className="text-right text-slate-100">
                    {stats.shrapnelCount} balas
                  </span>

                  <span className="text-slate-400">Pulos no Ar:</span>
                  <span className="text-right text-slate-100">
                    {stats.extraAirJumps}
                  </span>

                  <span className="text-slate-400">Incineração:</span>
                  <span className="text-right text-slate-100">
                    {stats.burnStacks > 0
                      ? `${Math.round(stats.damage * 0.5 * stats.burnStacks)}/s`
                      : '0/s'}
                  </span>

                  <span className="text-slate-400">Robôzinhos:</span>
                  <span className="text-right text-slate-100">
                    {stats.droneCount}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onRestart}
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reiniciar Partida</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-4 h-4" />
              <span>Configurações</span>
            </button>

            <button
              type="button"
              onClick={onMainMenu}
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>Menu Principal</span>
            </button>
          </div>
        </div>

        {/* Right: Acquired Upgrades Icon Row with Counts & Hover Tooltips */}
        <div className="w-full md:flex-1 bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col overflow-visible">
          <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <h3 className="font-display font-bold text-base text-slate-100">
                Upgrades Pegos
              </h3>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-slate-400">
              {totalPickedCount} {totalPickedCount === 1 ? 'carta' : 'cartas'}
            </span>
          </div>

          {pickedUpgrades.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 text-slate-400 text-sm">
              <p>Nenhum upgrade adquirido ainda nesta partida.</p>
              <p className="text-xs text-slate-500 mt-1">
                Suba de nível ou acerte estrelas cadentes para coletar cartas.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3 content-start">
              {pickedUpgrades.map(({ card, count }) => {
                const style = RARITY_TILE_STYLES[card.rarity];
                return (
                  <div key={card.id} className="relative group">
                    <button
                      type="button"
                      className={`relative w-13 h-13 rounded-xl border ${style.tile} flex items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-default`}
                      aria-label={`${card.name} (${count}x): ${card.description}`}
                    >
                      <CardIcon icon={card.icon} className={`w-6 h-6 ${style.icon}`} />
                      <span
                        className={`absolute -bottom-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-md text-[11px] font-mono-tabular font-extrabold flex items-center justify-center shadow-md border border-slate-950 ${style.countBadge}`}
                      >
                        {count}
                      </span>
                    </button>

                    {/* Hover / Focus Tooltip */}
                    <div className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 w-56 z-50 bg-slate-950 border border-slate-700 rounded-xl p-3 shadow-2xl text-left">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${style.labelColor}`}>
                          {style.label}
                        </span>
                        <span className="font-mono-tabular text-[10px] text-slate-400">
                          {count}x pego
                        </span>
                      </div>
                      <div className="font-display font-bold text-xs text-slate-50 mb-1">
                        {card.name}
                      </div>
                      <p className="text-[11px] text-slate-300 leading-snug">
                        {card.description}
                      </p>
                      <div className="absolute left-1/2 -translate-x-1/2 top-full w-2.5 h-2.5 bg-slate-950 border-r border-b border-slate-700 rotate-45 -mt-1.5" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
