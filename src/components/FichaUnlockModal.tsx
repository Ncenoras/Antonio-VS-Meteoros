import { useCallback, useEffect, useState } from 'react';
import { FichaDefinition } from '../game/types';
import { FichaToken } from './FichaToken';

interface FichaUnlockModalProps {
  ficha: FichaDefinition;
  onContinue: () => void;
}

export function FichaUnlockModal({ ficha, onContinue }: FichaUnlockModalProps) {
  const [backdropVisible, setBackdropVisible] = useState(false);
  const [landed, setLanded] = useState(false);
  const [closing, setClosing] = useState(false);

  const displayName = ficha.name.replace(/^Ficha:\s*/, '');

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const rafId = requestAnimationFrame(() => setBackdropVisible(true));

    if (prefersReducedMotion) {
      setLanded(true);
      return () => cancelAnimationFrame(rafId);
    }

    const landTimer = window.setTimeout(() => {
      setLanded(true);
    }, 1150);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(landTimer);
    };
  }, [ficha.cardId]);

  const handleContinue = useCallback(() => {
    if (!landed || closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onContinue();
    }, 150);
  }, [closing, landed, onContinue]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!landed || closing) return;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        handleContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closing, handleContinue, landed]);

  const isEpic = ficha.rarity === 'epica';
  const isRare = ficha.rarity === 'rara';
  const rarityLabel = isEpic ? 'Épica' : isRare ? 'Rara' : 'Comum';

  return (
    <div
      onClick={handleContinue}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ficha-unlock-title"
      className={`fixed inset-0 z-40 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-md p-6 select-none transition-opacity duration-200 ${
        landed && !closing ? 'cursor-pointer' : 'cursor-default'
      } ${
        closing
          ? 'opacity-0'
          : backdropVisible
            ? 'opacity-100'
            : 'opacity-0'
      }`}
    >
      <div className="w-full max-w-xl flex flex-col items-center text-center">
        {/* Top: Name & Description */}
        <div
          className={`transition-all duration-300 ${
            backdropVisible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 -translate-y-3'
          }`}
        >
          <div
            className={`font-mono-tabular text-xs font-bold tracking-wider uppercase mb-2 ${
              isEpic
                ? 'text-purple-400'
                : isRare
                  ? 'text-orange-400'
                  : 'text-sky-400'
            }`}
          >
            Ficha Desbloqueada · {rarityLabel}
          </div>
          <h2
            id="ficha-unlock-title"
            className={`font-display text-3xl sm:text-4xl font-extrabold text-slate-50 tracking-tight mb-3 ${
              isEpic
                ? 'drop-shadow-[0_2px_18px_rgba(168,85,247,0.42)]'
                : isRare
                  ? 'drop-shadow-[0_2px_18px_rgba(249,115,22,0.38)]'
                  : 'drop-shadow-[0_2px_18px_rgba(56,189,248,0.35)]'
            }`}
          >
            {displayName}
          </h2>
          <p className="text-sm sm:text-base text-slate-200 max-w-md mx-auto leading-relaxed">
            {ficha.description}
          </p>
        </div>

        {/* Center: 3D Falling & Spinning Ficha Landing in Center */}
        <div className="card-perspective relative my-10 flex items-center justify-center">
          {/* Ambient radial glow after landing */}
          <div
            className={`pointer-events-none absolute w-52 h-52 rounded-full blur-2xl transition-opacity duration-500 ${
              isEpic
                ? 'bg-purple-400/24'
                : isRare
                  ? 'bg-orange-400/22'
                  : 'bg-sky-400/20'
            } ${landed ? 'opacity-100' : 'opacity-0'}`}
            aria-hidden="true"
          />

          <div
            onAnimationEnd={() => {
              if (!landed) setLanded(true);
            }}
            className={`card-preserve-3d ${
              landed ? 'animate-ficha-idle-3d' : 'animate-ficha-drop-3d'
            }`}
          >
            <FichaToken
              icon={ficha.icon}
              rarity={ficha.rarity}
              size="xl"
              showBackface
            />
          </div>
        </div>

        {/* Bottom: Click to continue */}
        <div
          className={`transition-all duration-300 ${
            landed
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleContinue();
            }}
            className={`px-4 py-2 text-sm font-semibold tracking-wide transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 rounded-lg ${
              isEpic
                ? 'text-purple-200/95 hover:text-white focus-visible:ring-purple-400'
                : isRare
                  ? 'text-orange-200/95 hover:text-white focus-visible:ring-orange-400'
                  : 'text-sky-200/95 hover:text-white focus-visible:ring-sky-400'
            }`}
          >
            Clique para continuar
          </button>
        </div>
      </div>
    </div>
  );
}
