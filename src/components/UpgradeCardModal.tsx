import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Coins,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { CardDefinition, CardRarity } from '../game/types';
import { CardIcon } from './CardIcon';

interface UpgradeCardModalProps {
  mode?: 'level_up' | 'shooting_star';
  level: number;
  cards: CardDefinition[];
  acquiredCards: Record<string, number>;
  coins: number;
  rerollCost: number;
  onReroll: () => void;
  onSelect: (card: CardDefinition) => void;
}

const RARITY_STYLES: Record<
  CardRarity,
  {
    label: string;
    border: string;
    bg: string;
    backBg: string;
    backBorder: string;
    emblemBg: string;
    emblemBorder: string;
    textAccent: string;
    topBar: string;
    hoverShadow: string;
  }
> = {
  comum: {
    label: 'Comum · Carta Azul',
    border: 'border-sky-500/60 hover:border-sky-400',
    bg: 'bg-slate-900/95',
    backBg: 'bg-sky-600',
    backBorder: 'border-sky-300',
    emblemBg: 'bg-sky-950/80',
    emblemBorder: 'border-sky-500/40',
    textAccent: 'text-sky-400',
    topBar: 'bg-sky-500',
    hoverShadow: 'hover:shadow-[0_12px_32px_-8px_rgba(56,189,248,0.4)]',
  },
  rara: {
    label: 'Rara · Carta Laranja',
    border: 'border-orange-500/70 hover:border-orange-400',
    bg: 'bg-slate-900/95',
    backBg: 'bg-orange-600',
    backBorder: 'border-orange-300',
    emblemBg: 'bg-orange-950/75',
    emblemBorder: 'border-orange-500/45',
    textAccent: 'text-orange-400',
    topBar: 'bg-orange-500',
    hoverShadow: 'hover:shadow-[0_12px_32px_-8px_rgba(249,115,22,0.45)]',
  },
  epica: {
    label: 'Épica · Carta Roxa',
    border: 'border-purple-500/80 hover:border-purple-400',
    bg: 'bg-slate-900/95',
    backBg: 'bg-purple-600',
    backBorder: 'border-purple-300',
    emblemBg: 'bg-purple-950/80',
    emblemBorder: 'border-purple-500/50',
    textAccent: 'text-purple-400',
    topBar: 'bg-purple-500',
    hoverShadow: 'hover:shadow-[0_12px_32px_-8px_rgba(168,85,247,0.5)]',
  },
  especial: {
    label: 'Especial · Carta Amarela',
    border: 'border-yellow-400/80 hover:border-yellow-300',
    bg: 'bg-slate-900/95',
    backBg: 'bg-yellow-500',
    backBorder: 'border-yellow-200',
    emblemBg: 'bg-yellow-950/75',
    emblemBorder: 'border-yellow-400/55',
    textAccent: 'text-yellow-300',
    topBar: 'bg-yellow-400',
    hoverShadow: 'hover:shadow-[0_12px_32px_-8px_rgba(250,204,21,0.48)]',
  },
};

