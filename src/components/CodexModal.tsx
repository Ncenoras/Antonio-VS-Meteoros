import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  ChevronLeft,
  ChevronRight,
  Database,
  Layers,
  Orbit,
  Sparkles,
  X,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  CARD_BESTIARY_ENTRIES,
  CodexEventId,
  EVENT_BESTIARY_ENTRIES,
  METEOR_BESTIARY_ENTRIES,
  SpecimenId,
} from '../game/bestiary';
import { CARD_BY_ID } from '../game/cards';
import {
  ALL_FICHAS,
  getRequiredCardsForFicha,
} from '../game/fichas';
import {
  renderBestiarySpecimen,
  renderEventBestiaryPreview,
} from '../game/renderer';
import { CardRarity } from '../game/types';
import { CardIcon } from './CardIcon';
import { CardShaderOverlay, useCardTiltShader } from './CardShaderOverlay';
import { FichaToken } from './FichaToken';

interface CodexModalProps {
  onClose: () => void;
}

type CodexView = 'hub' | 'cards' | 'fichas' | 'meteors' | 'events';
type CardFilter = 'all' | CardRarity;
type FichaFilter = 'all' | 'comum' | 'rara' | 'epica';
type MeteorFilter = 'all' | 'Meteoro' | 'Chefe';
type EventFilter = 'all' | 'Evento de Onda' | 'Estrela Cadente';

const CARD_RARITY_THEME: Record<
  CardRarity,
  {
    border: string;
    emblemBg: string;
    emblemBorder: string;
    accentText: string;
    topBar: string;
    glow: string;
  }
> = {
  comum: {
    border: 'border-sky-400/75',
    emblemBg: 'bg-sky-950/75',
    emblemBorder: 'border-sky-400/45',
    accentText: 'text-sky-300',
    topBar: 'bg-sky-400',
    glow: 'shadow-[0_0_28px_rgba(56,189,248,0.28)]',
  },
  rara: {
    border: 'border-orange-400/80',
    emblemBg: 'bg-orange-950/75',
    emblemBorder: 'border-orange-400/45',
    accentText: 'text-orange-300',
    topBar: 'bg-orange-400',
    glow: 'shadow-[0_0_28px_rgba(249,115,22,0.3)]',
  },
  epica: {
    border: 'border-purple-400/85',
    emblemBg: 'bg-purple-950/80',
    emblemBorder: 'border-purple-400/55',
    accentText: 'text-purple-300',
    topBar: 'bg-purple-400',
    glow: 'shadow-[0_0_32px_rgba(168,85,247,0.38)]',
  },
  especial: {
    border: 'border-yellow-400/85',
    emblemBg: 'bg-yellow-950/75',
    emblemBorder: 'border-yellow-400/55',
    accentText: 'text-yellow-300',
    topBar: 'bg-yellow-400',
    glow: 'shadow-[0_0_32px_rgba(250,204,21,0.38)]',
  },
};

