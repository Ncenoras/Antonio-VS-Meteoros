import { useEffect, useState } from 'react';
import {
  Heart,
  Pause,
  Skull,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  WaveTimelineNode,
  HudSnapshot,
} from '../game/types';
import { CardIcon } from './CardIcon';

interface GameHUDProps {
  hud: HudSnapshot;
  isPaused?: boolean;
  onPause: () => void;
}

function useDelayedPercent(targetPct: number, resetKey: string | number): number {
  const [delayedPct, setDelayedPct] = useState(targetPct);

  useEffect(() => {
    setDelayedPct(targetPct);
  }, [resetKey]);

  useEffect(() => {
    if (targetPct >= delayedPct) {
      setDelayedPct(targetPct);
      return;
    }

    const timer = window.setTimeout(() => {
      setDelayedPct(targetPct);
    }, 200);

    return () => window.clearTimeout(timer);
  }, [targetPct, delayedPct]);

  return delayedPct;
}

const TIMELINE_OUTLINE_COLOR = '#ffffff';

function getTimelineLabel(node: WaveTimelineNode): string {
  if (!node.exists) return '';
  const parts: string[] = [`Onda ${node.wave}`];
  if (node.isBoss) {
    parts.push('Boss');
  } else {
    if (node.shootingStarVariant) parts.push('Estrela Cadente');
    if (node.newMeteorName) parts.push(`Meteoro Novo (${node.newMeteorName})`);

    if (node.eventType === 'solar_storm') parts.push('Evento: Tempestade Solar');
    else if (node.eventType === 'gravity_shift') {
      if (node.gravityVariant === 'high') parts.push('Evento: Gravidade Alta');
      else if (node.gravityVariant === 'low') parts.push('Evento: Gravidade Baixa');
      else parts.push('Evento: Gravidade Alternando');
    } else if (node.eventType === 'meteor_rain') {
      parts.push('Evento: Chuva de Meteoros');
    } else if (node.eventType === 'sandstorm') {
      parts.push('Evento: Tempestade de Areia');
    }

    if (parts.length === 1) parts.push('Wave Normal');
  }
  return parts.join(' · ');
}

interface TimelineTooltipEntry {
  title: string;
  titleColor: string;
  description: string;
}

function getTimelineTooltipEntries(
  node: WaveTimelineNode
): TimelineTooltipEntry[] {
  if (node.isBoss) {
    return [
      {
        title: 'Wave de Boss',
        titleColor: '#f8fafc',
        description:
          'Um chefe poderoso aparece nesta onda. Prepare seus upgrades e desvie dos ataques especiais.',
      },
    ];
  }

  const entries: TimelineTooltipEntry[] = [];

  if (node.shootingStarVariant) {
    entries.push({
      title: 'Estrela Cadente',
      titleColor: '#f8fafc',
      description:
        'Uma estrela cadente cruza o céu durante esta onda. Acerte-a para escolher entre upgrades lendários.',
    });
  }

  if (node.newMeteorName) {
    entries.push({
      title: `Meteoro Novo · ${node.newMeteorName}`,
      titleColor: '#f8fafc',
      description: `Um novo tipo de meteoro (${node.newMeteorName}) passa a aparecer a partir desta onda.`,
    });
  }

  if (node.eventType === 'solar_storm') {
    entries.push({
      title: 'Evento · Tempestade Solar',
      titleColor: '#f8fafc',
      description:
        'Todos os meteoros derrotados dão o dobro de XP durante toda a onda.',
    });
  } else if (node.eventType === 'gravity_shift') {
    if (node.gravityVariant === 'high') {
      entries.push({
        title: 'Evento · Gravidade Alta',
        titleColor: '#f8fafc',
        description:
          'A gravidade aumenta durante a onda, deixando o pulo do Antonio mais pesado e curto.',
      });
    } else if (node.gravityVariant === 'low') {
      entries.push({
        title: 'Evento · Gravidade Baixa',
        titleColor: '#f8fafc',
        description:
          'A gravidade diminui durante a onda, deixando o pulo do Antonio mais leve e alto.',
      });
    } else {
      entries.push({
        title: 'Evento · Gravidade Alternando',
        titleColor: '#f8fafc',
        description:
          'A gravidade varia entre leve e pesada ao longo de toda a onda.',
      });
    }
  } else if (node.eventType === 'meteor_rain') {
    entries.push({
      title: 'Evento · Chuva de Meteoros',
      titleColor: '#f8fafc',
      description:
        'Meteoros extras caem do céu durante toda a onda com aviso de impacto no chão.',
    });
  } else if (node.eventType === 'sandstorm') {
    entries.push({
      title: 'Evento · Tempestade de Areia',
      titleColor: '#f8fafc',
      description:
        'Uma tempestade de areia inverte os controles de movimento de Antonio durante toda a onda.',
    });
  }

  if (entries.length === 0) {
    entries.push({
      title: 'Wave Normal',
      titleColor: '#f8fafc',
      description:
        'Onda padrão de meteoros, sem eventos especiais, meteoro novo ou estrela cadente.',
    });
  }

  return entries;
}

