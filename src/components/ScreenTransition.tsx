import { ReactNode, useEffect, useState } from 'react';

export type ScreenTransitionVariant = 'modal' | 'title' | 'fade' | 'glitch';

interface ScreenTransitionProps {
  show: boolean;
  variant?: ScreenTransitionVariant;
  exitDurationMs?: number;
  zIndexClass?: string;
  passThroughPointer?: boolean;
  children: ReactNode;
}

export function ScreenTransition({
  show,
  variant = 'modal',
  exitDurationMs = 220,
  zIndexClass = 'z-30',
  passThroughPointer = false,
  children,
}: ScreenTransitionProps) {
  const [mounted, setMounted] = useState(show);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (show) {
      setMounted(true);
      setExiting(false);
      return;
    }

    if (!mounted) return;
    setExiting(true);

    const timer = window.setTimeout(() => {
      setMounted(false);
      setExiting(false);
    }, exitDurationMs);

    return () => window.clearTimeout(timer);
  }, [show, mounted, exitDurationMs]);

  if (!mounted) return null;

  let animClass = '';
  if (variant === 'modal') {
    animClass = exiting
      ? 'animate-screen-backdrop-out animate-screen-panel-out'
      : 'animate-screen-backdrop-in animate-screen-panel-in';
  } else if (variant === 'title') {
    animClass = exiting ? 'animate-title-out' : 'animate-title-in';
  } else if (variant === 'glitch') {
    animClass = exiting
      ? 'animate-screen-backdrop-out animate-codex-glitch-out'
      : 'animate-screen-backdrop-in animate-codex-glitch-in';
  } else {
    animClass = exiting
      ? 'animate-screen-backdrop-out'
      : 'animate-screen-backdrop-in';
  }

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} ${
        passThroughPointer ? 'pointer-events-none' : ''
      } ${exiting ? '[&_*]:!pointer-events-none' : ''} ${animClass}`}
    >
      {children}
    </div>
  );
}
