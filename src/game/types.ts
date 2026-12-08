export type GameState =
  | 'TITLE_MENU'
  | 'SHOP'
  | 'CODEX'
  | 'PLAYING'
  | 'LEVEL_UP'
  | 'PAUSED'
  | 'GAME_OVER';

export type CardRarity = 'comum' | 'rara' | 'epica' | 'especial';

export type CardIconKey =
  | 'zap'
  | 'wind'
  | 'rocket'
  | 'crosshair'
  | 'shield-plus'
  | 'arrow-up'
  | 'trending-up'
  | 'compass'
  | 'heart-pulse'
  | 'move-up'
  | 'target'
  | 'swords'
  | 'bomb'
  | 'chevrons-up'
  | 'crown'
  | 'flame'
  | 'layers'
  | 'bot'
  | 'sparkles';

export interface CardDefinition {
  id: string;
  name: string;
  description: string;
  rarity: CardRarity;
  icon: CardIconKey;
  apply: (stats: PlayerStats, player: PlayerState) => void;
}

export interface PlayerStats {
  maxHp: number;
  damage: number;
  fireRateMultiplier: number; // 1.0 base -> +10% adds 0.1
  moveSpeedMultiplier: number; // 1.0 base -> +20% adds 0.2
  projectileSpeedMultiplier: number; // 1.0 base -> +30% adds 0.3
  jumpHeightMultiplier: number; // 1.0 base -> +20% adds 0.2
  xpMultiplier: number; // 1.0 base -> +15% adds 0.15
  rareChanceBonus: number; // 0.0 base -> +0.08 per card
  epicChanceBonus: number; // 0.0 base -> +0.06 per card
  pierce: number; // 0 base -> +1 per card
  critChance: number; // 0.0 base -> +0.10 per card
  critBonusDamage: number; // 0.50 base (+50%) -> +0.15 per card
  shrapnelCount: number; // 0 base -> +4 per card
  extraAirJumps: number; // 0 base -> +1 per card
  burnStacks: number; // 0 base -> +1 per card (50% normal damage/s per stack)
  cardChoicesBonus: number; // 0 base -> +1 per card
  droneCount: number; // 0 base -> +1 per card
  waveHealPercent: number; // 0 base -> permanent upgrade heal % after each wave
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  hp: number;
  facing: 1 | -1;
  onGround: boolean;
  airJumpsUsed: number;
  fireCooldown: number;
  recoilTimer: number;
  invulnTimer: number;
  hitFlashTimer: number;
  walkCycle: number;
  squashX: number;
  squashY: number;
  scarfWave: number;
  slowTimer: number;
}

export type EnemyType =
  | 'condrito'
  | 'carbonaceo'
  | 'siderito'
  | 'pallasito'
  | 'acondrito'
  | 'cometa'
  | 'mesossiderito';

export interface Enemy {
  id: number;
  type: EnemyType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  baseDamage: number;
  contactDamage: number;
  explosionDamage?: number;
  xpValue: number;
  scoreValue: number;
  rotation: number;
  spinSpeed: number;
  hitFlash: number;
  burnTimer: number;
  burnTickAccum: number;
  burnDps: number;
  shootTimer: number;
  wobblePhase: number;
  expressionSeed: number;
  hitIds: Set<number>; // projectile IDs already collided with
  isSplitChild?: boolean;
}

export type BossType = 'hoba' | 'tunguska' | 'chicxulub';

export interface Boss {
  id: number;
  type: BossType;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  anchorX: number;
  anchorY: number;
  radius: number;
  hp: number;
  maxHp: number;
  phaseTimer: number;
  attackTimer: number;
  specialTimer: number;
  teleportState: 'active' | 'fading_out' | 'fading_in';
  teleportTimer: number;
  alpha: number;
  patrolDir: 1 | -1;
  hitFlash: number;
  burnTimer: number;
  burnTickAccum: number;
  burnDps: number;
  hitIds: Set<number>;
  sauropodPhase: number;
  dying: boolean;
  deathTimer: number;
  deathDuration: number;
  deathSparkAccum: number;
  shortName: string;
  epithet: string;
  introState: 'descending' | 'roaring' | 'returning' | 'active';
  introTimer: number;
  hobaState: 'hover' | 'telegraph' | 'slamming' | 'grounded' | 'rising';
  hobaTimer: number;
  hobaVy: number;
}

export interface ShootingStar {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  life: number;
  maxLife: number;
  trail: Array<{ x: number; y: number }>;
}

export type ProjectileKind =
  | 'player_laser'
  | 'shrapnel'
  | 'drone_laser'
  | 'olivine_crystal'
  | 'comet_ice'
  | 'hoba_shockwave'
  | 'tunguska_orb'
  | 'tunguska_wave'
  | 'chicxulub_trex'
  | 'chicxulub_raptor'
  | 'chicxulub_triceratops';

export interface Projectile {
  id: number;
  kind: ProjectileKind;
  fromPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  isCrit?: boolean;
  pierceLeft: number;
  life: number;
  maxLife: number;
  angle: number;
  gravity?: number;
  groundY?: number;
  bounceVy?: number;
  facing?: 1 | -1;
  trail: Array<{ x: number; y: number }>;
}

export interface Drone {
  id: number;
  x: number;
  y: number;
  angle: number;
  shootTimer: number;
  bobPhase: number;
  recoil: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity?: number;
  ring?: boolean;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  isCrit?: boolean;
}

export interface XpOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  life: number;
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  xp: number;
  xpToNext: number;
  level: number;
  wave: number;
  kills: number;
  score: number;
  enemiesRemaining: number;
  boss: {
    name: string;
    subtitle: string;
    hp: number;
    maxHp: number;
    type: BossType;
  } | null;
  stats: PlayerStats;
  acquiredCards: Record<string, number>;
  waveBannerTimer: number;
  waveBannerDuration: number;
  waveBannerTitle: string;
  waveBannerSub: string;
  bossIntro: {
    name: string;
    epithet: string;
    type: BossType;
    visible: boolean;
  } | null;
}

export interface RunSummary {
  wave: number;
  level: number;
  kills: number;
  score: number;
  bossesDefeated: number;
  durationSeconds: number;
  isNewRecord: boolean;
  coinsEarned: number;
  totalCoins: number;
  acquiredCards: Record<string, number>;
}