const TIMELINE_SLOT_STEP = 28;

function renderEventSparkles(isCurrent: boolean) {
  const size = isCurrent ? 28 : 22;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible"
      style={{
        filter: 'drop-shadow(0 0 2.5px rgba(255, 255, 255, 0.95))',
      }}
    >
      {/* Top-right 4-point sparkle */}
      <path
        d="M23.5 1.2L24.3 3.7L26.8 4.5L24.3 5.3L23.5 7.8L22.7 5.3L20.2 4.5L22.7 3.7Z"
        fill="#ffffff"
      />
      {/* Bottom-left 4-point sparkle */}
      <path
        d="M4.5 20.2L5.15 22.15L7.1 22.8L5.15 23.45L4.5 25.4L3.85 23.45L1.9 22.8L3.85 22.15Z"
        fill="#ffffff"
      />
      {/* Top-left micro glint */}
      <path
        d="M4.2 3.2L4.65 4.55L6 5L4.65 5.45L4.2 6.8L3.75 5.45L2.4 5L3.75 4.55Z"
        fill="#ffffff"
      />
      {/* Bottom-right micro dot */}
      <circle cx="24" cy="22.8" r="1.1" fill="#ffffff" />
    </svg>
  );
}

function renderTimelineGlyph(
  node: WaveTimelineNode,
  isCurrent: boolean
) {
  const grayFill = isCurrent ? '#94a3b8' : '#64748b';
  const hasEventSparkles = !node.isBoss && node.eventType !== null;
  const currentGlow = isCurrent
    ? { filter: 'drop-shadow(0 0 5px rgba(255, 255, 255, 0.65))' }
    : undefined;

  let coreGlyph;

  if (node.isBoss) {
    const size = isCurrent ? 23 : 17;
    coreGlyph = (
      <div
        className="flex items-center justify-center transition-transform duration-300"
        style={currentGlow}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          className="overflow-visible transition-all duration-300"
        >
          <path
            d="M12 2.6c-4.7 0-8.4 3.45-8.4 7.8 0 2.55 1.25 4.75 3.15 6.1v2.55c0 .75.6 1.35 1.35 1.35h7.8c.75 0 1.35-.6 1.35-1.35V16.5c1.9-1.35 3.15-3.55 3.15-6.1 0-4.35-3.7-7.8-8.4-7.8Z"
            fill={grayFill}
            stroke={TIMELINE_OUTLINE_COLOR}
            strokeWidth={2.2}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          />
          <circle cx="8.9" cy="10.4" r="1.85" fill="#0f172a" />
          <circle cx="15.1" cy="10.4" r="1.85" fill="#0f172a" />
          <path d="M12 13.1l-1.05 1.7h2.1L12 13.1Z" fill="#0f172a" />
          <path
            d="M9.7 17.6v2.6M12 17.6v2.6M14.3 17.6v2.6"
            stroke="#0f172a"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  } else if (node.shootingStarVariant) {
    const size = isCurrent ? 23 : 17;
    coreGlyph = (
      <div
        className="flex items-center justify-center transition-transform duration-300"
        style={currentGlow}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          className="overflow-visible transition-all duration-300"
        >
          <polygon
            points="12,2.1 14.9,8.2 21.6,9.1 16.7,13.8 17.9,20.5 12,17.3 6.1,20.5 7.3,13.8 2.4,9.1 9.1,8.2"
            fill={grayFill}
            stroke={TIMELINE_OUTLINE_COLOR}
            strokeWidth={2.3}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          />
        </svg>
      </div>
    );
  } else if (node.newMeteorName) {
    const size = isCurrent ? 23 : 17;
    coreGlyph = (
      <div
        className="flex items-center justify-center transition-transform duration-300"
        style={currentGlow}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          className="overflow-visible transition-all duration-300"
        >
          {/* Trailing meteor streak */}
          <path
            d="M11.8 6.4L19.6 2.8L16.4 8.2L21.3 7.1L16.9 12.8"
            fill="none"
            stroke={TIMELINE_OUTLINE_COLOR}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Jagged meteor body */}
          <path
            d="M8.9 7.8L13.1 8.4L16.3 11.4L16.5 15.6L13.6 19.3L9.1 20.1L5.1 18.2L3.8 13.7L5.6 9.5Z"
            fill={grayFill}
            stroke={TIMELINE_OUTLINE_COLOR}
            strokeWidth={2.1}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          />
          {/* Craters */}
          <circle cx="8.6" cy="12.9" r="1.75" fill="#0f172a" />
          <circle cx="12.5" cy="15.8" r="1.25" fill="#0f172a" />
        </svg>
      </div>
    );
  } else {
    const dotSize = isCurrent ? 19 : 13;
    coreGlyph = (
      <span
        className="rounded-full transition-all duration-300"
        style={{
          width: `${dotSize}px`,
          height: `${dotSize}px`,
          backgroundColor: grayFill,
          border: `${isCurrent ? 2.5 : 2}px solid ${TIMELINE_OUTLINE_COLOR}`,
          boxShadow: isCurrent
            ? '0 0 9px rgba(255, 255, 255, 0.72), inset 0 1px 2px rgba(255,255,255,0.35)'
            : 'none',
        }}
      />
    );
  }

  if (!hasEventSparkles) {
    return coreGlyph;
  }

  return (
    <div className="relative flex items-center justify-center">
      {coreGlyph}
      {renderEventSparkles(isCurrent)}
    </div>
  );
}