export function UpgradeCardModal({
  mode = 'level_up',
  level,
  cards,
  acquiredCards,
  coins,
  rerollCost,
  onReroll,
  onSelect,
}: UpgradeCardModalProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const [dealtCount, setDealtCount] = useState(0);
  const [flippedCount, setFlippedCount] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [revealSeed, setRevealSeed] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const isFree = rerollCost === 0;
  const canAfford = isFree || coins >= rerollCost;
  const hasManyCards = cards.length >= 4;
  const cardsKey = cards.map((c) => c.id).join('|');

  useEffect(() => {
    const rafId = requestAnimationFrame(() => setModalVisible(true));
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Staggered card deal from bottom (face-down) -> staggered rapid flip -> reveal text & reroll
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDealtCount(cards.length);
      setFlippedCount(cards.length);
      setControlsVisible(true);
      return;
    }

    setDealtCount(0);
    setFlippedCount(0);
    setControlsVisible(false);

    const timers: number[] = [];
    const dealStart = 55;
    const dealStep = Math.min(105, Math.round(330 / Math.max(1, cards.length)));
    const flipStart = dealStart + cards.length * dealStep + 80;
    const flipStep = Math.min(115, Math.round(360 / Math.max(1, cards.length)));

    cards.forEach((card, index) => {
      const dealTimer = window.setTimeout(() => {
        setDealtCount((prev) => Math.max(prev, index + 1));
        soundEngine.playCardDeal(index);
      }, dealStart + index * dealStep);
      timers.push(dealTimer);

      const flipTimer = window.setTimeout(() => {
        setFlippedCount((prev) => Math.max(prev, index + 1));
        soundEngine.playCardFlip(index, card.rarity);
      }, flipStart + index * flipStep);
      timers.push(flipTimer);
    });

    const revealControlsTimer = window.setTimeout(() => {
      setControlsVisible(true);
    }, flipStart + Math.max(0, cards.length - 1) * flipStep + 220);
    timers.push(revealControlsTimer);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [cardsKey, revealSeed]);

  const handleConfirmCard = useCallback(
    (card: CardDefinition) => {
      if (!controlsVisible || closing) return;
      setClosing(true);
      window.setTimeout(() => {
        onSelect(card);
      }, 145);
    },
    [closing, controlsVisible, onSelect]
  );

  const handleRerollClick = () => {
    if (!controlsVisible || closing || !canAfford) return;
    setControlsVisible(false);
    setDealtCount(0);
    setFlippedCount(0);
    setRevealSeed((prev) => prev + 1);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
    onReroll();
  };

  const scrollCardsBy = (direction: -1 | 1) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollBy({
      left: direction * 290,
      behavior: 'smooth',
    });
  };

  // Keyboard 1..N selection once cards & controls are revealed
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!controlsVisible || closing) return;
      const num = Number(e.key);
      if (num >= 1 && num <= cards.length) {
        e.preventDefault();
        handleConfirmCard(cards[num - 1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cards, closing, controlsVisible, handleConfirmCard]);

  return (
    <div
      className={`fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto transition-all duration-150 ${
        closing
          ? 'opacity-0 scale-[0.98]'
          : modalVisible
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="levelup-heading"
    >
      {/* Top-right Coin Counter (level-up reroll currency, appears after cards reveal) */}
      {mode === 'level_up' && (
        <div
          className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-40 flex items-center gap-2 bg-slate-950/90 border border-amber-500/45 rounded-xl px-3.5 py-2 shadow-lg transition-all duration-200 ${
            controlsVisible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 -translate-y-2 pointer-events-none'
          }`}
        >
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="font-mono-tabular font-bold text-sm text-amber-300">
            {coins.toLocaleString('pt-BR')}
          </span>
        </div>
      )}

      <div className="w-full max-w-5xl flex flex-col items-center my-auto py-8">
        {/* Header: Top badge is visible right away; subtitle fades in after cards flip */}
        <div className="text-center mb-6">
          <div
            className={`text-xs font-medium tracking-wide mb-1 flex items-center justify-center gap-2 ${
              mode === 'shooting_star' ? 'text-yellow-300' : 'text-sky-400'
            }`}
          >
            {mode === 'shooting_star' ? (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Estrela Cadente Interceptada</span>
              </>
            ) : (
              <>
                <ArrowUpRight className="w-4 h-4" />
                <span>Nível {level} alcançado</span>
              </>
            )}
          </div>
          <h2
            id="levelup-heading"
            className={`text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight transition-all duration-200 ${
              controlsVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-2'
            }`}
          >
            {mode === 'shooting_star'
              ? 'Escolha um upgrade especial passivo'
              : 'Escolha uma carta de melhoria'}
          </h2>
        </div>

        <div className="relative w-full max-w-5xl flex items-center justify-center">
          {hasManyCards && controlsVisible && (
            <button
              type="button"
              onClick={() => scrollCardsBy(-1)}
              aria-label="Rolar cartas para a esquerda"
              className="hidden sm:flex items-center justify-center w-10 h-10 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-purple-400/45 text-purple-200 mr-2 shrink-0 transition-colors cursor-pointer shadow-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div
            ref={scrollContainerRef}
            className={
              hasManyCards
                ? 'cards-horizontal-scroll flex flex-nowrap items-stretch gap-4 w-full overflow-x-auto px-3 py-4 snap-x snap-mandatory'
                : cards.length === 2
                  ? 'grid gap-5 w-full justify-center grid-cols-1 sm:grid-cols-2 max-w-2xl'
                  : 'grid gap-4 w-full justify-center grid-cols-1 sm:grid-cols-3 max-w-4xl'
            }
          >
            {cards.map((card, index) => {
              const style = RARITY_STYLES[card.rarity];
              const stacks = acquiredCards[card.id] || 0;
              const isDealt = index < dealtCount;
              const isFlipped = index < flippedCount;

              return (
                <div
                  key={`${revealSeed}-${card.id}`}
                  className={`card-perspective transition-[transform,opacity] duration-250 ease-out ${
                    hasManyCards ? 'w-[248px] sm:w-[268px] shrink-0 snap-center' : ''
                  }`}
                  style={{
                    opacity: isDealt ? 1 : 0,
                    transform: isDealt ? 'translateY(0px)' : 'translateY(84px)',
                  }}
                >
                <div
                  className={
                    isFlipped && !closing
                      ? 'animate-card-gentle-sway hover:[animation-play-state:paused]'
                      : ''
                  }
                  style={
                    isFlipped
                      ? { animationDelay: `${index * 0.42}s` }
                      : undefined
                  }
                >
                  <button
                    type="button"
                    disabled={!controlsVisible || closing}
                    onClick={() => handleConfirmCard(card)}
                    className={`group relative w-full text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      controlsVisible && !closing
                        ? 'cursor-pointer'
                        : 'cursor-default'
                    }`}
                  >
                    {/* 3D Flipper Container */}
                    <div
                      className="card-preserve-3d relative w-full min-h-[300px] sm:min-h-[336px] transition-transform duration-300 ease-out"
                      style={{
                        transform: isFlipped
                          ? 'rotateY(0deg)'
                          : 'rotateY(180deg)',
                      }}
                    >
                      {/* FRONT FACE (Revealed Card) */}
                      <div
                        className={`card-backface-hidden absolute inset-0 flex flex-col rounded-xl border-2 ${style.border} ${style.bg} ${style.hoverShadow} overflow-hidden transition-transform duration-150 ${
                          controlsVisible ? 'group-hover:-translate-y-1.5' : ''
                        }`}
                      >
                        <div className={`h-1.5 w-full ${style.topBar}`} />

                        <div className="flex flex-col flex-1 p-5">
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-4">
                            <span className={style.textAccent}>
                              {style.label}
                            </span>
                            {stacks > 0 && (
                              <span className="font-mono-tabular text-slate-400">
                                Nível {stacks + 1}
                              </span>
                            )}
                          </div>

                          <div
                            className={`w-full h-28 rounded-lg border ${style.emblemBorder} ${style.emblemBg} flex items-center justify-center mb-4 relative overflow-hidden`}
                          >
                            <div
                              className={`transition-transform duration-150 group-hover:scale-110 ${style.textAccent}`}
                            >
                              <CardIcon icon={card.icon} className="w-12 h-12" />
                            </div>
                          </div>

                          <h3 className="text-lg font-bold text-slate-50 leading-snug mb-2">
                            {card.name}
                          </h3>
                          <p className="text-sm text-slate-300 leading-relaxed flex-1">
                            {card.description}
                          </p>

                          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                            <span>{index < 9 ? `Tecla ${index + 1}` : 'Clique'}</span>
                            <span className={`font-semibold ${style.textAccent}`}>
                              Equipar carta
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* BACK FACE (Pure rarity color + centered question mark, nothing else) */}
                      <div
                        className={`card-backface-hidden absolute inset-0 rounded-xl border-2 ${style.backBorder} ${style.backBg} flex items-center justify-center shadow-xl`}
                        style={{ transform: 'rotateY(180deg)' }}
                      >
                        <span className="font-display text-6xl sm:text-7xl font-black text-white/95 select-none">
                          ?
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
          </div>

          {hasManyCards && controlsVisible && (
            <button
              type="button"
              onClick={() => scrollCardsBy(1)}
              aria-label="Rolar cartas para a direita"
              className="hidden sm:flex items-center justify-center w-10 h-10 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-purple-400/45 text-purple-200 ml-2 shrink-0 transition-colors cursor-pointer shadow-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {hasManyCards && (
          <p
            className={`mt-1 text-xs text-slate-400 transition-opacity duration-200 ${
              controlsVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            Role horizontalmente para ver todas as {cards.length} opções
          </p>
        )}

        {/* Reroll Button below the cards (only in standard level-up mode) */}
        {mode === 'level_up' && (
          <div
            className={`mt-6 flex flex-col items-center gap-1.5 transition-all duration-200 ${
              controlsVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-2 pointer-events-none'
            }`}
          >
            <button
              type="button"
              disabled={!canAfford || !controlsVisible || closing}
              onClick={handleRerollClick}
              className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl border text-sm font-bold transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 ${
                canAfford
                  ? 'bg-slate-900/95 hover:bg-slate-800 border-purple-400/55 hover:border-purple-300 text-slate-100 hover:-translate-y-0.5 cursor-pointer shadow-lg'
                  : 'bg-slate-900/60 border-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <RefreshCw className="w-4 h-4 text-purple-300" />
              <span>Rerrolar Cartas</span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              {isFree ? (
                <span className="font-mono-tabular text-emerald-400">Grátis</span>
              ) : (
                <span
                  className={`inline-flex items-center gap-1 font-mono-tabular ${
                    canAfford ? 'text-amber-300' : 'text-slate-500'
                  }`}
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>{rerollCost.toLocaleString('pt-BR')}</span>
                </span>
              )}
            </button>
            {!canAfford && (
              <span className="text-xs text-slate-400">
                Moedas insuficientes para rerrolar
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
