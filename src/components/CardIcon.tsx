import {
  ArrowUpCircle,
  Award,
  Bomb,
  Bot,
  ChevronsUp,
  CloudLightning,
  Coins,
  Compass,
  Crosshair,
  Crown,
  Flame,
  Heart,
  HeartPulse,
  Layers,
  Maximize2,
  Minimize2,
  MoveUp,
  Rocket,
  ShieldPlus,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  Wind,
  Zap,
} from 'lucide-react';
import { CardIconKey } from '../game/types';

interface CardIconProps {
  icon: CardIconKey;
  className?: string;
}

export function CardIcon({ icon, className = 'w-7 h-7' }: CardIconProps) {
  switch (icon) {
    case 'zap':
      return <Zap className={className} />;
    case 'wind':
      return <Wind className={className} />;
    case 'rocket':
      return <Rocket className={className} />;
    case 'crosshair':
      return <Crosshair className={className} />;
    case 'shield-plus':
      return <ShieldPlus className={className} />;
    case 'arrow-up':
      return <ArrowUpCircle className={className} />;
    case 'trending-up':
      return <TrendingUp className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'heart-pulse':
      return <HeartPulse className={className} />;
    case 'move-up':
      return <MoveUp className={className} />;
    case 'target':
      return <Target className={className} />;
    case 'swords':
      return <Swords className={className} />;
    case 'bomb':
      return <Bomb className={className} />;
    case 'chevrons-up':
      return <ChevronsUp className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'bot':
      return <Bot className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'maximize-2':
      return <Maximize2 className={className} />;
    case 'minimize-2':
      return <Minimize2 className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'coins':
      return <Coins className={className} />;
    case 'cloud-lightning':
      return <CloudLightning className={className} />;
  }
}
