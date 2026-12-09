import { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  ChevronDown,
  ChevronUp,
  Home,
  Layers,
  Play,
  RotateCcw,
  Settings,
} from 'lucide-react';
import { CARD_BY_ID, UPGRADE_CARDS } from '../game/cards';
import {
  ALL_FICHAS,
  getFichaForCard,
  getRequiredCardsForFicha,
} from '../game/fichas';
import {
  CardDefinition,
  CardRarity,
  FichaDefinition,
  PlayerStats,
} from '../game/types';
import { CardIcon } from './CardIcon';
import { FichaToken } from './FichaToken';

interface PauseModalProps {
  wave: number;
  level: number;
  stats: PlayerStats;
  acquiredCards: Record<string, number>;
  acquiredFichas: Record<string, boolean>;
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onMainMenu: () => void;
}

const RARITY_ORDER: CardRarity[] = ['comum', 'rara', 'epica', 'especial'];

const CARD_CATALOG_INDEX: Record<string, number> = Object.fromEntries(
  UPGRADE_CARDS.map((card, index) => [card.id, index])
);

const FICHA_CATALOG_INDEX: Record<string, number> = Object.fromEntries(
  ALL_FICHAS.map((ficha, index) => [ficha.cardId, index])
);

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
    tile: 'bg-sky-950/65 border-sky-500/45 hover:border-sky-300',
    icon: 'text-sky-300',
    countBadge: 'bg-sky-400 text-slate-950',
    label: 'Comum',
    labelColor: 'text-sky-300',
  },
  rara: {
    tile: 'bg-orange-950/65 border-orange-500/50 hover:border-orange-300',
    icon: 'text-orange-300',
    countBadge: 'bg-orange-400 text-slate-950',
    label: 'Rara',
    labelColor: 'text-orange-300',
  },
  epica: {
    tile: 'bg-purple-950/65 border-purple-500/55 hover:border-purple-300',
    icon: 'text-purple-300',
    countBadge: 'bg-purple-400 text-slate-950',
    label: 'Épica',
    labelColor: 'text-purple-300',
  },
  especial: {
    tile: 'bg-yellow-950/65 border-yellow-400/60 hover:border-yellow-300',
    icon: 'text-yellow-300',
    countBadge: 'bg-yellow-400 text-slate-950',
    label: 'Lendária',
    labelColor: 'text-yellow-300',
  },
};

