import { useCallback, useState } from 'react';
import { soundEngine } from '../game/audio';
import { CardRarity } from '../game/types';

export interface CardTiltState {
  active: boolean;
  nx: number;
  ny: number;
}

const INITIAL_TILT: CardTiltState = {
  active: false,
  nx: 0.5,
  ny: 0.5,
};

export function useCardTiltShader(rarity: CardRarity, enabled: boolean) {
  const [tilt, setTilt] = useState<CardTiltState>(INITIAL_TILT);

  const onMouseEnter = useCallback(() => {
    if (!enabled) return;
    soundEngine.playCardHover(rarity);
    setTilt((prev) => ({ ...prev, active: true }));
  }, [enabled, rarity]);

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (!enabled) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      setTilt({ active: true, nx, ny });
    },
    [enabled]
  );

  const onMouseLeave = useCallback(() => {
    setTilt(INITIAL_TILT);
  }, []);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const transformStyle =
    enabled && tilt.active && !prefersReducedMotion
      ? `perspective(920px) rotateX(${((0.5 - tilt.ny) * 18).toFixed(2)}deg) rotateY(${((tilt.nx - 0.5) * 20).toFixed(2)}deg) translateY(-6px) scale(1.03)`
      : 'perspective(920px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)';

  const transitionStyle =
    enabled && tilt.active
      ? 'transform 65ms linear'
      : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)';

  return {
    tilt,
    transformStyle,
    transitionStyle,
    handlers: {
      onMouseEnter,
      onMouseMove,
      onMouseLeave,
    },
  };
}

interface CardShaderOverlayProps {
  tilt: CardTiltState;
  rarity: CardRarity;
  enabled: boolean;
}

const RARITY_HOLO_GRADIENT: Record<CardRarity, string> = {
  comum:
    'linear-gradient(125deg, transparent 14%, rgba(56, 189, 248, 0.24) 34%, rgba(125, 211, 252, 0.22) 50%, rgba(167, 243, 208, 0.18) 66%, transparent 84%)',
  rara:
    'linear-gradient(125deg, transparent 14%, rgba(251, 146, 60, 0.26) 32%, rgba(253, 224, 71, 0.24) 50%, rgba(244, 114, 182, 0.2) 68%, transparent 84%)',
  epica:
    'linear-gradient(125deg, transparent 14%, rgba(192, 132, 252, 0.28) 32%, rgba(56, 189, 248, 0.24) 50%, rgba(244, 114, 182, 0.24) 68%, transparent 84%)',
  especial:
    'linear-gradient(125deg, transparent 14%, rgba(250, 204, 21, 0.28) 32%, rgba(253, 186, 116, 0.25) 50%, rgba(167, 243, 208, 0.22) 68%, transparent 84%)',
};

export function CardShaderOverlay({
  tilt,
  rarity,
  enabled,
}: CardShaderOverlayProps) {
  const px = (tilt.nx * 100).toFixed(1);
  const py = (tilt.ny * 100).toFixed(1);
  const glareAngle = (128 + (tilt.nx - 0.5) * 68).toFixed(1);
  const activeOpacity = enabled && tilt.active ? 1 : 0;

  return (
    <>
      {/* Dynamic pointer specular spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[10px] transition-opacity duration-200"
        style={{
          opacity: activeOpacity,
          background: `radial-gradient(circle 185px at ${px}% ${py}%, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0.08) 42%, transparent 74%)`,
        }}
      />

      {/* Prismatic foil holo shader shifted by pointer position */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[10px] mix-blend-color-dodge transition-opacity duration-200"
        style={{
          opacity: activeOpacity * 0.92,
          backgroundImage: RARITY_HOLO_GRADIENT[rarity],
          backgroundSize: '210% 210%',
          backgroundPosition: `${px}% ${py}%`,
        }}
      />

      {/* Angled diagonal specular glint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[10px] transition-opacity duration-200"
        style={{
          opacity: activeOpacity * 0.75,
          background: `linear-gradient(${glareAngle}deg, transparent 36%, rgba(255, 255, 255, 0.16) 50%, transparent 64%)`,
        }}
      />
    </>
  );
}
