import { useEffect, useState } from 'react';
import {
  Heart,
  Pause,
  Skull,
  Sparkles,
  Swords,
} from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface GameHUDProps {
  hud: HudSnapshot;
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

export function GameHUD({ hud, onPause }: GameHUDProps) {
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

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 p-3 sm:p-4 flex flex-col gap-3">
      {/* Main Top HUD Bar */}
      <div className="mx-auto w-full max-w-6xl flex flex-wrap items-center justify-between gap-3 bg-slate-950/78 backdrop-blur-md border border-slate-800/90 rounded-xl px-4 py-2.5">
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

        {/* Center: Wave & Score */}
        <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-300">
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

      {/* Boss Health Bar (when Boss is active) */}
      {hud.boss && (
        <div
          className={`mx-auto w-full max-w-2xl bg-slate-950/85 backdrop-blur-md rounded-xl px-4 py-2.5 border ${
            hud.boss.type === 'hoba'
              ? 'border-sky-400/45'
              : hud.boss.type === 'tunguska'
                ? 'border-purple-500/40'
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
                    : 'bg-gradient-to-r from-amber-600 to-orange-400'
              }`}
              style={{
                width: `${bossHpPct}%`,
              }}
            />
          </div>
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
                  : 'bg-gradient-to-l from-amber-400 to-transparent'
            }`}
          />
        </div>
      )}

    </div>
  );
}