export function PauseModal({
  wave,
  level,
  stats,
  acquiredCards,
  acquiredFichas,
  onResume,
  onRestart,
  onOpenSettings,
  onMainMenu,
}: PauseModalProps) {
  const [showStats, setShowStats] = useState(false);

  const sortedUpgrades = useMemo(() => {
    return Object.entries(acquiredCards)
      .filter(([, count]) => count > 0)
      .map(([id, count]) => ({
        card: CARD_BY_ID[id] as CardDefinition | undefined,
        count,
      }))
      .filter((item): item is { card: CardDefinition; count: number } =>
        Boolean(item.card)
      )
      .sort((a, b) => {
        const rarityDiff =
          RARITY_ORDER.indexOf(a.card.rarity) -
          RARITY_ORDER.indexOf(b.card.rarity);
        if (rarityDiff !== 0) return rarityDiff;
        return (
          (CARD_CATALOG_INDEX[a.card.id] ?? 999) -
          (CARD_CATALOG_INDEX[b.card.id] ?? 999)
        );
      });
  }, [acquiredCards]);

  const sortedUnlockedFichas = useMemo(() => {
    return ALL_FICHAS.filter((f): f is FichaDefinition =>
      Boolean(acquiredFichas[f.cardId])
    ).sort((a, b) => {
      const rarityDiff =
        RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity);
      if (rarityDiff !== 0) return rarityDiff;
      return (
        (FICHA_CATALOG_INDEX[a.cardId] ?? 999) -
        (FICHA_CATALOG_INDEX[b.cardId] ?? 999)
      );
    });
  }, [acquiredFichas]);

  const totalPickedCount = sortedUpgrades.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/78 backdrop-blur-sm px-4 py-8 overflow-y-auto"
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
              <div className="animate-tab-in bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 text-left text-xs text-slate-300 space-y-1.5">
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
                  <span className="text-right text-slate-100">
                    {Number(stats.pierce.toFixed(2)).toLocaleString('pt-BR')}
                  </span>

                  <span className="text-slate-400">Chance Crítica:</span>
                  <span className="text-right text-slate-100">
                    {Number((stats.critChance * 100).toFixed(1)).toLocaleString(
                      'pt-BR'
                    )}
                    %
                  </span>

                  <span className="text-slate-400">Dano Crítico:</span>
                  <span className="text-right text-slate-100">
                    +
                    {Number(
                      (stats.critBonusDamage * 100).toFixed(1)
                    ).toLocaleString('pt-BR')}
                    %
                  </span>

                  <span className="text-slate-400">Estilhaços:</span>
                  <span className="text-right text-slate-100">
                    {stats.shrapnelCount} balas
                  </span>

                  <span className="text-slate-400">Pulos no Ar:</span>
                  <span className="text-right text-slate-100">
                    {Number(stats.extraAirJumps.toFixed(2)).toLocaleString(
                      'pt-BR'
                    )}
                  </span>

                  <span className="text-slate-400">Incineração:</span>
                  <span className="text-right text-slate-100">
                    {stats.burnStacks > 0
                      ? `${Number(
                          (stats.damage * 0.5 * stats.burnStacks).toFixed(1)
                        ).toLocaleString('pt-BR')}/s`
                      : '0/s'}
                  </span>

                  <span className="text-slate-400">Robôzinhos:</span>
                  <span className="text-right text-slate-100">
                    {stats.droneCount}
                    {acquiredFichas['robozinho_guardiao']
                      ? ' (100%)'
                      : stats.droneDamageMultiplier > 1
                        ? ` (${Math.round(50 * stats.droneDamageMultiplier)}%)`
                        : ''}
                  </span>

                  <span className="text-slate-400">Tam. Projétil:</span>
                  <span className="text-right text-slate-100">
                    {Math.round(stats.projectileSizeMultiplier * 100)}%
                  </span>

                  <span className="text-slate-400">Tam. Antonio:</span>
                  <span className="text-right text-slate-100">
                    {Math.round(stats.playerScale * 100)}%
                  </span>

                  <span className="text-slate-400">Bônus Moedas:</span>
                  <span className="text-right text-amber-300">
                    {Math.round(stats.coinMultiplier * 100)}%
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

        {/* Right: Unified Upgrades Grid (Sorted by Rarity & Card Order) + Unified Active Fichas */}
        <div className="w-full md:flex-1 bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col overflow-visible">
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

          {sortedUpgrades.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-slate-950/55 border border-slate-800/80 text-slate-400 text-sm">
              <p>Nenhum upgrade adquirido ainda nesta partida.</p>
              <p className="text-xs text-slate-500 mt-1">
                Suba de nível ou acerte estrelas cadentes para coletar cartas.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3 content-start">
              {sortedUpgrades.map(({ card, count }) => {
                const style = RARITY_TILE_STYLES[card.rarity];
                const ficha = getFichaForCard(card.id);
                const hasFicha = Boolean(acquiredFichas[card.id]);
                return (
                  <div key={card.id} className="relative group">
                    <button
                      type="button"
                      className={`relative w-12 h-12 rounded-xl border ${style.tile} flex items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-default`}
                      aria-label={`${card.name} (${count}x): ${card.description}`}
                    >
                      <CardIcon
                        icon={card.icon}
                        className={`w-6 h-6 ${style.icon}`}
                      />
                      <span
                        className={`absolute -bottom-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-md text-[11px] font-mono-tabular font-extrabold flex items-center justify-center shadow-md border border-slate-950 ${style.countBadge}`}
                      >
                        {count}
                      </span>
                    </button>

                    {/* Hover / Focus Tooltip */}
                    <div className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 w-60 z-50 bg-slate-950 border border-slate-700 rounded-xl p-3 shadow-2xl text-left">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider ${style.labelColor}`}
                        >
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
                      {ficha && (
                        <div className="mt-2 pt-1.5 border-t border-slate-800 text-[10px] text-amber-300 leading-snug">
                          {hasFicha
                            ? `Ficha Ativa (${ficha.name}): ${ficha.description}`
                            : `Ficha ${ficha.name} (${Math.min(count, getRequiredCardsForFicha(card.rarity))}/${getRequiredCardsForFicha(card.rarity)}): ${ficha.description}`}
                        </div>
                      )}
                      <div className="absolute left-1/2 -translate-x-1/2 top-full w-2.5 h-2.5 bg-slate-950 border-r border-b border-slate-700 rotate-45 -mt-1.5" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Unified Unlocked Fichas Section (Sorted by Rarity & Catalog Order) */}
          <div className="mt-5 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <h4 className="font-display font-bold text-sm text-amber-200">
                  Fichas Ativas
                </h4>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-slate-400">
                {sortedUnlockedFichas.length}/{ALL_FICHAS.length} fichas
              </span>
            </div>

            {sortedUnlockedFichas.length === 0 ? (
              <div className="rounded-xl bg-slate-950/55 border border-slate-800/80 px-3.5 py-3 text-xs text-slate-400">
                Pegue 5 cartas comuns, 4 raras ou 3 épicas iguais para desbloquear sua ficha especial.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {sortedUnlockedFichas.map((ficha) => {
                  const isEpic = ficha.rarity === 'epica';
                  const isRare = ficha.rarity === 'rara';
                  return (
                    <div key={ficha.cardId} className="relative group">
                      <button
                        type="button"
                        className={`rounded-full transition-transform duration-150 group-hover:-translate-y-0.5 cursor-default focus:outline-none focus-visible:ring-2 ${
                          isEpic
                            ? 'focus-visible:ring-purple-300'
                            : isRare
                              ? 'focus-visible:ring-orange-300'
                              : 'focus-visible:ring-sky-300'
                        }`}
                        aria-label={`${ficha.name}: ${ficha.description}`}
                      >
                        <FichaToken
                          icon={ficha.icon}
                          rarity={ficha.rarity}
                          size="xs"
                        />
                      </button>

                      <div
                        className={`pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 w-60 z-50 bg-slate-950 rounded-xl p-3 shadow-2xl text-left border ${
                          isEpic
                            ? 'border-purple-500/55'
                            : isRare
                              ? 'border-orange-500/50'
                              : 'border-sky-500/50'
                        }`}
                      >
                        <div
                          className={`font-mono-tabular text-[10px] font-bold mb-0.5 ${
                            isEpic
                              ? 'text-purple-300'
                              : isRare
                                ? 'text-orange-300'
                                : 'text-sky-300'
                          }`}
                        >
                          Ficha {isEpic ? 'Épica' : isRare ? 'Rara' : 'Comum'} Desbloqueada
                        </div>
                        <div className="font-display font-bold text-xs text-slate-50 mb-1">
                          {ficha.name.replace(/^Ficha:\s*/, '')}
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">
                          {ficha.description}
                        </p>
                        <div
                          className={`absolute left-1/2 -translate-x-1/2 top-full w-2.5 h-2.5 bg-slate-950 border-r border-b rotate-45 -mt-1.5 ${
                            isEpic
                              ? 'border-purple-500/55'
                              : isRare
                                ? 'border-orange-500/50'
                                : 'border-sky-500/50'
                          }`}
                        />
                      </div>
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
