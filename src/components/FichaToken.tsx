import { CardIconKey, CardRarity } from '../game/types';
import { CardIcon } from './CardIcon';

interface FichaTokenProps {
  icon: CardIconKey;
  rarity?: CardRarity;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showBackface?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<FichaTokenProps['size']>, { px: number; iconCls: string }> = {
  xs: { px: 44, iconCls: 'w-5 h-5' },
  sm: { px: 48, iconCls: 'w-5 h-5' },
  md: { px: 72, iconCls: 'w-8 h-8' },
  lg: { px: 112, iconCls: 'w-12 h-12' },
  xl: { px: 148, iconCls: 'w-16 h-16' },
};

const RARITY_PALETTE: Record<
  CardRarity,
  {
    outerBase: string;
    outerDark: string;
    stripe: string;
    innerTop: string;
    innerBottom: string;
    innerRing: string;
    iconColor: string;
    glow: string;
  }
> = {
  comum: {
    outerBase: '#0284c7',
    outerDark: '#075985',
    stripe: '#ffffff',
    innerTop: '#38bdf8',
    innerBottom: '#0369a1',
    innerRing: 'rgba(224, 242, 254, 0.75)',
    iconColor: 'text-white drop-shadow-[0_2px_6px_rgba(7,89,133,0.85)]',
    glow: 'shadow-[0_0_28px_rgba(56,189,248,0.45)]',
  },
  rara: {
    outerBase: '#ea580c',
    outerDark: '#9a3412',
    stripe: '#ffffff',
    innerTop: '#fb923c',
    innerBottom: '#c2410c',
    innerRing: 'rgba(255, 237, 213, 0.75)',
    iconColor: 'text-white drop-shadow-[0_2px_6px_rgba(124,45,18,0.85)]',
    glow: 'shadow-[0_0_28px_rgba(249,115,22,0.45)]',
  },
  epica: {
    outerBase: '#9333ea',
    outerDark: '#581c87',
    stripe: '#ffffff',
    innerTop: '#c084fc',
    innerBottom: '#7e22ce',
    innerRing: 'rgba(243, 232, 255, 0.75)',
    iconColor: 'text-white drop-shadow-[0_2px_6px_rgba(59,7,100,0.85)]',
    glow: 'shadow-[0_0_28px_rgba(168,85,247,0.45)]',
  },
  especial: {
    outerBase: '#eab308',
    outerDark: '#854d0e',
    stripe: '#ffffff',
    innerTop: '#fde047',
    innerBottom: '#ca8a04',
    innerRing: 'rgba(254, 249, 195, 0.85)',
    iconColor: 'text-white drop-shadow-[0_2px_6px_rgba(113,63,18,0.85)]',
    glow: 'shadow-[0_0_28px_rgba(250,204,21,0.5)]',
  },
};

function FichaFace({
  icon,
  palette,
  px,
  iconCls,
  isBack = false,
}: {
  icon: CardIconKey;
  palette: (typeof RARITY_PALETTE)['comum'];
  px: number;
  iconCls: string;
  isBack?: boolean;
}) {
  // 12 crisp white stripes evenly spaced around the circular rim
  const stripeCount = 12;
  const stripes = Array.from({ length: stripeCount }, (_, i) => i * (360 / stripeCount));

  return (
    <div
      className={`relative w-full h-full rounded-full flex items-center justify-center overflow-hidden border-2 border-white/85 ${palette.glow}`}
      style={{
        background: `radial-gradient(circle at 32% 28%, ${palette.outerBase}, ${palette.outerDark})`,
      }}
    >
      {/* White border stripes around the circular rim */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <g>
          {stripes.map((deg) => (
            <rect
              key={deg}
              x="46"
              y="1.5"
              width="8"
              height="12.5"
              rx="1.8"
              fill={palette.stripe}
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
        </g>
        {/* Subtle inner groove separating striped rim from center medallion */}
        <circle
          cx="50"
          cy="50"
          r="35.5"
          fill="none"
          stroke={palette.innerRing}
          strokeWidth="1.6"
        />
        <circle
          cx="50"
          cy="50"
          r="33.5"
          fill="none"
          stroke="rgba(2, 6, 23, 0.32)"
          strokeWidth="1.4"
        />
      </svg>

      {/* Center Blue Medallion */}
      <div
        className="relative rounded-full flex items-center justify-center border border-white/35 shadow-inner"
        style={{
          width: `${Math.round(px * 0.66)}px`,
          height: `${Math.round(px * 0.66)}px`,
          background: `radial-gradient(circle at 30% 25%, ${palette.innerTop}, ${palette.innerBottom})`,
        }}
      >
        {/* Soft glossy arc */}
        <div
          className="pointer-events-none absolute inset-1 rounded-full border border-white/25"
          aria-hidden="true"
        />
        {isBack ? (
          <div className="relative z-10 flex items-center justify-center opacity-85">
            <CardIcon icon={icon} className={`${iconCls} ${palette.iconColor}`} />
          </div>
        ) : (
          <div className="relative z-10 flex items-center justify-center">
            <CardIcon icon={icon} className={`${iconCls} ${palette.iconColor}`} />
          </div>
        )}
      </div>
    </div>
  );
}

export function FichaToken({
  icon,
  rarity = 'comum',
  size = 'md',
  showBackface = false,
  className = '',
}: FichaTokenProps) {
  const { px, iconCls } = SIZE_MAP[size];
  const palette = RARITY_PALETTE[rarity];

  if (!showBackface) {
    return (
      <div
        className={`relative shrink-0 rounded-full select-none ${className}`}
        style={{ width: `${px}px`, height: `${px}px` }}
      >
        <FichaFace icon={icon} palette={palette} px={px} iconCls={iconCls} />
      </div>
    );
  }

  return (
    <div
      className={`card-preserve-3d relative shrink-0 rounded-full select-none ${className}`}
      style={{ width: `${px}px`, height: `${px}px` }}
    >
      {/* Front Face */}
      <div className="card-backface-hidden absolute inset-0 rounded-full">
        <FichaFace icon={icon} palette={palette} px={px} iconCls={iconCls} />
      </div>

      {/* Mid-layer rim thickness illusion */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          transform: 'translateZ(-2px)',
          background: palette.outerDark,
          border: '2px solid rgba(255,255,255,0.55)',
        }}
        aria-hidden="true"
      />

      {/* Back Face */}
      <div
        className="card-backface-hidden absolute inset-0 rounded-full"
        style={{ transform: 'rotateY(180deg) translateZ(3px)' }}
      >
        <FichaFace
          icon={icon}
          palette={palette}
          px={px}
          iconCls={iconCls}
          isBack
        />
      </div>
    </div>
  );
}
