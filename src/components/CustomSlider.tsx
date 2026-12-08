import { useCallback, useRef, useState } from 'react';

interface CustomSliderProps {
  min: number;
  max: number;
  step?: number;
  value: number;
  disabled?: boolean;
  accent?: 'purple' | 'sky';
  ariaLabel: string;
  onChange: (nextValue: number) => void;
}

export function CustomSlider({
  min,
  max,
  step = 1,
  value,
  disabled = false,
  accent = 'purple',
  ariaLabel,
  onChange,
}: CustomSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const clamped = Math.max(min, Math.min(max, value));
  const percent = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  const updateFromClientX = useCallback(
    (clientX: number) => {
      if (disabled || !trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const raw = min + ratio * (max - min);
      const stepped = Math.round((raw - min) / step) * step + min;
      const finalVal = Math.max(min, Math.min(max, Number(stepped.toFixed(4))));
      if (finalVal !== value) {
        onChange(finalVal);
      }
    },
    [disabled, max, min, onChange, step, value]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || disabled) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      setDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(Math.min(max, value + step));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(min, value - step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onChange(min);
    } else if (e.key === 'End') {
      e.preventDefault();
      onChange(max);
    }
  };

  const fillGradient =
    accent === 'sky'
      ? 'bg-gradient-to-r from-sky-500 to-cyan-300'
      : 'bg-gradient-to-r from-purple-600 to-fuchsia-400';

  const thumbBorder =
    accent === 'sky'
      ? 'border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.65)]'
      : 'border-purple-400 shadow-[0_0_12px_rgba(192,132,252,0.65)]';

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-disabled={disabled}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`relative flex-1 h-7 flex items-center select-none touch-none focus-visible:outline-none group ${
        disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      {/* Recessed track */}
      <div className="relative w-full h-2.5 rounded-full bg-slate-900 border border-slate-700/80 overflow-hidden">
        {/* Active fill */}
        <div
          className={`h-full rounded-full ${fillGradient}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Custom glowing thumb */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-slate-50 border-2 ${thumbBorder} transition-transform duration-100 ${
          dragging ? 'scale-115' : 'group-hover:scale-110'
        } group-focus-visible:ring-2 group-focus-visible:ring-white`}
        style={{ left: `${percent}%` }}
      >
        <div
          className={`w-1.5 h-1.5 rounded-full mx-auto mt-[5px] ${
            accent === 'sky' ? 'bg-sky-500' : 'bg-purple-500'
          }`}
        />
      </div>
    </div>
  );
}
