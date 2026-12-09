import { useState } from 'react';
import { ArrowLeft, Check, Coins } from 'lucide-react';
import {
  PERMANENT_UPGRADES,
  PermanentUpgradeCategory,
  PermanentUpgradeDef,
  PermanentUpgradeLevels,
} from '../game/shop';
import { CardIcon } from './CardIcon';

interface ShopModalProps {
  coins: number;
  upgradeLevels: PermanentUpgradeLevels;
  onBuy: (upgrade: PermanentUpgradeDef) => void;
  onBack: () => void;
}

type CategoryFilter = 'todas' | PermanentUpgradeCategory;

const CATEGORY_CONFIG: Record<
  PermanentUpgradeCategory,
  {
    title: string;
    subtitle: string;
    headingColor: string;
    dividerColor: string;
    cardMaxBorder: string;
    iconBox: string;
    activeText: string;
    progressFill: string;
    maxBox: string;
    buyBtn: string;
  }
> = {
  comum: {
    title: 'Melhorias Comuns',
    subtitle: 'Cartas Azuis · Base estrutural e atributos fundamentais',
    headingColor: 'text-sky-300',
    dividerColor: 'border-sky-500/25',
    cardMaxBorder: 'bg-slate-950/90 border-sky-500/50',
    iconBox: 'bg-sky-950/80 border-sky-500/40 text-sky-400',
    activeText: 'text-sky-400',
    progressFill: 'bg-sky-400',
    maxBox: 'bg-sky-950/60 border-sky-500/30 text-sky-300',
    buyBtn: 'bg-sky-500 hover:bg-sky-400 text-slate-950',
  },
  rara: {
    title: 'Melhorias Raras',
    subtitle: 'Cartas Laranjas · Efeitos especiais e mecânicas avançadas',
    headingColor: 'text-orange-300',
    dividerColor: 'border-orange-500/25',
    cardMaxBorder: 'bg-slate-950/90 border-orange-500/55',
    iconBox: 'bg-orange-950/80 border-orange-500/45 text-orange-400',
    activeText: 'text-orange-400',
    progressFill: 'bg-orange-400',
    maxBox: 'bg-orange-950/60 border-orange-500/35 text-orange-300',
    buyBtn: 'bg-orange-500 hover:bg-orange-400 text-slate-950',
  },
};

export function ShopModal({
  coins,
  upgradeLevels,
  onBuy,
  onBack,
}: ShopModalProps) {
  const [filter, setFilter] = useState<CategoryFilter>('todas');

  const commonUpgrades = PERMANENT_UPGRADES.filter((u) => u.category === 'comum');
  const rareUpgrades = PERMANENT_UPGRADES.filter((u) => u.category === 'rara');

  const sectionsToRender: Array<{
    category: PermanentUpgradeCategory;
    items: PermanentUpgradeDef[];
  }> =
    filter === 'todas'
      ? [
          { category: 'comum', items: commonUpgrades },
          { category: 'rara', items: rareUpgrades },
        ]
      : [
          {
            category: filter,
            items: filter === 'comum' ? commonUpgrades : rareUpgrades,
          },
        ];

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-heading"
    >
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-slate-900/95 border border-purple-500/35 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>
            <h2
              id="shop-heading"
              className="font-display text-xl sm:text-2xl font-bold text-slate-50"
            >
              Loja de Melhorias
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Category Filter Tabs */}
            <div
              className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl"
              role="tablist"
              aria-label="Filtrar melhorias por categoria"
            >
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'todas'}
                onClick={() => setFilter('todas')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  filter === 'todas'
                    ? 'bg-slate-800 text-slate-50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Todas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'comum'}
                onClick={() => setFilter('comum')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  filter === 'comum'
                    ? 'bg-sky-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-sky-300'
                }`}
              >
                Comuns
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'rara'}
                onClick={() => setFilter('rara')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  filter === 'rara'
                    ? 'bg-orange-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-orange-300'
                }`}
              >
                Raras
              </button>
            </div>

            <div className="flex items-center gap-2 bg-slate-950 border border-amber-500/40 rounded-xl px-3.5 py-1.5">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-mono-tabular font-bold text-sm text-amber-300">
                {coins.toLocaleString('pt-BR')}
              </span>
            </div>
          </div>
        </div>

        {/* Categorized Upgrades Grid */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          <div key={filter} className="space-y-8 animate-tab-in">
          {sectionsToRender.map(({ category, items }) => {
            const theme = CATEGORY_CONFIG[category];
            const totalLevels = items.reduce(
              (acc, item) => acc + (upgradeLevels[item.id] || 0),
              0
            );
            const maxPossibleLevels = items.reduce(
              (acc, item) => acc + item.maxLevel,
              0
            );

            return (
              <section key={category} aria-label={theme.title}>
                <div
                  className={`flex flex-wrap items-baseline justify-between gap-2 pb-2.5 mb-4 border-b ${theme.dividerColor}`}
                >
                  <div>
                    <h3
                      className={`font-display text-base sm:text-lg font-bold ${theme.headingColor}`}
                    >
                      {theme.title}
                    </h3>
                    <p className="text-xs text-slate-400">{theme.subtitle}</p>
                  </div>
                  <span className="font-mono-tabular text-xs text-slate-400">
                    {totalLevels}/{maxPossibleLevels} níveis
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((item) => {
                    const currentLevel = upgradeLevels[item.id] || 0;
                    const isMax = currentLevel >= item.maxLevel;
                    const nextCost = isMax ? 0 : item.costs[currentLevel];
                    const canAfford = !isMax && coins >= nextCost;
                    const nextLabel = isMax
                      ? item.levelValues[item.maxLevel - 1]
                      : item.levelValues[currentLevel];

                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                          isMax
                            ? theme.cardMaxBorder
                            : 'bg-slate-950/70 border-slate-800'
                        }`}
                      >
                        <div>
                          {/* Top row: Icon + Title + Level indicator */}
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${theme.iconBox}`}
                              >
                                <CardIcon icon={item.icon} className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-display font-bold text-sm text-slate-100 truncate">
                                  {item.name}
                                </h4>
                                <div
                                  className={`font-mono-tabular text-xs font-semibold ${theme.activeText}`}
                                >
                                  {currentLevel > 0
                                    ? `Ativo: ${item.levelValues[currentLevel - 1]}`
                                    : 'Sem melhoria'}
                                </div>
                              </div>
                            </div>

                            <span className="font-mono-tabular text-xs text-slate-400 shrink-0">
                              {currentLevel}/{item.maxLevel}
                            </span>
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed mb-3">
                            {item.effectLabel}
                          </p>

                          {/* 5-level progress bar */}
                          <div className="grid grid-cols-5 gap-1.5 mb-4">
                            {[1, 2, 3, 4, 5].map((lvl) => (
                              <div
                                key={lvl}
                                className={`h-1.5 rounded-full transition-colors ${
                                  currentLevel >= lvl
                                    ? theme.progressFill
                                    : 'bg-slate-800'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Purchase Action */}
                        {isMax ? (
                          <div
                            className={`flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg border text-xs font-bold ${theme.maxBox}`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Nível Máximo</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuy(item)}
                            className={`flex items-center justify-between w-full py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                              canAfford
                                ? `${theme.buyBtn} cursor-pointer`
                                : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <span>Melhorar ({nextLabel})</span>
                            <span className="flex items-center gap-1 font-mono-tabular">
                              <Coins className="w-3.5 h-3.5" />
                              <span>{nextCost}</span>
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
}
