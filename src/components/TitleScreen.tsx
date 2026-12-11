import { Database, Play, Settings, ShoppingBag, Trophy } from 'lucide-react';

interface TitleScreenProps {
  onPlay: () => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
  onOpenAchievements: () => void;
  onOpenCodex: () => void;
}

export function TitleScreen({
  onPlay,
  onOpenShop,
  onOpenSettings,
  onOpenAchievements,
  onOpenCodex,
}: TitleScreenProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-center items-center px-6 pb-20 sm:pb-24">
      <div className="flex flex-col items-center gap-8 sm:gap-10">
        {/* Centered Hero Title with prominent VS */}
        <header className="text-center select-none">
          <h1 className="font-display flex flex-col items-center leading-none">
            <span className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-50 drop-shadow-[0_4px_24px_rgba(168,85,247,0.45)]">
              Antonio
            </span>

            <span className="my-1.5 sm:my-2 flex items-center justify-center gap-3 sm:gap-5">
              <span
                className="h-[2px] w-10 sm:w-20 bg-gradient-to-r from-transparent via-purple-400/80 to-purple-300"
                aria-hidden="true"
              />
              <span className="relative font-display font-black text-5xl sm:text-7xl md:text-8xl tracking-tighter bg-gradient-to-b from-amber-200 via-purple-300 to-purple-500 bg-clip-text text-transparent drop-shadow-[0_0_32px_rgba(192,132,252,0.75)] px-2">
                VS
              </span>
              <span
                className="h-[2px] w-10 sm:w-20 bg-gradient-to-l from-transparent via-purple-400/80 to-purple-300"
                aria-hidden="true"
              />
            </span>

            <span className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-50 drop-shadow-[0_4px_24px_rgba(168,85,247,0.45)]">
              Meteoros
            </span>
          </h1>
        </header>

        {/* Center: Two side-by-side buttons (Jogar / Loja) + rounded-square action buttons below */}
        <div className="pointer-events-auto flex flex-col items-center gap-4">
        <div className="flex items-center justify-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={onPlay}
            className="flex items-center justify-center gap-2.5 min-w-[148px] sm:min-w-[172px] py-3.5 px-7 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-purple-400/50 hover:border-purple-300 text-slate-100 font-display font-bold text-base sm:text-lg backdrop-blur-md transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
          >
            <Play className="w-5 h-5 text-purple-300 fill-current" />
            <span>Jogar</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="flex items-center justify-center gap-2.5 min-w-[148px] sm:min-w-[172px] py-3.5 px-7 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-purple-400/50 hover:border-purple-300 text-slate-100 font-display font-bold text-base sm:text-lg backdrop-blur-md transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
          >
            <ShoppingBag className="w-5 h-5 text-purple-300" />
            <span>Loja</span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenAchievements}
            aria-label="Conquistas"
            title="Conquistas"
            className="w-12 h-12 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-purple-400/50 hover:border-purple-300 text-purple-300 flex items-center justify-center backdrop-blur-md transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
          >
            <Trophy className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Configurações"
            title="Configurações"
            className="w-12 h-12 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-purple-400/50 hover:border-purple-300 text-purple-300 flex items-center justify-center backdrop-blur-md transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
          >
            <Settings className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onOpenCodex}
            data-codex-trigger="true"
            aria-label="Dados"
            title="Dados"
            className="w-12 h-12 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-purple-400/50 hover:border-purple-300 text-purple-300 flex items-center justify-center backdrop-blur-md transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
          >
            <Database className="w-5 h-5" />
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