function WaveTimeline({
  nodes,
  isPaused,
}: {
  nodes: WaveTimelineNode[];
  isPaused: boolean;
}) {
  const currentNode = nodes.find((n) => n.isCurrent);
  const currentWave = currentNode?.wave ?? 1;

  const [trackedWave, setTrackedWave] = useState(currentWave);
  const [trackedLeftNode, setTrackedLeftNode] = useState<
    WaveTimelineNode | undefined
  >(nodes[0]);
  const [exitingLeftNode, setExitingLeftNode] =
    useState<WaveTimelineNode | null>(null);
  const [enteredWave, setEnteredWave] = useState<number | null>(null);
  const [pulseWave, setPulseWave] = useState<number | null>(null);
  const [skipSlide, setSkipSlide] = useState(false);

  if (currentWave !== trackedWave) {
    const isAdvance = currentWave === trackedWave + 1;
    setTrackedWave(currentWave);
    setTrackedLeftNode(nodes[0]);
    if (isAdvance) {
      setExitingLeftNode(trackedLeftNode ?? null);
      setEnteredWave(nodes[nodes.length - 1]?.wave ?? null);
      setPulseWave(currentWave);
      setSkipSlide(false);
    } else {
      setExitingLeftNode(null);
      setEnteredWave(null);
      setPulseWave(null);
      setSkipSlide(true);
    }
  }

  useEffect(() => {
    if (
      exitingLeftNode === null &&
      enteredWave === null &&
      pulseWave === null &&
      !skipSlide
    ) {
      return;
    }
    const timer = window.setTimeout(
      () => {
        setExitingLeftNode(null);
        setEnteredWave(null);
        setPulseWave(null);
        setSkipSlide(false);
      },
      skipSlide ? 60 : 500
    );
    return () => window.clearTimeout(timer);
  }, [exitingLeftNode, enteredWave, pulseWave, skipSlide]);

  const currentAccentColor = TIMELINE_OUTLINE_COLOR;

  return (
    <div
      className={`relative px-2 py-1 rounded-lg bg-slate-900/80 border transition-colors duration-200 ${
        isPaused
          ? 'pointer-events-auto border-slate-600/90 shadow-[0_0_18px_rgba(15,23,42,0.8)]'
          : 'pointer-events-none border-slate-800/90'
      }`}
      aria-label="Linha do tempo das ondas"
    >
      <div className="relative h-7" style={{ width: `${TIMELINE_SLOT_STEP * 5}px` }}>
        {/* Horizontal timeline connector behind the 5 nodes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-3 right-3 top-1/2 -translate-y-1/2 h-[1.5px] bg-slate-700/80 overflow-hidden rounded-full"
        >
          {pulseWave !== null && (
            <div
              key={`sweep-${pulseWave}`}
              className="h-full w-full animate-timeline-track-sweep"
              style={{
                background: `linear-gradient(90deg, transparent, ${currentAccentColor}, transparent)`,
              }}
            />
          )}
        </div>

        {/* Exiting leftmost node gliding smoothly out */}
        {exitingLeftNode && exitingLeftNode.exists && (
          <div
            key={`exit-${exitingLeftNode.wave}`}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 w-7 h-7 flex items-center justify-center z-0"
            style={{ transform: 'translate3d(0px, 0, 0)' }}
          >
            <div className="animate-timeline-node-exit opacity-60">
              {renderTimelineGlyph(exitingLeftNode, false)}
            </div>
          </div>
        )}

        {/* Active 5 wave nodes keyed by wave number so advancing slides them smoothly left */}
        {nodes.map((node) => {
          const slotX = (node.offset + 2) * TIMELINE_SLOT_STEP;
          const slideTransitionClass = skipSlide
            ? ''
            : 'transition-[transform,opacity] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]';

          if (!node.exists) {
            return (
              <div
                key={`node-${node.wave}`}
                className={`absolute left-0 top-0 w-7 h-7 flex items-center justify-center z-10 ${slideTransitionClass}`}
                style={{ transform: `translate3d(${slotX}px, 0, 0)` }}
                aria-hidden="true"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-slate-800/80 border border-slate-700/50 opacity-35" />
              </div>
            );
          }

          const isCurrent = node.isCurrent;
          const isPast = node.offset < 0;
          const pulseColor = TIMELINE_OUTLINE_COLOR;
          const opacityClass = isCurrent
            ? 'opacity-100'
            : isPast
              ? 'opacity-60'
              : 'opacity-95';
          const label = getTimelineLabel(node);
          const isEntering = enteredWave === node.wave;
          const isCenterArriving = isCurrent && pulseWave === node.wave;
          const tooltipEntries = isPaused ? getTimelineTooltipEntries(node) : [];
          const positionStatus =
            node.offset === 0
              ? 'Onda Atual'
              : node.offset < 0
                ? 'Onda Anterior'
                : 'Próxima Onda';

          const glyph = (
            <div
              className={`relative flex items-center justify-center ${
                isEntering
                  ? 'animate-timeline-node-enter'
                  : isCenterArriving
                    ? 'animate-timeline-center-arrive'
                    : isCurrent
                      ? 'scale-105'
                      : ''
              }`}
            >
              {isCenterArriving && (
                <span
                  key={`pulse-${pulseWave}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full animate-timeline-center-pulse"
                  style={{
                    border: `2px solid ${pulseColor}`,
                    boxShadow: `0 0 10px ${pulseColor}aa`,
                  }}
                />
              )}
              {renderTimelineGlyph(node, isCurrent)}
            </div>
          );

          return (
            <div
              key={`node-${node.wave}`}
              className={`absolute left-0 top-0 w-7 h-7 flex items-center justify-center ${
                isCurrent ? 'z-20' : 'z-10'
              } ${isPaused ? 'hover:z-40 focus-within:z-40' : ''} ${opacityClass} ${slideTransitionClass}`}
              style={{ transform: `translate3d(${slotX}px, 0, 0)` }}
            >
              {isPaused ? (
                <div className="relative group flex items-center justify-center">
                  <button
                    type="button"
                    aria-label={label}
                    className="w-7 h-7 rounded-full flex items-center justify-center cursor-help transition-transform duration-150 group-hover:scale-115 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    {glyph}
                  </button>

                  {/* Pause-mode explanatory tooltip bubble below icon */}
                  <div
                    role="tooltip"
                    className="pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-[opacity,transform] duration-150 ease-out absolute left-1/2 -translate-x-1/2 top-full mt-3 w-56 sm:w-64 z-50 bg-slate-950/95 border border-slate-500/55 rounded-xl p-3 shadow-2xl text-left backdrop-blur-md"
                  >
                    <div className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-2.5 h-2.5 bg-slate-950 border-l border-t border-slate-500/55 rotate-45" />

                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-slate-400 mb-1.5">
                      <span className="font-semibold text-slate-200">
                        Onda {node.wave}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{positionStatus}</span>
                    </div>

                    <div className="flex flex-col gap-2">
                      {tooltipEntries.map((entry, idx) => (
                        <div
                          key={entry.title}
                          className={
                            idx > 0 ? 'pt-2 border-t border-slate-800/90' : ''
                          }
                        >
                          <div
                            className="font-display font-bold text-xs leading-snug mb-0.5"
                            style={{ color: entry.titleColor }}
                          >
                            {entry.title}
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug">
                            {entry.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  title={label}
                  aria-label={label}
                  className="w-7 h-7 flex items-center justify-center"
                >
                  {glyph}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GameHUD({ hud, isPaused = false, onPause }: GameHUDProps) {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const delayedPlayerHpPct = useDelayedPercent(hpPct, 'player');
  const bossHpPct = hud.boss
    ? Math.max(0, Math.min(100, (hud.boss.hp / hud.boss.maxHp) * 100))
    : 0;
  const delayedBossHpPct = useDelayedPercent(
    bossHpPct,
    hud.boss ? `${hud.boss.name}-${hud.boss.maxHp}` : 'no-boss'
  );
  const xpPct = Math.max(0, Math.min(100, (hud.xp / hud.xpToNext) * 100));
  const hpStateLabel =
    hpPct > 55 ? 'ESTÁVEL' : hpPct > 25 ? 'ALERTA' : 'CRÍTICO';

  const waveDuration = Math.max(0.8, hud.waveBannerDuration || 2.4);
  const waveElapsed = Math.max(0, waveDuration - hud.waveBannerTimer);
  const fadeIn = Math.min(1, waveElapsed / 0.35);
  const fadeOut = Math.min(1, Math.max(0, hud.waveBannerTimer / 0.45));
  const waveBannerOpacity =
    hud.waveBannerTimer > 0 ? Math.min(fadeIn, fadeOut) : 0;
  const waveBannerShift = (1 - waveBannerOpacity) * -10;

  const fichaDuration = Math.max(0.8, hud.fichaBannerDuration || 3.2);
  const fichaElapsed = Math.max(0, fichaDuration - hud.fichaBannerTimer);
  const fichaFadeIn = Math.min(1, fichaElapsed / 0.25);
  const fichaFadeOut = Math.min(1, Math.max(0, hud.fichaBannerTimer / 0.45));
  const fichaBannerOpacity =
    hud.fichaBannerTimer > 0 ? Math.min(fichaFadeIn, fichaFadeOut) : 0;
  const fichaBannerShift = (1 - fichaBannerOpacity) * -10;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 top-0 ${
        isPaused ? 'z-40' : 'z-20'
      } p-3 sm:p-4 flex flex-col gap-3`}
    >
      {/* Main Top HUD Bar */}
      <div className="relative z-30 mx-auto w-full max-w-6xl flex flex-wrap items-center justify-between gap-3 bg-slate-950/78 backdrop-blur-md border border-slate-800/90 rounded-xl px-4 py-2.5">
        {/* Left: HP + XP */}
        <div className="flex items-center gap-5 flex-wrap">
          {/* HP Bar with explicit numerical text */}
          <div className="min-w-[170px] sm:min-w-[205px]">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                <span className="font-mono-tabular">
                  HP: {hud.hp}/{hud.maxHp}
                </span>
              </span>
              <span
                className={`font-mono-tabular text-[11px] font-semibold ${
                  hpPct > 55
                    ? 'text-emerald-400'
                    : hpPct > 25
                      ? 'text-amber-400'
                      : 'text-rose-400'
                }`}
              >
                {hpStateLabel}
              </span>
            </div>
            <div className="relative h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
              {/* Delayed Health Bar trail */}
              <div
                className="absolute inset-y-0 left-0 bg-amber-200/90 transition-[width] duration-500 ease-out"
                style={{ width: `${Math.max(hpPct, delayedPlayerHpPct)}%` }}
              />
              {/* Active HP Bar */}
              <div
                className={`relative h-full transition-[width] duration-100 ${
                  hpPct > 55
                    ? 'bg-emerald-500'
                    : hpPct > 25
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                }`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          {/* XP & Level */}
          <div className="min-w-[140px] sm:min-w-[175px]">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 font-semibold text-sky-300">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                <span>Nível {hud.level}</span>
              </span>
              <span className="font-mono-tabular text-slate-400 text-[11px]">
                {hud.xp}/{hud.xpToNext} XP
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-400 transition-all duration-150"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: Wave Timeline, Wave & Score */}
        <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-slate-300">
          <WaveTimeline nodes={hud.waveTimeline} isPaused={isPaused} />
          <div className="flex items-center gap-1.5 font-semibold text-slate-100">
            <Swords className="w-4 h-4 text-amber-400" />
            <span className="font-mono-tabular">Onda {hud.wave}</span>
            {!hud.boss && !hud.bossIntro && (
              <span className="text-slate-400 font-normal font-mono-tabular">
                · {hud.enemiesRemaining} restantes
              </span>
            )}
          </div>
          <span className="text-slate-600 hidden sm:inline">·</span>
          <div className="hidden sm:flex items-center gap-1.5 font-mono-tabular text-slate-300">
            <span>{hud.score.toLocaleString('pt-BR')} pts</span>
            <span className="text-slate-600">·</span>
            <span>{hud.kills} abates</span>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onPause}
            className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Pausar jogo"
            title="Pausar (Esc / P)"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        className={`relative z-10 flex flex-col gap-3 transition-opacity duration-200 ${
          isPaused ? 'opacity-20' : 'opacity-100'
        }`}
      >
      {/* Boss Health Bar (when Boss is active) */}
      {hud.boss && (
        <div
          className={`mx-auto w-full max-w-2xl bg-slate-950/85 backdrop-blur-md rounded-xl px-4 py-2.5 border ${
            hud.boss.type === 'hoba'
              ? 'border-sky-400/45'
              : hud.boss.type === 'tunguska'
                ? 'border-purple-500/40'
                : hud.boss.type === 'chelyabinsk'
                  ? 'border-yellow-200/60'
                  : hud.boss.type === 'ensisheim'
                    ? 'border-slate-400/55'
                    : hud.boss.type === 'willamette'
                      ? 'border-orange-700/65'
                      : hud.boss.type === 'barringer'
                        ? 'border-amber-400/65'
                        : hud.boss.type === 'allende'
                          ? 'border-indigo-400/60'
                          : 'border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <Skull
                className={`w-4 h-4 shrink-0 ${
                  hud.boss.type === 'hoba'
                    ? 'text-sky-300'
                    : hud.boss.type === 'tunguska'
                      ? 'text-purple-400'
                      : hud.boss.type === 'chelyabinsk'
                        ? 'text-yellow-100'
                        : hud.boss.type === 'ensisheim'
                          ? 'text-yellow-400'
                          : hud.boss.type === 'willamette'
                            ? 'text-orange-400'
                            : hud.boss.type === 'barringer'
                              ? 'text-yellow-300'
                              : hud.boss.type === 'allende'
                                ? 'text-indigo-300'
                                : 'text-amber-400'
                }`}
              />
              <span className="font-display font-bold text-sm text-slate-100 truncate">
                {hud.boss.name}
              </span>
            </div>
            <span className="font-mono-tabular text-xs text-slate-300 shrink-0">
              {hud.boss.hp} / {hud.boss.maxHp} HP
            </span>
          </div>
          <div className="relative h-3 w-full rounded-full bg-slate-800 overflow-hidden">
            {/* Boss Delayed Health Bar trail */}
            <div
              className="absolute inset-y-0 left-0 bg-rose-200/90 transition-[width] duration-500 ease-out"
              style={{ width: `${Math.max(bossHpPct, delayedBossHpPct)}%` }}
            />
            {/* Active Boss HP Bar */}
            <div
              className={`relative h-full transition-[width] duration-100 ${
                hud.boss.type === 'hoba'
                  ? 'bg-gradient-to-r from-slate-400 via-sky-400 to-cyan-300'
                  : hud.boss.type === 'tunguska'
                    ? 'bg-gradient-to-r from-purple-600 to-fuchsia-400'
                    : hud.boss.type === 'chelyabinsk'
                      ? 'bg-gradient-to-r from-amber-300 via-yellow-100 to-white'
                      : hud.boss.type === 'ensisheim'
                        ? 'bg-gradient-to-r from-slate-600 via-slate-400 to-yellow-400'
                        : hud.boss.type === 'willamette'
                          ? 'bg-gradient-to-r from-zinc-500 via-orange-700 to-amber-500'
                          : hud.boss.type === 'barringer'
                            ? 'bg-gradient-to-r from-amber-600 via-yellow-400 to-emerald-400'
                            : hud.boss.type === 'allende'
                              ? 'bg-gradient-to-r from-zinc-700 via-indigo-500 to-purple-400'
                              : 'bg-gradient-to-r from-amber-600 to-orange-400'
              }`}
              style={{
                width: `${bossHpPct}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Sandstorm Inverted Controls Indicator (for Barringer boss; wave event uses waveEvent pill below) */}
      {hud.controlsInverted && hud.waveEvent?.type !== 'sandstorm' && (
        <div className="mx-auto bg-amber-950/88 border border-amber-400/70 rounded-lg px-4 py-1.5 backdrop-blur-sm shadow-[0_6px_22px_rgba(245,158,11,0.28)]">
          <span className="font-mono-tabular text-xs font-bold tracking-wide text-amber-200">
            Tempestade de Areia · Direção Invertida
          </span>
        </div>
      )}

      {/* Random Wave Event Active Indicator */}
      {hud.waveEvent && (
        <div
          className={`mx-auto rounded-lg px-4 py-1.5 backdrop-blur-sm border transition-colors duration-300 ${
            hud.waveEvent.type === 'solar_storm'
              ? 'bg-amber-950/85 border-amber-400/70 text-amber-200 shadow-[0_6px_22px_rgba(250,204,21,0.24)]'
              : hud.waveEvent.type === 'meteor_rain'
                ? 'bg-orange-950/85 border-orange-400/70 text-orange-200 shadow-[0_6px_22px_rgba(249,115,22,0.26)]'
                : hud.waveEvent.type === 'sandstorm'
                  ? 'bg-amber-950/88 border-amber-400/75 text-amber-200 shadow-[0_6px_22px_rgba(245,158,11,0.28)]'
                  : (hud.waveEvent.gravityTint ?? 0) < -0.15
                    ? 'bg-sky-950/88 border-sky-400/75 text-sky-200 shadow-[0_6px_22px_rgba(56,189,248,0.28)]'
                    : (hud.waveEvent.gravityTint ?? 0) > 0.15
                      ? 'bg-rose-950/88 border-rose-400/75 text-rose-200 shadow-[0_6px_22px_rgba(244,63,94,0.28)]'
                      : 'bg-slate-900/90 border-purple-400/60 text-purple-200'
          }`}
        >
          <span className="font-mono-tabular text-xs font-bold tracking-wide">
            {hud.waveEvent.label} · {hud.waveEvent.detail}
          </span>
        </div>
      )}

      {/* Wave Announcement Banner with smooth fade-in and fade-out */}
      {hud.waveBannerTimer > 0 && (
        <div
          className="mx-auto mt-1 text-center bg-slate-950/78 border border-slate-800/85 rounded-lg px-6 py-2.5 backdrop-blur-sm shadow-lg transition-[opacity,transform] duration-150 ease-out"
          style={{
            opacity: waveBannerOpacity,
            transform: `translateY(${waveBannerShift.toFixed(1)}px)`,
          }}
        >
          <div className="font-display font-bold text-base sm:text-lg text-slate-50">
            {hud.waveBannerTitle}
          </div>
          <div className="text-xs text-slate-300">{hud.waveBannerSub}</div>
        </div>
      )}

      {/* Ficha Unlocked Notification Banner */}
      {hud.fichaBannerTimer > 0 && hud.fichaBannerName && (
        <div
          className="mx-auto mt-1 flex items-center gap-3 bg-slate-950/90 border border-amber-400/65 rounded-xl px-5 py-3 backdrop-blur-md shadow-[0_8px_28px_rgba(250,204,21,0.22)] transition-[opacity,transform] duration-150 ease-out max-w-lg"
          style={{
            opacity: fichaBannerOpacity,
            transform: `translateY(${fichaBannerShift.toFixed(1)}px)`,
          }}
        >
          {hud.fichaBannerIcon && (
            <div className="w-10 h-10 rounded-lg bg-amber-950/80 border border-amber-400/55 flex items-center justify-center text-amber-300 shrink-0">
              <CardIcon icon={hud.fichaBannerIcon} className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0 text-left">
            <div className="font-mono-tabular text-[11px] font-bold text-amber-300">
              Ficha Desbloqueada · {hud.fichaBannerName.replace(/^Ficha:\s*/, '')}
            </div>
            <div className="text-xs text-slate-100 leading-snug mt-0.5">
              {hud.fichaBannerDesc}
            </div>
          </div>
        </div>
      )}
      </div>

      {/* Cinematic Boss Entrance Title in Bottom-Right Corner during Roar Zoom */}
      {hud.bossIntro && (
        <div
          className={`pointer-events-none fixed bottom-8 right-6 sm:bottom-12 sm:right-12 z-30 text-right transition-all duration-300 ${
            hud.bossIntro.visible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-3'
          }`}
        >
          <div
            className={`font-display text-sm sm:text-base font-bold tracking-widest uppercase mb-1 ${
              hud.bossIntro.type === 'hoba'
                ? 'text-sky-300 drop-shadow-[0_2px_10px_rgba(56,189,248,0.75)]'
                : hud.bossIntro.type === 'tunguska'
                  ? 'text-purple-300 drop-shadow-[0_2px_10px_rgba(192,132,252,0.75)]'
                  : hud.bossIntro.type === 'chelyabinsk'
                    ? 'text-yellow-100 drop-shadow-[0_2px_12px_rgba(254,240,138,0.85)]'
                    : hud.bossIntro.type === 'ensisheim'
                      ? 'text-yellow-300 drop-shadow-[0_2px_10px_rgba(250,204,21,0.75)]'
                      : hud.bossIntro.type === 'willamette'
                        ? 'text-orange-400 drop-shadow-[0_2px_10px_rgba(234,88,12,0.8)]'
                        : hud.bossIntro.type === 'barringer'
                          ? 'text-yellow-300 drop-shadow-[0_2px_10px_rgba(234,179,8,0.82)]'
                          : hud.bossIntro.type === 'allende'
                            ? 'text-indigo-300 drop-shadow-[0_2px_10px_rgba(129,140,248,0.8)]'
                            : 'text-amber-300 drop-shadow-[0_2px_10px_rgba(245,158,11,0.75)]'
            }`}
          >
            {hud.bossIntro.epithet}
          </div>
          <div
            className={`font-display text-4xl sm:text-6xl font-black tracking-tight text-slate-50 ${
              hud.bossIntro.type === 'hoba'
                ? 'drop-shadow-[0_4px_24px_rgba(56,189,248,0.75)]'
                : hud.bossIntro.type === 'tunguska'
                  ? 'drop-shadow-[0_4px_24px_rgba(168,85,247,0.8)]'
                  : hud.bossIntro.type === 'chelyabinsk'
                    ? 'drop-shadow-[0_4px_26px_rgba(255,255,255,0.85)]'
                    : hud.bossIntro.type === 'ensisheim'
                      ? 'drop-shadow-[0_4px_24px_rgba(148,163,184,0.8)]'
                      : hud.bossIntro.type === 'willamette'
                        ? 'drop-shadow-[0_4px_24px_rgba(194,65,12,0.85)]'
                        : hud.bossIntro.type === 'barringer'
                          ? 'drop-shadow-[0_4px_24px_rgba(217,119,6,0.88)]'
                          : hud.bossIntro.type === 'allende'
                            ? 'drop-shadow-[0_4px_24px_rgba(79,70,229,0.85)]'
                            : 'drop-shadow-[0_4px_24px_rgba(249,115,22,0.8)]'
            }`}
          >
            {hud.bossIntro.name}
          </div>
          <div
            className={`mt-2 ml-auto h-1 w-28 sm:w-40 rounded-full ${
              hud.bossIntro.type === 'hoba'
                ? 'bg-gradient-to-l from-sky-400 to-transparent'
                : hud.bossIntro.type === 'tunguska'
                  ? 'bg-gradient-to-l from-purple-400 to-transparent'
                  : hud.bossIntro.type === 'chelyabinsk'
                    ? 'bg-gradient-to-l from-white via-yellow-200 to-transparent'
                    : hud.bossIntro.type === 'ensisheim'
                      ? 'bg-gradient-to-l from-yellow-400 via-slate-400 to-transparent'
                      : hud.bossIntro.type === 'willamette'
                        ? 'bg-gradient-to-l from-orange-500 via-zinc-400 to-transparent'
                        : hud.bossIntro.type === 'barringer'
                          ? 'bg-gradient-to-l from-yellow-400 via-amber-500 to-transparent'
                          : hud.bossIntro.type === 'allende'
                            ? 'bg-gradient-to-l from-indigo-400 via-purple-400 to-transparent'
                            : 'bg-gradient-to-l from-amber-400 to-transparent'
            }`}
          />
        </div>
      )}

    </div>
  );
}