function SpecimenPreviewCanvas({ specimenId }: { specimenId: SpecimenId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const start = performance.now();

    const drawFrame = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(220, Math.floor(rect.width));
      const height = Math.max(180, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (
        canvas.width !== Math.floor(width * dpr) ||
        canvas.height !== Math.floor(height * dpr)
      ) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const elapsed = prefersReducedMotion ? 0.5 : (now - start) / 1000;
      renderBestiarySpecimen(ctx, width, height, specimenId, elapsed);

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [specimenId]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-56 sm:h-64 block rounded-lg border border-purple-500/40 bg-[#06020e]"
    />
  );
}

function EventPreviewCanvas({ eventId }: { eventId: CodexEventId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const start = performance.now();

    const drawFrame = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(220, Math.floor(rect.width));
      const height = Math.max(180, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (
        canvas.width !== Math.floor(width * dpr) ||
        canvas.height !== Math.floor(height * dpr)
      ) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const elapsed = prefersReducedMotion ? 0.5 : (now - start) / 1000;
      renderEventBestiaryPreview(ctx, width, height, eventId, elapsed);

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [eventId]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-56 sm:h-64 block rounded-lg border border-purple-500/40 bg-[#06020e]"
    />
  );
}

export function CodexModal({ onClose }: CodexModalProps) {
  const [view, setView] = useState<CodexView>('hub');
  const [glitchTick, setGlitchTick] = useState(1);
  const [cardFilter, setCardFilter] = useState<CardFilter>('all');
  const [selectedCardId, setSelectedCardId] = useState<string>(
    CARD_BESTIARY_ENTRIES[0].card.id
  );
  const [fichaFilter, setFichaFilter] = useState<FichaFilter>('all');
  const [selectedFichaId, setSelectedFichaId] = useState<string>(
    ALL_FICHAS[0].cardId
  );
  const [meteorFilter, setMeteorFilter] = useState<MeteorFilter>('all');
  const [selectedMeteorId, setSelectedMeteorId] = useState<SpecimenId>(
    METEOR_BESTIARY_ENTRIES[0].id
  );
  const [eventFilter, setEventFilter] = useState<EventFilter>('all');
  const [selectedEventId, setSelectedEventId] = useState<CodexEventId>(
    EVENT_BESTIARY_ENTRIES[0].id
  );

  const codexSoundHandledRef = useRef(false);

  const triggerViewGlitch = () => {
    setGlitchTick((prev) => prev + 1);
  };

  const navigateView = (nextView: CodexView) => {
    codexSoundHandledRef.current = true;
    soundEngine.unlock();
    soundEngine.playCodexGlitchNav();
    setView(nextView);
    triggerViewGlitch();
  };

  const handleCloseCodex = () => {
    codexSoundHandledRef.current = true;
    soundEngine.unlock();
    soundEngine.playCodexClose();
    onClose();
  };

  const filteredCards = useMemo(() => {
    if (cardFilter === 'all') return CARD_BESTIARY_ENTRIES;
    return CARD_BESTIARY_ENTRIES.filter((entry) => entry.card.rarity === cardFilter);
  }, [cardFilter]);

  const activeCardEntry = useMemo(() => {
    return (
      filteredCards.find((entry) => entry.card.id === selectedCardId) ??
      filteredCards[0] ??
      CARD_BESTIARY_ENTRIES[0]
    );
  }, [filteredCards, selectedCardId]);

  const filteredFichas = useMemo(() => {
    if (fichaFilter === 'all') return ALL_FICHAS;
    return ALL_FICHAS.filter((ficha) => ficha.rarity === fichaFilter);
  }, [fichaFilter]);

  const activeFicha = useMemo(() => {
    return (
      filteredFichas.find((ficha) => ficha.cardId === selectedFichaId) ??
      filteredFichas[0] ??
      ALL_FICHAS[0]
    );
  }, [filteredFichas, selectedFichaId]);

  const filteredMeteors = useMemo(() => {
    if (meteorFilter === 'all') return METEOR_BESTIARY_ENTRIES;
    return METEOR_BESTIARY_ENTRIES.filter(
      (entry) => entry.classification === meteorFilter
    );
  }, [meteorFilter]);

  const activeMeteorEntry = useMemo(() => {
    return (
      filteredMeteors.find((entry) => entry.id === selectedMeteorId) ??
      filteredMeteors[0] ??
      METEOR_BESTIARY_ENTRIES[0]
    );
  }, [filteredMeteors, selectedMeteorId]);

  const stepCard = (delta: number) => {
    const idx = filteredCards.findIndex(
      (entry) => entry.card.id === activeCardEntry.card.id
    );
    if (idx === -1 || filteredCards.length === 0) return;
    const nextIdx = (idx + delta + filteredCards.length) % filteredCards.length;
    setSelectedCardId(filteredCards[nextIdx].card.id);
  };

  const stepFicha = (delta: number) => {
    const idx = filteredFichas.findIndex(
      (ficha) => ficha.cardId === activeFicha.cardId
    );
    if (idx === -1 || filteredFichas.length === 0) return;
    const nextIdx = (idx + delta + filteredFichas.length) % filteredFichas.length;
    setSelectedFichaId(filteredFichas[nextIdx].cardId);
  };

  const stepMeteor = (delta: number) => {
    const idx = filteredMeteors.findIndex(
      (entry) => entry.id === activeMeteorEntry.id
    );
    if (idx === -1 || filteredMeteors.length === 0) return;
    const nextIdx =
      (idx + delta + filteredMeteors.length) % filteredMeteors.length;
    setSelectedMeteorId(filteredMeteors[nextIdx].id);
  };

  const filteredEvents = useMemo(() => {
    if (eventFilter === 'all') return EVENT_BESTIARY_ENTRIES;
    return EVENT_BESTIARY_ENTRIES.filter(
      (entry) => entry.classification === eventFilter
    );
  }, [eventFilter]);

  const activeEventEntry = useMemo(() => {
    return (
      filteredEvents.find((entry) => entry.id === selectedEventId) ??
      filteredEvents[0] ??
      EVENT_BESTIARY_ENTRIES[0]
    );
  }, [filteredEvents, selectedEventId]);

  const stepEvent = (delta: number) => {
    const idx = filteredEvents.findIndex(
      (entry) => entry.id === activeEventEntry.id
    );
    if (idx === -1 || filteredEvents.length === 0) return;
    const nextIdx =
      (idx + delta + filteredEvents.length) % filteredEvents.length;
    setSelectedEventId(filteredEvents[nextIdx].id);
  };

  const cardTheme = CARD_RARITY_THEME[activeCardEntry.card.rarity];
  const codexCardTilt = useCardTiltShader(
    activeCardEntry.card.rarity,
    view === 'cards'
  );

  return (
    <div
      data-codex-root="true"
      onClickCapture={() => {
        codexSoundHandledRef.current = false;
      }}
      onClick={() => {
        if (!codexSoundHandledRef.current) {
          soundEngine.unlock();
          soundEngine.playCodexClick();
        }
        codexSoundHandledRef.current = false;
      }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/90 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="codex-title"
    >
      {/* Outer CRT Hardware Bezel */}
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl bg-[#11081f] border-2 border-purple-500/45 p-2.5 sm:p-4 shadow-2xl shadow-purple-950/60">
        {/* Inner CRT Phosphor Screen */}
        <div className="relative flex-1 min-h-0 flex flex-col rounded-xl bg-[#070210] border border-purple-400/35 overflow-hidden">
          {/* Subtle CRT Scanline + Vignette Overlay */}
          <div
            className="pointer-events-none absolute inset-0 z-20 crt-purple-scanlines opacity-75"
            aria-hidden="true"
          />
          <div
            key={`scan-${glitchTick}`}
            className="pointer-events-none absolute inset-x-0 top-0 h-16 z-20 bg-gradient-to-b from-transparent via-purple-400/20 to-transparent animate-codex-scan-sweep"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(3,1,8,0.68)_100%)]"
            aria-hidden="true"
          />

          {/* Top CRT Terminal Bar */}
          <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-3.5 border-b border-purple-500/30 bg-purple-950/25">
            <div className="flex items-center gap-3 min-w-0">
              {view !== 'hub' && (
                <button
                  type="button"
                  onClick={() => navigateView('hub')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-950/60 hover:bg-purple-900/70 border border-purple-400/40 text-purple-200 text-xs font-mono-tabular font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar</span>
                </button>
              )}

              <div className="flex items-center gap-2.5 min-w-0">
                <Database className="w-5 h-5 text-purple-300 shrink-0" />
                <h2
                  id="codex-title"
                  className="font-mono-tabular text-base sm:text-lg font-bold text-purple-100 tracking-wide truncate"
                >
                  {view === 'hub'
                    ? 'Banco de Dados Orbital'
                    : view === 'cards'
                      ? 'Arquivo de Cartas'
                      : view === 'fichas'
                        ? 'Arquivo de Fichas'
                        : view === 'meteors'
                          ? 'Bestiário de Meteoros'
                          : 'Arquivo de Eventos'}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseCodex}
              aria-label="Fechar Dados"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-950/60 hover:bg-purple-900/70 border border-purple-400/40 text-purple-200 text-xs font-mono-tabular font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
            >
              <X className="w-4 h-4" />
              <span>Fechar</span>
            </button>
          </header>

          {/* Main CRT Content */}
          <div
            key={`view-${view}-${glitchTick}`}
            className="relative z-10 flex-1 min-h-0 overflow-y-auto p-5 sm:p-7 animate-codex-view-glitch"
          >
            {view === 'hub' && (
              <div className="h-full flex flex-col justify-center py-4 sm:py-6">
                <div className="grid grid-cols-2 gap-4 sm:gap-5 max-w-[420px] sm:max-w-[460px] mx-auto w-full">
                  <button
                    type="button"
                    onClick={() => navigateView('cards')}
                    className="group aspect-square rounded-2xl bg-purple-950/35 hover:bg-purple-900/45 border border-purple-400/45 hover:border-purple-300 p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-3 transition-all duration-150 hover:-translate-y-1 shadow-[0_0_24px_rgba(147,51,234,0.14)] hover:shadow-[0_0_32px_rgba(168,85,247,0.32)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-purple-900/60 border border-purple-400/45 flex items-center justify-center text-purple-200 group-hover:scale-105 transition-transform">
                      <Layers className="w-7 h-7" />
                    </div>
                    <h4 className="font-display text-xl sm:text-2xl font-bold text-purple-50">
                      Cartas
                    </h4>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateView('fichas')}
                    className="group aspect-square rounded-2xl bg-purple-950/35 hover:bg-purple-900/45 border border-purple-400/45 hover:border-purple-300 p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-3 transition-all duration-150 hover:-translate-y-1 shadow-[0_0_24px_rgba(147,51,234,0.14)] hover:shadow-[0_0_32px_rgba(168,85,247,0.32)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-purple-900/60 border border-purple-400/45 flex items-center justify-center text-purple-200 group-hover:scale-105 transition-transform">
                      <Award className="w-7 h-7" />
                    </div>
                    <h4 className="font-display text-xl sm:text-2xl font-bold text-purple-50">
                      Fichas
                    </h4>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateView('meteors')}
                    className="group aspect-square rounded-2xl bg-purple-950/35 hover:bg-purple-900/45 border border-purple-400/45 hover:border-purple-300 p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-3 transition-all duration-150 hover:-translate-y-1 shadow-[0_0_24px_rgba(147,51,234,0.14)] hover:shadow-[0_0_32px_rgba(168,85,247,0.32)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-purple-900/60 border border-purple-400/45 flex items-center justify-center text-purple-200 group-hover:scale-105 transition-transform">
                      <Orbit className="w-7 h-7" />
                    </div>
                    <h4 className="font-display text-xl sm:text-2xl font-bold text-purple-50">
                      Meteoros
                    </h4>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateView('events')}
                    className="group aspect-square rounded-2xl bg-purple-950/35 hover:bg-purple-900/45 border border-purple-400/45 hover:border-purple-300 p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-3 transition-all duration-150 hover:-translate-y-1 shadow-[0_0_24px_rgba(147,51,234,0.14)] hover:shadow-[0_0_32px_rgba(168,85,247,0.32)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-purple-900/60 border border-purple-400/45 flex items-center justify-center text-purple-200 group-hover:scale-105 transition-transform">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <h4 className="font-display text-xl sm:text-2xl font-bold text-purple-50">
                      Eventos
                    </h4>
                  </button>
                </div>
              </div>
            )}

            {view === 'cards' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Column: Filter + Card Catalog List */}
                <div className="lg:col-span-5 flex flex-col gap-3">
                  <div
                    className="flex items-center gap-1 p-1 rounded-lg bg-purple-950/50 border border-purple-500/35"
                    role="tablist"
                    aria-label="Filtrar cartas por raridade"
                  >
                    {(
                      [
                        { id: 'all', label: 'Todas' },
                        { id: 'comum', label: 'Comuns' },
                        { id: 'rara', label: 'Raras' },
                        { id: 'epica', label: 'Épicas' },
                        { id: 'especial', label: 'Lendárias' },
                      ] as const
                    ).map((tab) => {
                      const active = cardFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setCardFilter(tab.id);
                            const first =
                              tab.id === 'all'
                                ? CARD_BESTIARY_ENTRIES[0]
                                : CARD_BESTIARY_ENTRIES.find(
                                    (c) => c.card.rarity === tab.id
                                  );
                            if (first) setSelectedCardId(first.card.id);
                          }}
                          className={`flex-1 py-1.5 px-2 rounded-md font-mono-tabular text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-purple-500/35 text-purple-50 border border-purple-300/50'
                              : 'text-purple-300/75 hover:text-purple-100'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="max-h-[300px] lg:max-h-[450px] overflow-y-auto pr-1">
                    <div key={cardFilter} className="space-y-1.5 animate-tab-in">
                    {filteredCards.map(({ card, meta }) => {
                      const isSelected = card.id === activeCardEntry.card.id;
                      const theme = CARD_RARITY_THEME[card.rarity];
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => setSelectedCardId(card.id)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-purple-900/45 border-purple-300/70 text-purple-50'
                              : 'bg-purple-950/25 border-purple-500/20 text-purple-200/85 hover:bg-purple-950/50 hover:border-purple-400/40'
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-md border ${theme.emblemBorder} ${theme.emblemBg} flex items-center justify-center shrink-0 ${theme.accentText}`}
                          >
                            <CardIcon icon={card.icon} className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-sm truncate">
                              {card.name}
                            </div>
                            <div className={`font-mono-tabular text-xs ${theme.accentText}`}>
                              {meta.rarityLabel}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                    </div>
                  </div>
                </div>

                {/* Right Column: Swaying Animated Card Showcase & CRT Details */}
                <div className="lg:col-span-7 flex flex-col gap-4 rounded-xl bg-purple-950/25 border border-purple-500/35 p-4 sm:p-5">
                  {/* Card Stage with Left-Right Continuous Sway */}
                  <div className="relative rounded-lg border border-purple-500/35 bg-[#05010c] px-4 py-6 flex flex-col items-center justify-center overflow-hidden min-h-[285px]">
                    <div className="absolute inset-x-0 top-3 px-3 flex items-center justify-between z-10">
                      <button
                        type="button"
                        onClick={() => stepCard(-1)}
                        aria-label="Carta anterior"
                        className="w-9 h-9 rounded-lg bg-purple-950/75 hover:bg-purple-900/80 border border-purple-400/40 text-purple-200 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="font-mono-tabular text-xs text-purple-300/80">
                        {filteredCards.findIndex(
                          (c) => c.card.id === activeCardEntry.card.id
                        ) + 1}{' '}
                        / {filteredCards.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => stepCard(1)}
                        aria-label="Próxima carta"
                        className="w-9 h-9 rounded-lg bg-purple-950/75 hover:bg-purple-900/80 border border-purple-400/40 text-purple-200 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Swaying Card Replica with Tilt Shader */}
                    <div
                      key={activeCardEntry.card.id}
                      className="animate-card-sway hover:[animation-play-state:paused] mt-6"
                    >
                      <div
                        {...codexCardTilt.handlers}
                        className={`relative w-52 sm:w-56 rounded-xl border-2 ${cardTheme.border} bg-[#0e071c] ${cardTheme.glow} overflow-hidden`}
                        style={{
                          transform: codexCardTilt.transformStyle,
                          transition: codexCardTilt.transitionStyle,
                        }}
                      >
                        <CardShaderOverlay
                          tilt={codexCardTilt.tilt}
                          rarity={activeCardEntry.card.rarity}
                          enabled={view === 'cards'}
                        />
                        <div className={`h-1.5 w-full ${cardTheme.topBar}`} />
                        <div className="p-4 flex flex-col">
                          <div className={`font-mono-tabular text-[11px] font-semibold mb-2.5 ${cardTheme.accentText}`}>
                            {activeCardEntry.meta.rarityLabel}
                          </div>
                          <div
                            className={`w-full h-24 rounded-lg border ${cardTheme.emblemBorder} ${cardTheme.emblemBg} flex items-center justify-center mb-3 ${cardTheme.accentText}`}
                          >
                            <CardIcon
                              icon={activeCardEntry.card.icon}
                              className="w-11 h-11"
                            />
                          </div>
                          <h4 className="font-display text-base font-bold text-purple-50 leading-snug mb-1">
                            {activeCardEntry.card.name}
                          </h4>
                          <p className="text-xs text-purple-200/85 leading-relaxed">
                            {activeCardEntry.card.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Bestiary Info */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-purple-500/25 pb-2.5">
                      <h3 className="font-display text-xl font-bold text-purple-50">
                        {activeCardEntry.card.name}
                      </h3>
                      <div className="font-mono-tabular text-xs text-purple-300 flex items-center gap-2">
                        <span className={cardTheme.accentText}>
                          {activeCardEntry.meta.rarityLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{activeCardEntry.meta.baseChance}</span>
                      </div>
                    </div>

                    <div>
                      <div className="font-mono-tabular text-xs font-semibold text-purple-300 mb-1">
                        Função da Carta
                      </div>
                      <p className="text-sm text-purple-100 leading-relaxed">
                        {activeCardEntry.card.description}
                      </p>
                    </div>

                    <div>
                      <div className="font-mono-tabular text-xs font-semibold text-purple-300 mb-1">
                        Acúmulo e Escalonamento
                      </div>
                      <p className="text-sm text-purple-200/90 leading-relaxed">
                        {activeCardEntry.meta.stackingRule}
                      </p>
                    </div>

                    <div>
                      <div className="font-mono-tabular text-xs font-semibold text-purple-300 mb-1">
                        Registro Tático
                      </div>
                      <p className="text-sm text-purple-200/85 leading-relaxed">
                        {activeCardEntry.meta.loreAndTactics}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {view === 'fichas' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Column: Filter + Fichas Catalog List */}
                <div className="lg:col-span-5 flex flex-col gap-3">
                  <div
                    className="flex items-center gap-1 p-1 rounded-lg bg-purple-950/50 border border-purple-500/35"
                    role="tablist"
                    aria-label="Filtrar fichas por categoria"
                  >
                    {(
                      [
                        { id: 'all', label: 'Todas' },
                        { id: 'comum', label: 'Comuns' },
                        { id: 'rara', label: 'Raras' },
                        { id: 'epica', label: 'Épicas' },
                      ] as const
                    ).map((tab) => {
                      const active = fichaFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setFichaFilter(tab.id);
                            const first =
                              tab.id === 'all'
                                ? ALL_FICHAS[0]
                                : ALL_FICHAS.find((f) => f.rarity === tab.id);
                            if (first) setSelectedFichaId(first.cardId);
                          }}
                          className={`flex-1 py-1.5 px-2 rounded-md font-mono-tabular text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-purple-500/35 text-purple-50 border border-purple-300/50'
                              : 'text-purple-300/75 hover:text-purple-100'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="max-h-[300px] lg:max-h-[450px] overflow-y-auto pr-1">
                    <div key={fichaFilter} className="space-y-1.5 animate-tab-in">
                    {filteredFichas.map((ficha) => {
                      const isSelected = ficha.cardId === activeFicha.cardId;
                      const displayName = ficha.name.replace(/^Ficha:\s*/, '');
                      const reqCount = getRequiredCardsForFicha(ficha.rarity);
                      const isEpic = ficha.rarity === 'epica';
                      const isRare = ficha.rarity === 'rara';
                      return (
                        <button
                          key={ficha.cardId}
                          type="button"
                          onClick={() => setSelectedFichaId(ficha.cardId)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-purple-900/45 border-purple-300/70 text-purple-50'
                              : 'bg-purple-950/25 border-purple-500/20 text-purple-200/85 hover:bg-purple-950/50 hover:border-purple-400/40'
                          }`}
                        >
                          <FichaToken
                            icon={ficha.icon}
                            rarity={ficha.rarity}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-sm truncate">
                              {displayName}
                            </div>
                            <div
                              className={`font-mono-tabular text-xs ${
                                isEpic
                                  ? 'text-purple-300'
                                  : isRare
                                    ? 'text-orange-300'
                                    : 'text-sky-300'
                              }`}
                            >
                              {isEpic
                                ? 'Ficha Épica'
                                : isRare
                                  ? 'Ficha Rara'
                                  : 'Ficha Comum'}{' '}
                              · {reqCount} cartas
                            </div>
                          </div>
                        </button>
                      );
                    })}
                    </div>
                  </div>
                </div>

                {/* Right Column: Circular Striped Ficha Showcase & Details */}
                <div className="lg:col-span-7 flex flex-col gap-4 rounded-xl bg-purple-950/25 border border-purple-500/35 p-4 sm:p-5">
                  {/* Ficha 3D Showcase Stage */}
                  <div className="relative rounded-lg border border-purple-500/35 bg-[#05010c] px-4 py-6 flex flex-col items-center justify-center overflow-hidden min-h-[260px]">
                    <div className="absolute inset-x-0 top-3 px-3 flex items-center justify-between z-10">
                      <button
                        type="button"
                        onClick={() => stepFicha(-1)}
                        aria-label="Ficha anterior"
                        className="w-9 h-9 rounded-lg bg-purple-950/75 hover:bg-purple-900/80 border border-purple-400/40 text-purple-200 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="font-mono-tabular text-xs text-purple-300/80">
                        {filteredFichas.findIndex(
                          (f) => f.cardId === activeFicha.cardId
                        ) + 1}{' '}
                        / {filteredFichas.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => stepFicha(1)}
                        aria-label="Próxima ficha"
                        className="w-9 h-9 rounded-lg bg-purple-950/75 hover:bg-purple-900/80 border border-purple-400/40 text-purple-200 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="card-perspective relative flex items-center justify-center mt-5">
                      <div
                        className={`pointer-events-none absolute w-44 h-44 rounded-full blur-xl ${
                          activeFicha.rarity === 'epica'
                            ? 'bg-purple-500/20'
                            : activeFicha.rarity === 'rara'
                              ? 'bg-orange-500/18'
                              : 'bg-sky-500/15'
                        }`}
                        aria-hidden="true"
                      />
                      <div
                        key={activeFicha.cardId}
                        className="animate-ficha-idle-3d card-preserve-3d"
                      >
                        <FichaToken
                          icon={activeFicha.icon}
                          rarity={activeFicha.rarity}
                          size="xl"
                          showBackface
                        />
                      </div>
                    </div>
                  </div>

                  {/* Ficha Info */}
                  {(() => {
                    const reqCount = getRequiredCardsForFicha(activeFicha.rarity);
                    const isEpic = activeFicha.rarity === 'epica';
                    const isRare = activeFicha.rarity === 'rara';
                    return (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-purple-500/25 pb-2.5">
                          <h3 className="font-display text-xl font-bold text-purple-50">
                            {activeFicha.name.replace(/^Ficha:\s*/, '')}
                          </h3>
                          <div className="font-mono-tabular text-xs text-purple-300 flex items-center gap-2">
                            <span
                              className={
                                isEpic
                                  ? 'text-purple-300'
                                  : isRare
                                    ? 'text-orange-300'
                                    : 'text-sky-300'
                              }
                            >
                              {isEpic
                                ? 'Ficha Épica'
                                : isRare
                                  ? 'Ficha Rara'
                                  : 'Ficha Comum'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{reqCount} cartas iguais</span>
                          </div>
                        </div>

                        <div>
                          <div className="font-mono-tabular text-xs font-semibold text-purple-300 mb-1">
                            Poder Especial da Ficha
                          </div>
                          <p className="text-sm text-purple-100 leading-relaxed">
                            {activeFicha.description}
                          </p>
                        </div>

                        <div>
                          <div className="font-mono-tabular text-xs font-semibold text-purple-300 mb-1">
                            Carta Vinculada
                          </div>
                          <p className="text-sm text-purple-200/90 leading-relaxed">
                            {CARD_BY_ID[activeFicha.cardId]?.name ??
                              activeFicha.cardId}{' '}
                            — colete {reqCount} cópias desta carta em uma única
                            partida para desbloquear e ativar esta ficha
                            automaticamente.
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {view === 'meteors' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Column: Filter + Specimen Selector */}
                <div className="lg:col-span-4 flex flex-col gap-3">
                  <div
                    className="flex items-center gap-1 p-1 rounded-lg bg-purple-950/50 border border-purple-500/35"
                    role="tablist"
                    aria-label="Filtrar ameaças espaciais"
                  >
                    {(
                      [
                        { id: 'all', label: 'Todos' },
                        { id: 'Meteoro', label: 'Meteoros' },
                        { id: 'Chefe', label: 'Chefes' },
                      ] as const
                    ).map((tab) => {
                      const active = meteorFilter === tab.id;
                      const isBossTab = tab.id === 'Chefe';
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setMeteorFilter(tab.id);
                            const first =
                              tab.id === 'all'
                                ? METEOR_BESTIARY_ENTRIES[0]
                                : METEOR_BESTIARY_ENTRIES.find(
                                    (m) => m.classification === tab.id
                                  );
                            if (first) setSelectedMeteorId(first.id);
                          }}
                          className={`flex-1 py-1.5 px-2 rounded-md font-mono-tabular text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                            isBossTab
                              ? active
                                ? 'bg-red-600/40 text-red-50 border border-red-400/70'
                                : 'text-red-300/85 hover:text-red-100 hover:bg-red-950/40'
                              : active
                                ? 'bg-purple-500/35 text-purple-50 border border-purple-300/50'
                                : 'text-purple-300/75 hover:text-purple-100'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="max-h-[260px] lg:max-h-[470px] overflow-y-auto pr-1">
                    <div key={meteorFilter} className="space-y-1.5 animate-tab-in">
                    {filteredMeteors.map((specimen) => {
                      const isSelected = specimen.id === activeMeteorEntry.id;
                      const isBoss = specimen.classification === 'Chefe';
                      return (
                        <button
                          key={specimen.id}
                          type="button"
                          onClick={() => setSelectedMeteorId(specimen.id)}
                          className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-lg border text-left transition-colors cursor-pointer ${
                            isBoss
                              ? isSelected
                                ? 'bg-red-950/75 border-red-400/80 text-red-50 shadow-[0_0_16px_rgba(239,68,68,0.25)]'
                                : 'bg-red-950/35 border-red-500/40 text-red-100/90 hover:bg-red-950/60 hover:border-red-400/65'
                              : isSelected
                                ? 'bg-purple-900/45 border-purple-300/70 text-purple-50'
                                : 'bg-purple-950/25 border-purple-500/20 text-purple-200/85 hover:bg-purple-950/50 hover:border-purple-400/40'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-sm truncate">
                              {specimen.name}
                            </div>
                            <div
                              className={`font-mono-tabular text-xs mt-0.5 ${
                                isBoss ? 'text-red-300/90' : 'text-purple-300/85'
                              }`}
                            >
                              {specimen.classification} · {specimen.waveAppearance}
                            </div>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 ${
                              isBoss ? 'text-red-300/85' : 'text-purple-300/75'
                            }`}
                          />
                        </button>
                      );
                    })}
                    </div>
                  </div>
                </div>

                {/* Right Column: Live Animated Specimen Scanner + Stats + Gameplay & Lore */}
                <div className="lg:col-span-8 flex flex-col gap-4 rounded-xl bg-purple-950/25 border border-purple-500/35 p-4 sm:p-5">
                  <div className="relative">
                    <SpecimenPreviewCanvas specimenId={activeMeteorEntry.id} />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                      <button
                        type="button"
                        onClick={() => stepMeteor(-1)}
                        aria-label="Espécime anterior"
                        className="pointer-events-auto w-9 h-9 rounded-lg bg-purple-950/80 hover:bg-purple-900/85 border border-purple-400/40 text-purple-200 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepMeteor(1)}
                        aria-label="Próximo espécime"
                        className="pointer-events-auto w-9 h-9 rounded-lg bg-purple-950/80 hover:bg-purple-900/85 border border-purple-400/40 text-purple-200 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Header */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-purple-500/25 pb-2.5">
                    <h3 className="font-display text-2xl font-bold text-purple-50">
                      {activeMeteorEntry.name}
                    </h3>
                    <span className="font-mono-tabular text-xs font-semibold text-purple-300">
                      {activeMeteorEntry.classification} ·{' '}
                      {activeMeteorEntry.waveAppearance}
                    </span>
                  </div>

                  {/* Vital Metrics */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-lg bg-[#080312] border border-purple-500/30 px-3.5 py-2.5">
                      <div className="font-mono-tabular text-xs text-purple-300/80 mb-0.5">
                        Aparição
                      </div>
                      <div className="font-mono-tabular text-sm font-bold text-purple-100">
                        {activeMeteorEntry.waveAppearance}
                      </div>
                    </div>

                    <div className="rounded-lg bg-[#080312] border border-purple-500/30 px-3.5 py-2.5">
                      <div className="font-mono-tabular text-xs text-purple-300/80 mb-0.5">
                        Vida
                      </div>
                      <div className="font-mono-tabular text-sm font-bold text-purple-100">
                        {activeMeteorEntry.hp}
                      </div>
                    </div>

                    <div className="rounded-lg bg-[#080312] border border-purple-500/30 px-3.5 py-2.5">
                      <div className="font-mono-tabular text-xs text-purple-300/80 mb-0.5">
                        Dano
                      </div>
                      <div className="font-mono-tabular text-sm font-bold text-purple-100">
                        {activeMeteorEntry.damage}
                      </div>
                    </div>
                  </div>

                  {/* Gameplay Description */}
                  <div>
                    <div className="font-mono-tabular text-xs font-semibold text-purple-300 mb-1">
                      Comportamento em Combate
                    </div>
                    <p className="text-sm text-purple-100 leading-relaxed">
                      {activeMeteorEntry.gameplayDescription}
                    </p>
                  </div>

                    {/* Lore Description */}
                    <div className="pt-2 border-t border-purple-500/20">
                      <div className="font-mono-tabular text-xs font-semibold text-purple-300 mb-1">
                        Origem e Formação
                      </div>
                      <p className="text-sm text-purple-200/85 leading-relaxed">
                        {activeMeteorEntry.loreDescription}
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {view === 'events' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Column: Filter + Events Catalog List */}
                <div className="lg:col-span-4 flex flex-col gap-3">
                  <div
                    className="flex items-center gap-1 p-1 rounded-lg bg-purple-950/50 border border-purple-500/35"
                    role="tablist"
                    aria-label="Filtrar eventos"
                  >
                    {(
                      [
                        { id: 'all', label: 'Todos' },
                        { id: 'Evento de Onda', label: 'Ondas' },
                        { id: 'Estrela Cadente', label: 'Estrelas' },
                      ] as const
                    ).map((tab) => {
                      const active = eventFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setEventFilter(tab.id);
                            const first =
                              tab.id === 'all'
                                ? EVENT_BESTIARY_ENTRIES[0]
                                : EVENT_BESTIARY_ENTRIES.find(
                                    (ev) => ev.classification === tab.id
                                  );
                            if (first) setSelectedEventId(first.id);
                          }}
                          className={`flex-1 py-1.5 px-2 rounded-md font-mono-tabular text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-purple-500/35 text-purple-50 border border-purple-300/50'
                              : 'text-purple-300/75 hover:text-purple-100'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="max-h-[260px] lg:max-h-[470px] overflow-y-auto pr-1">
                    <div key={eventFilter} className="space-y-1.5 animate-tab-in">
                      {filteredEvents.map((ev) => {
                        const isSelected = ev.id === activeEventEntry.id;
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setSelectedEventId(ev.id)}
                            className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-lg border text-left transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-purple-900/45 border-purple-300/70 text-purple-50'
                                : 'bg-purple-950/25 border-purple-500/20 text-purple-200/85 hover:bg-purple-950/50 hover:border-purple-400/40'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className="w-3 h-3 rounded-full shrink-0 border border-white/60"
                                style={{
                                  backgroundColor: ev.accentColor,
                                  boxShadow: `0 0 8px ${ev.accentColor}88`,
                                }}
                              />
                              <div className="min-w-0">
                                <div className="font-semibold text-sm truncate">
                                  {ev.name}
                                </div>
                                <div className="font-mono-tabular text-xs text-purple-300/85 mt-0.5 truncate">
                                  {ev.classification}
                                </div>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 shrink-0 text-purple-300/75" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Column: Live Animated Event Preview + Details */}
                <div className="lg:col-span-8 flex flex-col gap-4 rounded-xl bg-purple-950/25 border border-purple-500/35 p-4 sm:p-5">
                  <div className="relative">
                    <EventPreviewCanvas eventId={activeEventEntry.id} />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                      <button
                        type="button"
                        onClick={() => stepEvent(-1)}
                        aria-label="Evento anterior"
                        className="pointer-events-auto w-9 h-9 rounded-lg bg-purple-950/80 hover:bg-purple-900/85 border border-purple-400/40 text-purple-200 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepEvent(1)}
                        aria-label="Próximo evento"
                        className="pointer-events-auto w-9 h-9 rounded-lg bg-purple-950/80 hover:bg-purple-900/85 border border-purple-400/40 text-purple-200 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Header */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-purple-500/25 pb-2.5">
                    <h3 className="font-display text-2xl font-bold text-purple-50">
                      {activeEventEntry.name}
                    </h3>
                    <span className="font-mono-tabular text-xs font-semibold text-purple-300">
                      {activeEventEntry.classification}
                    </span>
                  </div>

                  {/* Vital Metrics */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-lg bg-[#080312] border border-purple-500/30 px-3.5 py-2.5">
                      <div className="font-mono-tabular text-xs text-purple-300/80 mb-0.5">
                        Aparição
                      </div>
                      <div className="font-mono-tabular text-xs sm:text-sm font-bold text-purple-100">
                        {activeEventEntry.frequency}
                      </div>
                    </div>

                    <div className="rounded-lg bg-[#080312] border border-purple-500/30 px-3.5 py-2.5">
                      <div className="font-mono-tabular text-xs text-purple-300/80 mb-0.5">
                        Formato
                      </div>
                      <div className="font-mono-tabular text-xs sm:text-sm font-bold text-purple-100">
                        {activeEventEntry.durationOrFormat}
                      </div>
                    </div>

                    <div className="rounded-lg bg-[#080312] border border-purple-500/30 px-3.5 py-2.5">
                      <div className="font-mono-tabular text-xs text-purple-300/80 mb-0.5">
                        Efeito
                      </div>
                      <div className="font-mono-tabular text-xs sm:text-sm font-bold text-purple-100">
                        {activeEventEntry.effectSummary}
                      </div>
                    </div>
                  </div>

                  {/* Timeline Legend */}
                  <div>
                    <div className="font-mono-tabular text-xs font-semibold text-purple-300 mb-1">
                      Indicador na Linha do Tempo
                    </div>
                    <p className="text-sm text-purple-100 leading-relaxed">
                      {activeEventEntry.timelineHint}
                    </p>
                  </div>

                  {/* Gameplay Description */}
                  <div>
                    <div className="font-mono-tabular text-xs font-semibold text-purple-300 mb-1">
                      Comportamento e Regras
                    </div>
                    <p className="text-sm text-purple-100 leading-relaxed">
                      {activeEventEntry.gameplayDescription}
                    </p>
                  </div>

                  {/* Lore Description */}
                  <div className="pt-2 border-t border-purple-500/20">
                    <div className="font-mono-tabular text-xs font-semibold text-purple-300 mb-1">
                      Registro Orbital
                    </div>
                    <p className="text-sm text-purple-200/85 leading-relaxed">
                      {activeEventEntry.loreDescription}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
