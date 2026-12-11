interface LoadingOverlayProps {
  mounted: boolean;
  visible: boolean;
}

export function LoadingOverlay({ mounted, visible }: LoadingOverlayProps) {
  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[80] bg-[#05060f] transition-opacity duration-150 ease-out pointer-events-auto ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      role="status"
      aria-live="polite"
      aria-label="Carregando tela"
    >
      <div className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-[3px] border-slate-700/80 border-t-sky-400 animate-spin shadow-[0_0_14px_rgba(56,189,248,0.28)]" />
      </div>
    </div>
  );
}
