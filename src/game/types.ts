export type GameState =
  | 'TITLE_MENU'
  | 'SHOP'
  | 'CODEX'
  | 'PLAYING'
  | 'LEVEL_UP'
  | 'FICHA_UNLOCK'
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
  | 'sparkles'
  | 'maximize-2'
  | 'minimize-2'
  | 'heart'
  | 'award'
  | 'coins';

export interface CardDefinition {
  id: string;
  name: string;
  description: string;
  rarity: CardRarity;
  icon: CardIconKey;
  apply: (
    stats: PlayerStats,
    player: PlayerState,
    powerMultiplier?: number
  ) => void;
}

export interface FichaDefinition {
  cardId: string;
  name: string;
  description: string;
  rarity: CardRarity;
  icon: CardIconKey;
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
  droneDamageMultiplier: number; // 1.0 base -> boosted by Trio
  waveHealPercent: number; // 0 base -> permanent upgrade heal % after each wave
  projectileSizeMultiplier: number; // 1.0 base -> +0.20 per card
  playerScale: number; // 1.0 base -> *0.90 per card
  critKillXpBonus: number; // 0 base -> +0.25 per card
  coinMultiplier: number; // 1.0 base -> +0.10 per card
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  scale: number;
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
  burnTimer: number;
  burnTickAccum: number;
  fichaFireRateTimer: number;
}

export type EnemyType =
  | 'condrito'
  | 'carbonaceo'
  | 'siderito'
  | 'pallasito'
  | 'acondrito'
  | 'cometa'
  | 'mesossiderito'
  | 'enstatito'
  | 'eucrito'
  | 'diogenito';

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
  splitVariant?: 'basalt' | 'iron';
  cloakTimer?: number;
  cloakRevealTimer?: number;
  cloakAlpha?: number;
  markedTimer?: number;
  spawnInvulnTimer?: number;
}

export type BossType =
  | 'hoba'
  | 'tunguska'
  | 'chicxulub'
  | 'chelyabinsk'
  | 'ensisheim'
  | 'willamette'
  | 'barringer';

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
  spinAngle?: number;
  chelyabinskState?: 'spinning' | 'charging_flash';
  chelyabinskTimer?: number;
  ensisheimState?:
    | 'patrol'
    | 'whip_windup'
    | 'whipping'
    | 'anchor_windup'
    | 'pull_slam'
    | 'grounded'
    | 'rising';
  ensisheimTimer?: number;
  ensisheimVy?: number;
  ensisheimWhipTargets?: Array<{ x: number; y: number }>;
  ensisheimWhipHit?: boolean;
  ensisheimAnchorPoints?: Array<{ x: number; y: number }>;
  ensisheimNextAttack?: 'whip' | 'anchor';
  willametteState?: 'patrol' | 'smoke_vent' | 'scrap_barrage';
  willametteTimer?: number;
  willametteScrapShotsLeft?: number;
  willametteScrapCooldown?: number;
  willametteNextAttack?: 'smoke' | 'scrap';
  barringerState?:
    | 'patrol'
    | 'cactus_barrage'
    | 'dive_windup'
    | 'dive_down'
    | 'dive_up'
    | 'sandstorm';
  barringerTimer?: number;
  barringerCactusShotsLeft?: number;
  barringerCactusCooldown?: number;
  barringerDiveVx?: number;
  barringerDiveVy?: number;
  barringerNextAttack?: 'cactus' | 'dive' | 'sandstorm';
  markedTimer?: number;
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
  | 'reactive_shot'
  | 'shrapnel'
  | 'drone_laser'
  | 'olivine_crystal'
  | 'comet_ice'
  | 'magma_ball'
  | 'diogenito_reflected'
  | 'hoba_shockwave'
  | 'tunguska_orb'
  | 'tunguska_wave'
  | 'chicxulub_trex'
  | 'chicxulub_pterosaur'
  | 'chicxulub_triceratops'
  | 'chelyabinsk_ray'
  | 'ensisheim_shockwave'
  | 'willamette_smoke_rise'
  | 'willamette_smoke_drop'
  | 'willamette_scrap'
  | 'barringer_cactus'
  | 'barringer_thorn';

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
  spinSpeed?: number;
  gravity?: number;
  groundY?: number;
  bounceVy?: number;
  bouncesLeft?: number;
  scrapVariant?: 'bolt' | 'nail' | 'nut';
  telegraphTimer?: number;
  telegraphDuration?: number;
  facing?: 1 | -1;
  age?: number;
  steerDelay?: number;
  steerEnd?: number;
  turnRate?: number;
  sizeScale?: number;
  isOvercharged?: boolean;
  homingTargetId?: number;
  trail: Array<{ x: number; y: number }>;
}

export interface LightningArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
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
  drag?: number;
  ring?: boolean;
  ringSpeed?: number;
  ringWidth?: number;
  shape?: 'circle' | 'rock' | 'spark';
  rotation?: number;
  spin?: number;
  outlineColor?: string;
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
  acquiredFichas: Record<string, boolean>;
  nextUpgradeRareBonus: number;
  nextUpgradeEpicBonus: number;
  waveBannerTimer: number;
  waveBannerDuration: number;
  waveBannerTitle: string;
  waveBannerSub: string;
  fichaBannerTimer: number;
  fichaBannerDuration: number;
  fichaBannerName: string;
  fichaBannerDesc: string;
  fichaBannerIcon: CardIconKey | null;
  bossIntro: {
    name: string;
    epithet: string;
    type: BossType;
    visible: boolean;
  } | null;
  controlsInverted?: boolean;
}

export interface RunSummary {
  wave: number;
  level: number;
  kills: number;
  score: number;
  bossesDefeated: number;
  durationSeconds: number;
  isNewRecord: boolean;
  baseCoinsEarned: number;
  coinBonusPercent: number;
  coinsEarned: number;
  totalCoins: number;
  acquiredCards: Record<string, number>;
  acquiredFichas: Record<string, boolean>;
}
