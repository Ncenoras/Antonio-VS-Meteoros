import { useMemo } from 'react';
import {
  Activity,
  Award,
  Crosshair,
  HeartPulse,
  Home,
  Layers,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  X,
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
  acquiredCards: Record<string, number>;
  acquiredFichas: Record<string, boolean>;
  onResume: () => void;
  onOpenAttributes: () => void;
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
  acquiredCards,
  acquiredFichas,
  onResume,
  onOpenAttributes,
  onRestart,
  onOpenSettings,
  onMainMenu,
}: PauseModalProps) {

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
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/78 backdrop-blur-sm px-4 pt-24 pb-8 overflow-y-auto"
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
              onClick={onOpenAttributes}
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Activity className="w-4 h-4 text-sky-400" />
              <span>Atributos</span>
            </button>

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

interface AttributesModalProps {
  wave: number;
  level: number;
  hp: number;
  maxHp: number;
  stats: PlayerStats;
  acquiredFichas: Record<string, boolean>;
  nextUpgradeRareBonus: number;
  nextUpgradeEpicBonus: number;
  onClose: () => void;
}

const formatPt = (value: number, maxDecimals = 1) =>
  Number(value.toFixed(maxDecimals)).toLocaleString('pt-BR', {
    maximumFractionDigits: maxDecimals,
  });

export function AttributesModal({
  wave,
  level,
  hp,
  maxHp,
  stats,
  acquiredFichas,
  nextUpgradeRareBonus,
  nextUpgradeEpicBonus,
  onClose,
}: AttributesModalProps) {
  const epicProb = Math.min(
    0.45,
    0.05 + stats.epicChanceBonus + nextUpgradeEpicBonus
  );
  const rareRaw = Math.min(
    0.65,
    0.18 + stats.rareChanceBonus + nextUpgradeRareBonus
  );
  const rareProb = Math.min(rareRaw, Math.max(0, 1 - epicProb));
  const commonProb = Math.max(0, 1 - epicProb - rareProb);

  const commonPct = commonProb * 100;
  const rarePct = rareProb * 100;
  const epicPct = epicProb * 100;

  const waveHealTotal =
    stats.waveHealPercent + (acquiredFichas['blindagem_estelar'] ? 0.04 : 0);

  const cardChoicesTotal = 3 + stats.cardChoicesBonus;
  const hasNextLevelLuckBonus =
    nextUpgradeRareBonus > 0 || nextUpgradeEpicBonus > 0;

  const combatRows: Array<{ label: string; value: string; accent?: string }> = [
    { label: 'Dano Base', value: `${formatPt(stats.damage)}` },
    {
      label: 'Cadência de Tiro',
      value: `${Math.round(stats.fireRateMultiplier * 100)}%`,
    },
    {
      label: 'Vel. do Projétil',
      value: `${Math.round(stats.projectileSpeedMultiplier * 100)}%`,
    },
    {
      label: 'Tam. do Projétil',
      value: `${Math.round(stats.projectileSizeMultiplier * 100)}%`,
    },
    { label: 'Perfuração', value: formatPt(stats.pierce, 2) },
    {
      label: 'Chance Crítica',
      value: `${formatPt(stats.critChance * 100)}%`,
    },
    {
      label: 'Dano Crítico',
      value: `+${formatPt(stats.critBonusDamage * 100)}%`,
    },
    {
      label: 'Estilhaços',
      value: `${Math.round(stats.shrapnelCount)} balas`,
    },
    {
      label: 'Incineração',
      value:
        stats.burnStacks > 0
          ? `${formatPt(stats.damage * 0.5 * stats.burnStacks)}/s`
          : '0/s',
      accent: stats.burnStacks > 0 ? 'text-orange-300' : undefined,
    },
    {
      label: 'Descarga em Cadeia',
      value:
        stats.chainLightningChance > 0
          ? `${Math.round(stats.chainLightningChance * 100)}% (${Math.round(
              stats.chainLightningRays
            )} ${Math.round(stats.chainLightningRays) === 1 ? 'raio' : 'raios'})`
          : '0%',
      accent: stats.chainLightningChance > 0 ? 'text-cyan-300' : undefined,
    },
    {
      label: 'Robôzinhos',
      value: `${stats.droneCount}${
        acquiredFichas['robozinho_guardiao']
          ? ' (100%)'
          : stats.droneCount > 0 && stats.droneDamageMultiplier > 1
            ? ` (${Math.round(50 * stats.droneDamageMultiplier)}%)`
            : stats.droneCount > 0
              ? ' (50%)'
              : ''
      }`,
    },
  ];

  const survivalRows: Array<{ label: string; value: string; accent?: string }> =
    [
      {
        label: 'Vida (HP)',
        value: `${Math.max(0, Math.ceil(hp))} / ${Math.round(maxHp)}`,
        accent: 'text-rose-300',
      },
      {
        label: 'Cura por Onda',
        value: `${formatPt(waveHealTotal * 100)}%`,
        accent: waveHealTotal > 0 ? 'text-emerald-300' : undefined,
      },
      {
        label: 'Vel. Movimento',
        value: `${Math.round(stats.moveSpeedMultiplier * 100)}%`,
      },
      {
        label: 'Altura do Pulo',
        value: `${Math.round(stats.jumpHeightMultiplier * 100)}%`,
      },
      {
        label: 'Pulos no Ar',
        value: formatPt(stats.extraAirJumps, 2),
      },
      {
        label: 'Tam. de Antonio',
        value: `${Math.round(stats.playerScale * 100)}%`,
      },
    ];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/82 backdrop-blur-sm px-4 py-8 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attributes-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 bg-slate-950/70 border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-300 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="attributes-modal-title"
                className="font-display font-bold text-lg text-slate-50 truncate"
              >
                Atributos de Antonio
              </h2>
              <p className="font-mono-tabular text-xs text-slate-400">
                Onda {wave} · Nível {level}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar atributos"
            className="w-9 h-9 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-slate-50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Card Rarity Chances & Economy */}
          <section className="rounded-xl bg-slate-950/70 border border-slate-800/90 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-300" />
                <h3 className="font-display font-bold text-sm text-slate-100">
                  Cartas, Sorte & Economia
                </h3>
              </div>
              {hasNextLevelLuckBonus && (
                <span className="text-[11px] font-mono-tabular font-semibold text-amber-300">
                  Bônus ativo no próx. nível
                </span>
              )}
            </div>

            {/* Rarity Drop Chances */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Chance por carta ao subir de nível</span>
                <span className="font-mono-tabular text-slate-300">
                  {formatPt(cardChoicesTotal, 2)}{' '}
                  {cardChoicesTotal === 1 ? 'opção' : 'opções'} por nível
                </span>
              </div>

              <div className="h-2.5 w-full rounded-full overflow-hidden bg-slate-900 border border-slate-800 flex">
                <div
                  className="bg-sky-400 transition-all duration-300"
                  style={{ width: `${commonPct}%` }}
                  title={`Comum: ${formatPt(commonPct)}%`}
                />
                <div
                  className="bg-orange-400 transition-all duration-300"
                  style={{ width: `${rarePct}%` }}
                  title={`Rara: ${formatPt(rarePct)}%`}
                />
                <div
                  className="bg-purple-400 transition-all duration-300"
                  style={{ width: `${epicPct}%` }}
                  title={`Épica: ${formatPt(epicPct)}%`}
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-0.5">
                <div className="rounded-lg bg-sky-950/45 border border-sky-500/35 px-3 py-2">
                  <div className="text-[11px] font-semibold text-sky-300">
                    Comum
                  </div>
                  <div className="font-mono-tabular text-sm font-bold text-slate-50">
                    {formatPt(commonPct)}%
                  </div>
                </div>
                <div className="rounded-lg bg-orange-950/45 border border-orange-500/35 px-3 py-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-orange-300">
                      Rara
                    </span>
                    {nextUpgradeRareBonus > 0 && (
                      <span className="font-mono-tabular text-[10px] text-amber-300">
                        +{formatPt(nextUpgradeRareBonus * 100, 0)}%
                      </span>
                    )}
                  </div>
                  <div className="font-mono-tabular text-sm font-bold text-slate-50">
                    {formatPt(rarePct)}%
                  </div>
                </div>
                <div className="rounded-lg bg-purple-950/45 border border-purple-500/35 px-3 py-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-purple-300">
                      Épica
                    </span>
                    {nextUpgradeEpicBonus > 0 && (
                      <span className="font-mono-tabular text-[10px] text-amber-300">
                        +{formatPt(nextUpgradeEpicBonus * 100, 0)}%
                      </span>
                    )}
                  </div>
                  <div className="font-mono-tabular text-sm font-bold text-slate-50">
                    {formatPt(epicPct)}%
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 border-t border-slate-800/80 text-xs">
              <div className="flex items-center justify-between sm:flex-col sm:items-start gap-0.5 bg-slate-900/65 rounded-lg px-3 py-2 border border-slate-800/70">
                <span className="text-slate-400">Ganho de XP</span>
                <span className="font-mono-tabular font-bold text-sky-200">
                  {Math.round(stats.xpMultiplier * 100)}%
                </span>
              </div>
              <div className="flex items-center justify-between sm:flex-col sm:items-start gap-0.5 bg-slate-900/65 rounded-lg px-3 py-2 border border-slate-800/70">
                <span className="text-slate-400">XP Abate Crítico</span>
                <span className="font-mono-tabular font-bold text-emerald-300">
                  +{Math.round(stats.critKillXpBonus * 100)}%
                </span>
              </div>
              <div className="flex items-center justify-between sm:flex-col sm:items-start gap-0.5 bg-slate-900/65 rounded-lg px-3 py-2 border border-slate-800/70">
                <span className="text-slate-400">Bônus Moedas</span>
                <span className="font-mono-tabular font-bold text-amber-300">
                  {Math.round(stats.coinMultiplier * 100)}%
                </span>
              </div>
            </div>
          </section>

          {/* Combat & Survival Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="rounded-xl bg-slate-950/70 border border-slate-800/90 p-4 space-y-2.5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <Crosshair className="w-4 h-4 text-sky-400" />
                <h3 className="font-display font-bold text-sm text-slate-100">
                  Combate
                </h3>
              </div>
              <div className="space-y-1.5 text-xs font-mono-tabular">
                {combatRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="font-sans text-slate-400">
                      {row.label}
                    </span>
                    <span
                      className={`font-semibold ${row.accent ?? 'text-slate-100'}`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl bg-slate-950/70 border border-slate-800/90 p-4 space-y-2.5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <HeartPulse className="w-4 h-4 text-rose-400" />
                <h3 className="font-display font-bold text-sm text-slate-100">
                  Sobrevivência & Mobilidade
                </h3>
              </div>
              <div className="space-y-1.5 text-xs font-mono-tabular">
                {survivalRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="font-sans text-slate-400">
                      {row.label}
                    </span>
                    <span
                      className={`font-semibold ${row.accent ?? 'text-slate-100'}`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-950/70 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
