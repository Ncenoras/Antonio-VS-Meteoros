import {
  AchievementDef,
  recordAchievementBossDefeated,
  recordAchievementCard,
  recordAchievementCoins,
  recordAchievementFicha,
  recordAchievementRunCompleted,
  recordAchievementShootingStar,
  recordAchievementWave,
} from './achievements';
import { soundEngine } from './audio';
import { getFichaForCard, getRequiredCardsForFicha } from './fichas';
import { createStarfield, RenderContextData, Star } from './renderer';
import {
  applyPermanentUpgrades,
  calculateRunCoins,
  loadCoins,
  PermanentUpgradeLevels,
  saveCoins,
} from './shop';
import {
  ActiveWaveEventSnapshot,
  Boss,
  BossType,
  CardDefinition,
  CardIconKey,
  Drone,
  Enemy,
  EnemyType,
  FichaDefinition,
  FloatingText,
  GravityEventVariant,
  HudSnapshot,
  LightningArc,
  Particle,
  PlayerState,
  PlayerStats,
  Projectile,
  RunSummary,
  ShootingStar,
  ShootingStarVariant,
  WaveEventType,
  WaveTimelineNode,
  XpOrb,
} from './types';

export class GameEngine {
  public width = 1200;
  public height = 720;
  public groundY = 640;

  public time = 0;
  public runDuration = 0;
  public stats: PlayerStats;
  public player: PlayerState;
  public drones: Drone[] = [];
  public enemies: Enemy[] = [];
  public boss: Boss | null = null;
  public shootingStar: ShootingStar | null = null;
  public projectiles: Projectile[] = [];
  public particles: Particle[] = [];
  public xpOrbs: XpOrb[] = [];
  public floatingTexts: FloatingText[] = [];
  public lightningArcs: LightningArc[] = [];
  public stars: Star[] = [];

  public wave = 1;
  public kills = 0;
  public score = 0;
  public bossesDefeated = 0;
  public level = 1;
  public xp = 0;
  public xpToNext = 50;
  public acquiredCards: Record<string, number> = {};
  public acquiredFichas: Record<string, boolean> = {};
  public nextUpgradeRareBonus = 0;
  public nextUpgradeEpicBonus = 0;
  private jumpHeld = false;

  public mouseX = 600;
  private nextEntityId = 1;

  // Wave spawner state
  private waveRemainingToSpawn = 0;
  private spawnTimer = 0;
  private waveTransitionTimer = 0;
  private waveBannerTimer = 2.6;
  private waveBannerDuration = 2.6;
  private waveBannerTitle = 'Onda 1';
  private waveBannerSub = 'Condritos detectados na atmosfera';
  private fichaBannerTimer = 0;
  private fichaBannerDuration = 3.2;
  private fichaBannerName = '';
  private fichaBannerDesc = '';
  private fichaBannerIcon: CardIconKey | null = null;
  private wavesSinceShootingStar = 0;
  private pendingShootingStarDelay: number | null = null;
  private bossBag: BossType[] = [];
  private lastBossType: BossType | null = null;

  // Camera shake & flashes
  public screenShakeEnabled = true;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private baseFlashTimer = 0;
  private screenFlashTimer = 0;
  private readonly screenFlashDuration = 2.2;
  private bossKilledByCrit = false;
  private coinsAwardedForRun = false;
  private bgProgress = 0;
  private bonusAirJumpAvailable = false;
  private critKillStreak = 0;
  private queuedCritShootingStar = false;
  private controlsInverted = false;
  public rerollsUsed = 0;
  private wavesWithoutReroll = 0;

  // Random Wave Events (~1 every 12-17 waves, never on boss waves)
  private activeWaveEventType: WaveEventType | null = null;
  private activeGravityVariant: GravityEventVariant = 'low';
  private waveEventPhase = 0;
  private nextEventWave = 12 + Math.floor(Math.random() * 6);
  private lastWaveEventType: WaveEventType | null = null;
  private gravityMultiplier = 1;
  private gravityTint = 0;
  private meteorRainSpawnTimer = 0;
  private pendingShootingStarVariant: ShootingStarVariant | null = null;
  private plannedUpToWave = 0;
  private wavePlans = new Map<
    number,
    Omit<WaveTimelineNode, 'offset' | 'exists' | 'isCurrent'>
  >();

  // Callbacks to React UI
  public onLevelUp?: () => void;
  public onShootingStarReward?: (variant: ShootingStarVariant) => void;
  public onGameOver?: (summary: RunSummary) => void;
  public onAchievementsUnlocked?: (achievements: AchievementDef[]) => void;

  private emitAchievements(unlocked: AchievementDef[]): void {
    if (unlocked.length > 0) {
      this.onAchievementsUnlocked?.(unlocked);
    }
  }

  constructor(width = 1200, height = 720) {
    this.width = width;
    this.height = height;
    this.groundY = Math.max(240, height - 76);
    this.stars = createStarfield(width, height);
    this.stats = this.createInitialStats();
    this.player = this.createInitialPlayer();
    this.startWave(1);
  }

  private createInitialStats(): PlayerStats {
    return {
      maxHp: 100,
      damage: 2,
      fireRateMultiplier: 1.0,
      moveSpeedMultiplier: 1.0,
      projectileSpeedMultiplier: 1.0,
      jumpHeightMultiplier: 1.0,
      xpMultiplier: 1.0,
      rareChanceBonus: 0,
      epicChanceBonus: 0,
      pierce: 0,
      critChance: 0,
      critBonusDamage: 0.5,
      shrapnelCount: 0,
      extraAirJumps: 0,
      burnStacks: 0,
      cardChoicesBonus: 0,
      droneCount: 0,
      droneDamageMultiplier: 1.0,
      waveHealPercent: 0,
      projectileSizeMultiplier: 1.0,
      playerScale: 1.0,
      critKillXpBonus: 0,
      coinMultiplier: 1.0,
      chainLightningChance: 0,
      chainLightningRays: 0,
    };
  }

  private createInitialPlayer(): PlayerState {
    return {
      x: this.width * 0.5,
      y: this.groundY,
      vx: 0,
      vy: 0,
      width: 26,
      height: 56,
      scale: 1,
      hp: 100,
      facing: 1,
      onGround: true,
      airJumpsUsed: 0,
      fireCooldown: 0,
      recoilTimer: 0,
      invulnTimer: 0,
      hitFlashTimer: 0,
      walkCycle: 0,
      squashX: 1,
      squashY: 1,
      scarfWave: 0,
      slowTimer: 0,
      burnTimer: 0,
      burnTickAccum: 0,
      fichaFireRateTimer: 0,
    };
  }

  public reset(
    width: number,
    height: number,
    permanentUpgrades: PermanentUpgradeLevels = {}
  ): void {
    this.resize(width, height);
    this.time = 0;
    this.runDuration = 0;
    this.stats = this.createInitialStats();
    this.player = this.createInitialPlayer();
    applyPermanentUpgrades(permanentUpgrades, this.stats, this.player);
    this.drones = [];
    this.enemies = [];
    this.boss = null;
    this.shootingStar = null;
    this.projectiles = [];
    this.particles = [];
    this.xpOrbs = [];
    this.floatingTexts = [];
    this.lightningArcs = [];
    this.wave = 1;
    this.kills = 0;
    this.score = 0;
    this.bossesDefeated = 0;
    this.level = 1;
    this.xp = 0;
    this.xpToNext = 50;
    this.acquiredCards = {};
    this.acquiredFichas = {};
    this.nextUpgradeRareBonus = 0;
    this.nextUpgradeEpicBonus = 0;
    this.jumpHeld = false;
    this.fichaBannerTimer = 0;
    this.fichaBannerName = '';
    this.fichaBannerDesc = '';
    this.fichaBannerIcon = null;
    this.mouseX = this.width * 0.5;
    this.shakeTimer = 0;
    this.baseFlashTimer = 0;
    this.screenFlashTimer = 0;
    this.bossKilledByCrit = false;
    this.coinsAwardedForRun = false;
    this.bgProgress = 0;
    this.bonusAirJumpAvailable = false;
    this.critKillStreak = 0;
    this.queuedCritShootingStar = false;
    this.controlsInverted = false;
    this.rerollsUsed = 0;
    this.wavesWithoutReroll = 0;
    this.activeWaveEventType = null;
    this.activeGravityVariant = 'low';
    this.waveEventPhase = 0;
    this.nextEventWave = 12 + Math.floor(Math.random() * 6);
    this.lastWaveEventType = null;
    this.gravityMultiplier = 1;
    this.gravityTint = 0;
    this.meteorRainSpawnTimer = 0;
    this.wavesSinceShootingStar = 0;
    this.pendingShootingStarDelay = null;
    this.pendingShootingStarVariant = null;
    this.plannedUpToWave = 0;
    this.wavePlans.clear();
    this.bossBag = [];
    this.lastBossType = null;
    this.startWave(1);
  }

  public hasFicha(cardId: string): boolean {
    return Boolean(this.acquiredFichas[cardId]);
  }

  public applyCardChoice(
    card: CardDefinition,
    mode: 'level_up' | 'shooting_star',
    powerMultiplier = 1
  ): FichaDefinition | null {
    card.apply(this.stats, this.player, powerMultiplier);
    const nextCount = (this.acquiredCards[card.id] || 0) + 1;
    this.acquiredCards[card.id] = nextCount;
    this.syncDrones();

    let unlockedFicha: FichaDefinition | null = null;
    const requiredCards = getRequiredCardsForFicha(card.rarity);

    // Unlock equivalent Ficha at 5 common, 4 rare, or 3 epic identical cards
    if (nextCount >= requiredCards && !this.acquiredFichas[card.id]) {
      const ficha = getFichaForCard(card.id);
      if (ficha) {
        this.acquiredFichas[card.id] = true;
        unlockedFicha = ficha;
        soundEngine.playFichaUnlock();
        const fichaColor =
          ficha.rarity === 'epica'
            ? '#a855f7'
            : ficha.rarity === 'rara'
              ? '#fb923c'
              : '#38bdf8';
        this.spawnBurst(
          this.player.x,
          this.player.y - 34 * this.player.scale,
          fichaColor,
          18
        );
        this.spawnExplosionRing(
          this.player.x,
          this.player.y - 26 * this.player.scale,
          120,
          fichaColor
        );
      }
    }

    // Radar de Raridades / Sintonia Épica Fichas: next level-up rarity chance bonus
    if (mode === 'level_up') {
      this.nextUpgradeRareBonus = 0;
      this.nextUpgradeEpicBonus = 0;
      if (card.rarity === 'comum' && this.hasFicha('radar_raridades')) {
        this.nextUpgradeRareBonus = 0.1;
      }
      if (card.rarity === 'rara' && this.hasFicha('sintonia_epica')) {
        this.nextUpgradeEpicBonus = 0.08;
      }
    }

    const newlyUnlocked: AchievementDef[] = [
      ...recordAchievementCard(card.id),
      ...(unlockedFicha ? recordAchievementFicha(card.id) : []),
    ];
    this.emitAchievements(newlyUnlocked);

    return unlockedFicha;
  }

  public recordRerollUsed(): void {
    this.rerollsUsed += 1;
    this.wavesWithoutReroll = 0;
  }

  public getNextRerollCost(): number {
    const base =
      this.rerollsUsed === 0 ? 0 : 5 * Math.pow(2, this.rerollsUsed - 1);
    return this.hasFicha('visao_expandida') ? Math.floor(base * 0.5) : base;
  }

  public resize(width: number, height: number): void {
    const prevGround = this.groundY;
    this.width = Math.max(320, width);
    this.height = Math.max(320, height);
    this.groundY = Math.max(240, this.height - 76);

    if (this.player) {
      if (this.player.onGround || Math.abs(this.player.y - prevGround) < 4) {
        this.player.y = this.groundY;
      }
      this.player.x = Math.max(28, Math.min(this.width - 28, this.player.x));
    }
    this.stars = createStarfield(this.width, this.height);
  }

  public setMouseX(x: number): void {
    this.mouseX = Math.max(24, Math.min(this.width - 24, x));
  }

  public jump(): void {
    this.jumpHeld = true;
    if (
      this.boss &&
      (this.boss.introState === 'roaring' || this.boss.introState === 'returning')
    ) {
      return;
    }
    const baseJumpVel = 560 * Math.sqrt(this.stats.jumpHeightMultiplier);
    if (this.player.onGround) {
      this.player.vy = -baseJumpVel;
      this.player.onGround = false;
      this.player.airJumpsUsed = 0;
      const fracJump = this.stats.extraAirJumps % 1;
      this.bonusAirJumpAvailable =
        fracJump > 0.001 && Math.random() < fracJump;
      this.player.squashX = 0.82;
      this.player.squashY = 1.22;
      soundEngine.playJump(false);
      this.spawnDustPuff(this.player.x, this.groundY, '#94a3b8');
    } else {
      const maxAirJumps =
        Math.floor(this.stats.extraAirJumps) +
        (this.bonusAirJumpAvailable ? 1 : 0);
      if (this.player.airJumpsUsed < maxAirJumps) {
        this.player.vy = -baseJumpVel * 0.92;
        this.player.airJumpsUsed += 1;
        this.player.squashX = 0.84;
        this.player.squashY = 1.2;
        soundEngine.playJump(true);
        this.spawnDustPuff(this.player.x, this.player.y - 6, '#38bdf8');
      }
    }
  }

  public releaseJump(): void {
    this.jumpHeld = false;
    if (
      this.hasFicha('molas_gravitacionais') &&
      !this.player.onGround &&
      this.player.vy < -150
    ) {
      this.player.vy *= 0.52;
    }
  }

  public syncDrones(): void {
    while (this.drones.length < this.stats.droneCount) {
      const idx = this.drones.length;
      this.drones.push({
        id: this.nextEntityId++,
        x: this.player.x + (idx % 2 === 0 ? -42 : 42),
        y: this.player.y - 72,
        angle: -Math.PI / 2,
        shootTimer: 0.4 + idx * 0.25,
        bobPhase: idx * 1.7,
        recoil: 0,
      });
    }
  }

  private pickNextEventWave(fromWave: number): number {
    let target = fromWave + 12 + Math.floor(Math.random() * 6);
    if (target % 10 === 0) target += 1;
    return target;
  }

  private ensureWavePlansUpTo(targetWave: number): void {
    while (this.plannedUpToWave < targetWave) {
      const w = this.plannedUpToWave + 1;
      this.plannedUpToWave = w;

      if (w % 10 === 0) {
        if (w >= this.nextEventWave) {
          this.nextEventWave = w + 1;
        }
        this.wavePlans.set(w, {
          wave: w,
          isBoss: true,
          eventType: null,
          shootingStarVariant: null,
        });
        continue;
      }

      let eventType: WaveEventType | null = null;
      let gravityVariant: GravityEventVariant | undefined;
      if (w >= this.nextEventWave) {
        const pool: WaveEventType[] = [
          'gravity_shift',
          'solar_storm',
          'meteor_rain',
          'sandstorm',
        ];
        const candidates = this.lastWaveEventType
          ? pool.filter((t) => t !== this.lastWaveEventType)
          : pool;
        eventType = candidates[Math.floor(Math.random() * candidates.length)];
        this.lastWaveEventType = eventType;
        if (eventType === 'gravity_shift') {
          const variants: GravityEventVariant[] = ['low', 'high', 'oscillating'];
          gravityVariant =
            variants[Math.floor(Math.random() * variants.length)];
        }
        this.nextEventWave = this.pickNextEventWave(w);
      }

      this.wavesSinceShootingStar += 1;
      const isNewMeteorWave = this.getNewMeteorNameForWave(w) !== null;
      const roll = Math.random();
      const shouldScheduleStar =
        !isNewMeteorWave &&
        (this.wavesSinceShootingStar >= 4 ||
          (this.wavesSinceShootingStar === 3 && roll < 0.72) ||
          (this.wavesSinceShootingStar === 2 && roll < 0.28));

      let shootingStarVariant: ShootingStarVariant | null = null;
      if (shouldScheduleStar) {
        this.wavesSinceShootingStar = 0;
        const variants: ShootingStarVariant[] = ['red', 'blue', 'green', 'yellow'];
        shootingStarVariant =
          variants[Math.floor(Math.random() * variants.length)];
      }

      this.wavePlans.set(w, {
        wave: w,
        isBoss: false,
        eventType,
        gravityVariant,
        shootingStarVariant,
      });
    }
  }

  private activateWaveEvent(
    chosen: WaveEventType,
    gravityVariant?: GravityEventVariant
  ): void {
    this.activeWaveEventType = chosen;
    this.waveEventPhase = 0;

    if (chosen === 'gravity_shift') {
      this.activeGravityVariant = gravityVariant ?? 'low';
    } else if (chosen === 'meteor_rain') {
      this.meteorRainSpawnTimer = 0.95;
    } else if (chosen === 'sandstorm') {
      this.controlsInverted = true;
    }
    soundEngine.playWaveEvent(chosen);
  }

  private spawnMeteorRainBurst(): void {
    const count = 3 + (Math.random() < 0.45 ? 1 : 0);
    const dropXs: number[] = [];
    const clampedPlayerX = Math.max(42, Math.min(this.width - 42, this.player.x));
    dropXs.push(clampedPlayerX);

    let safety = 0;
    while (dropXs.length < count && safety < 40) {
      safety++;
      const candidateX = 42 + Math.random() * Math.max(40, this.width - 84);
      if (dropXs.every((ex) => Math.abs(ex - candidateX) >= 88)) {
        dropXs.push(candidateX);
      }
    }
    while (dropXs.length < count) {
      dropXs.push(42 + Math.random() * Math.max(40, this.width - 84));
    }

    const expressions: Array<'happy' | 'sad' | 'angry' | 'scared'> = [
      'happy',
      'sad',
      'angry',
      'scared',
    ];
    for (let i = expressions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [expressions[i], expressions[j]] = [expressions[j], expressions[i]];
    }

    for (let k = 0; k < dropXs.length; k++) {
      const tDur = 0.9 + k * 0.17;
      this.projectiles.push({
        id: this.nextEntityId++,
        kind: 'event_meteor_rain',
        fromPlayer: false,
        x: dropXs[k],
        y: -52,
        vx: 0,
        vy: 0,
        radius: 20,
        damage: 12,
        pierceLeft: 0,
        life: tDur + 2.4,
        maxLife: tDur + 2.4,
        angle: Math.random() * Math.PI * 2,
        spinSpeed: (k % 2 === 0 ? 1 : -1) * 3.2,
        meteorExpression: expressions[k % expressions.length],
        telegraphTimer: tDur,
        telegraphDuration: tDur,
        trail: [],
      });
    }
  }

  public startWave(waveNum: number): void {
    this.wave = waveNum;
    if (waveNum > 1) {
      this.emitAchievements(recordAchievementWave(waveNum));
      if (this.rerollsUsed > 1) {
        this.wavesWithoutReroll += 1;
        if (this.wavesWithoutReroll >= 2) {
          this.rerollsUsed = Math.max(1, this.rerollsUsed - 1);
          this.wavesWithoutReroll = 0;
        }
      } else {
        this.wavesWithoutReroll = 0;
      }
    }

    // Ensure current wave and the next 2 waves are planned for the timeline HUD
    this.ensureWavePlansUpTo(waveNum + 2);
    const plan = this.wavePlans.get(waveNum);

    // Clear previous wave's random event cleanly
    this.activeWaveEventType = null;
    this.controlsInverted = false;
    this.waveEventPhase = 0;
    this.meteorRainSpawnTimer = 0;
    this.projectiles = this.projectiles.filter(
      (p) => p.kind !== 'event_meteor_rain'
    );

    if (waveNum % 10 === 0) {
      const bossIndex = Math.floor(waveNum / 10) - 1;
      if (this.bossBag.length === 0) {
        const freshBag: BossType[] = [
          'hoba',
          'tunguska',
          'chicxulub',
          'chelyabinsk',
          'ensisheim',
          'willamette',
          'barringer',
          'allende',
        ];
        for (let i = freshBag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [freshBag[i], freshBag[j]] = [freshBag[j], freshBag[i]];
        }
        // Prevent repeating the exact same boss back-to-back across cycle boundaries
        if (this.lastBossType && freshBag[freshBag.length - 1] === this.lastBossType) {
          [freshBag[0], freshBag[freshBag.length - 1]] = [
            freshBag[freshBag.length - 1],
            freshBag[0],
          ];
        }
        this.bossBag = freshBag;
      }
      const bossType = this.bossBag.pop()!;
      this.lastBossType = bossType;
      this.spawnBoss(bossType, bossIndex);
      this.waveRemainingToSpawn = 0;
      this.waveBannerTimer = 0;
      this.waveBannerDuration = 0;
      this.pendingShootingStarDelay = null;
      this.pendingShootingStarVariant = null;
    } else {
      if (plan?.eventType) {
        this.activateWaveEvent(plan.eventType, plan.gravityVariant);
      }

      this.waveRemainingToSpawn =
        waveNum <= 9
          ? 5 + Math.floor(waveNum * 1.45)
          : 18 + Math.min(18, Math.floor((waveNum - 9) * 0.65));
      this.spawnTimer = 0.42;

      if (this.activeWaveEventType === 'gravity_shift') {
        this.waveBannerTimer = 3.1;
        this.waveBannerDuration = 3.1;
        this.waveBannerTitle = `Onda ${waveNum} · Gravidade Alterada`;
        this.waveBannerSub =
          this.activeGravityVariant === 'low'
            ? 'Gravidade reduzida — pulos mais leves e flutuantes'
            : this.activeGravityVariant === 'high'
              ? 'Gravidade aumentada — pulos bem mais pesados'
              : 'Gravidade instável — oscila entre leve e pesada na onda';
      } else if (this.activeWaveEventType === 'solar_storm') {
        this.waveBannerTimer = 3.1;
        this.waveBannerDuration = 3.1;
        this.waveBannerTitle = `Onda ${waveNum} · Tempestade Solar`;
        this.waveBannerSub =
          'Todos os meteoros derrotados dão o dobro de XP nesta onda';
      } else if (this.activeWaveEventType === 'meteor_rain') {
        this.waveBannerTimer = 3.1;
        this.waveBannerDuration = 3.1;
        this.waveBannerTitle = `Onda ${waveNum} · Chuva de Meteoros`;
        this.waveBannerSub =
          'Desvie dos meteoros caindo do céu durante toda a onda';
      } else if (this.activeWaveEventType === 'sandstorm') {
        this.waveBannerTimer = 3.1;
        this.waveBannerDuration = 3.1;
        this.waveBannerTitle = `Onda ${waveNum} · Tempestade de Areia`;
        this.waveBannerSub =
          'Ventos desérticos invertem os controles de Antonio durante toda a onda';
      } else {
        this.waveBannerTimer = 2.4;
        this.waveBannerDuration = 2.4;
        this.waveBannerTitle = `Onda ${waveNum}`;
        this.waveBannerSub = this.getWaveSubtitle(waveNum);
      }

      if (plan?.shootingStarVariant) {
        this.pendingShootingStarDelay = 2.0 + Math.random() * 4.5;
        this.pendingShootingStarVariant = plan.shootingStarVariant;
      } else {
        this.pendingShootingStarDelay = null;
        this.pendingShootingStarVariant = null;
      }
    }
  }

  private getNewMeteorNameForWave(waveNum: number): string | null {
    switch (waveNum) {
      case 6:
        return 'Carbonáceo';
      case 11:
        return 'Siderito';
      case 16:
        return 'Acondrito';
      case 21:
        return 'Palasito';
      case 26:
        return 'Cometa';
      case 31:
        return 'Mesossiderito';
      case 36:
        return 'Enstatito';
      case 41:
        return 'Eucrito';
      case 51:
        return 'Diogenito';
      case 61:
        return 'Bólido';
      default:
        return null;
    }
  }

  private getWaveSubtitle(waveNum: number): string {
    if (waveNum === 6) return 'Alerta: Carbonáceos velozes avistados';
    if (waveNum === 11) return 'Alerta: Sideritos blindados entrando na órbita';
    if (waveNum === 16) return 'Alerta: Acondritos explosivos a caminho';
    if (waveNum === 21) return 'Alerta: Palasitos atiradores detectados';
    if (waveNum === 26) return 'Alerta: Cometas congelantes detectados na atmosfera';
    if (waveNum === 31) return 'Alerta: Mesossideritos divisíveis entrando em órbita';
    if (waveNum === 36) return 'Alerta: Enstatitos camuflados detectados no radar';
    if (waveNum === 41) return 'Alerta: Eucritos flamejantes entrando na atmosfera';
    if (waveNum === 51) return 'Alerta: Diogenitos refletores detectados no radar';
    if (waveNum === 61) return 'Alerta: Bólidos superbrilhantes em alta velocidade';
    if (waveNum % 10 === 9) return 'Prepare-se: um Chefe se aproxima na próxima onda';
    return 'Destrua os meteoros antes que atinjam a base';
  }

  private spawnBoss(type: BossType, bossIndex: number): void {
    // Increase boss HP by 50% every 10 waves (starting at 300 on wave 10)
    const hp = Math.round(300 * Math.pow(1.5, bossIndex));
    const anchorX = this.width * 0.5;
    const anchorY = type === 'hoba' ? 142 : 148;
    const bossMeta: Record<
      BossType,
      { name: string; subtitle: string; shortName: string; epithet: string; radius: number }
    > = {
      hoba: {
        name: 'Hoba, A Muralha Plana',
        subtitle: 'Placa Férrea 3D · Esmagamento & Ondas Bilaterais',
        shortName: 'Hoba',
        epithet: 'A Muralha Plana',
        radius: 56,
      },
      tunguska: {
        name: 'Tunguska, O Impacto Fantasma',
        subtitle: 'Anomalia Espectral · Teleporte & Ondas Sísmicas',
        shortName: 'Tunguska',
        epithet: 'O Impacto Fantasma',
        radius: 54,
      },
      chicxulub: {
        name: 'Chicxulub, O Exterminador',
        subtitle: 'Cataclismo Mesozoico · Invocador Pré-Histórico',
        shortName: 'Chicxulub',
        epithet: 'O Exterminador',
        radius: 60,
      },
      chelyabinsk: {
        name: 'Chelyabinsk, O Flashbang Natural',
        subtitle: 'Núcleo Solar · Raios Guiados & Clarão Cegante',
        shortName: 'Chelyabinsk',
        epithet: 'O Flashbang Natural',
        radius: 56,
      },
      ensisheim: {
        name: 'Ensisheim, O Prisioneiro',
        subtitle: 'Colosso Acorrentado · Chicotadas & Impacto Ancorado',
        shortName: 'Ensisheim',
        epithet: 'O Prisioneiro',
        radius: 58,
      },
      willamette: {
        name: 'Willamette, O Colosso de Ferro',
        subtitle: 'Titã Industrial · Chuva de Fumaça & Sucata Pesada',
        shortName: 'Willamette',
        epithet: 'O Colosso de Ferro',
        radius: 60,
      },
      barringer: {
        name: 'Barringer, O Titã Desértico',
        subtitle: 'Cratera Árida · Cactos, Mergulho & Tempestade de Areia',
        shortName: 'Barringer',
        epithet: 'O Titã Desértico',
        radius: 58,
      },
      allende: {
        name: 'Allende, O Enxame Fragmentado',
        subtitle: 'Aglomerado Sombrio · Bumerangues & Queda em Pedaços',
        shortName: 'Allende',
        epithet: 'O Enxame Fragmentado',
        radius: 62,
      },
    };
    const meta = bossMeta[type];

    const allendePieceLayout = [
      { ox: -25, oy: -22, radius: 26, seed: 0 },
      { ox: 26, oy: -20, radius: 25, seed: 1 },
      { ox: 0, oy: 0, radius: 30, seed: 2 },
      { ox: -26, oy: 22, radius: 25, seed: 3 },
      { ox: 25, oy: 24, radius: 26, seed: 4 },
    ];
    const allendePieces =
      type === 'allende'
        ? allendePieceLayout.map((cfg, idx) => ({
            id: idx,
            ox: cfg.ox,
            oy: cfg.oy,
            x: anchorX + cfg.ox,
            y: -115 + cfg.oy,
            vx: 0,
            vy: 0,
            radius: cfg.radius,
            rotation: 0,
            seed: cfg.seed,
            state: 'united' as const,
            timer: 0,
          }))
        : undefined;

    this.boss = {
      id: this.nextEntityId++,
      type,
      name: meta.name,
      subtitle: meta.subtitle,
      x: anchorX,
      y: -115,
      anchorX,
      anchorY,
      radius: meta.radius,
      hp,
      maxHp: hp,
      phaseTimer: 0,
      attackTimer: 1.6,
      specialTimer: 4.0,
      teleportState: 'active',
      teleportTimer: 6.5,
      alpha: 1,
      patrolDir: 1,
      hitFlash: 0,
      burnTimer: 0,
      burnTickAccum: 0,
      burnDps: 0,
      hitIds: new Set<number>(),
      sauropodPhase: 0,
      dying: false,
      deathTimer: 0,
      deathDuration: 1.5,
      deathSparkAccum: 0,
      shortName: meta.shortName,
      epithet: meta.epithet,
      introState: 'descending',
      introTimer: 0,
      hobaState: 'hover',
      hobaTimer: 1.85,
      hobaVy: 0,
      spinAngle: 0,
      chelyabinskState: 'spinning',
      chelyabinskTimer: 6.2,
      ensisheimState: 'patrol',
      ensisheimTimer: 1.5,
      ensisheimVy: 0,
      ensisheimWhipTargets: [],
      ensisheimWhipHit: false,
      ensisheimAnchorPoints: [],
      ensisheimNextAttack: 'whip',
      willametteState: 'patrol',
      willametteTimer: 1.5,
      willametteScrapShotsLeft: 0,
      willametteScrapCooldown: 0,
      willametteNextAttack: 'smoke',
      barringerState: 'patrol',
      barringerTimer: 1.45,
      barringerCactusShotsLeft: 0,
      barringerCactusCooldown: 0,
      barringerDiveVx: 0,
      barringerDiveVy: 0,
      barringerNextAttack: 'cactus',
      allendeState: 'patrol',
      allendeTimer: 1.4,
      allendeSubTimer: 0,
      allendeDropIndex: 0,
      allendeNextAttack: 'boomerang',
      allendePieces,
    };
  }

  private pickEnemyTypeForWave(waveNum: number): EnemyType {
    const pool: Array<{ type: EnemyType; weight: number }> = [
      { type: 'condrito', weight: 46 },
    ];
    if (waveNum >= 6) pool.push({ type: 'carbonaceo', weight: 28 });
    if (waveNum >= 11) pool.push({ type: 'siderito', weight: 18 });
    if (waveNum >= 16) pool.push({ type: 'acondrito', weight: 16 });
    if (waveNum >= 21) pool.push({ type: 'pallasito', weight: 18 });
    if (waveNum >= 26) pool.push({ type: 'cometa', weight: 16 });
    if (waveNum >= 31) pool.push({ type: 'mesossiderito', weight: 14 });
    if (waveNum >= 36) pool.push({ type: 'enstatito', weight: 15 });
    if (waveNum >= 41) pool.push({ type: 'eucrito', weight: 15 });
    if (waveNum >= 51) pool.push({ type: 'diogenito', weight: 13 });
    if (waveNum >= 61) pool.push({ type: 'bolido', weight: 14 });

    const total = pool.reduce((sum, item) => sum + item.weight, 0);
    let roll = Math.random() * total;
    for (const item of pool) {
      roll -= item.weight;
      if (roll <= 0) return item.type;
    }
    return 'condrito';
  }

  private spawnEnemy(): void {
    const type = this.pickEnemyTypeForWave(this.wave);
    const margin = 52;
    const x = margin + Math.random() * (this.width - margin * 2);

    let radius = 22;
    let hp = 5;
    let vy = 94 + this.wave * 2.2;
    let baseDamage = 20;
    let contactDamage = 20;
    let explosionDamage = 0;
    let xpValue = 12;
    let scoreValue = 100;

    if (type === 'condrito') {
      radius = 22;
      hp = 5;
      vy = 94 + Math.min(80, this.wave * 2.1);
      baseDamage = 20;
      contactDamage = 20;
      xpValue = 12;
      scoreValue = 100;
    } else if (type === 'carbonaceo') {
      radius = 15;
      hp = 3;
      vy = 122 + Math.min(55, this.wave * 1.7);
      baseDamage = 15;
      contactDamage = 15;
      xpValue = 14;
      scoreValue = 125;
    } else if (type === 'siderito') {
      radius = 30;
      hp = 12;
      vy = 64 + Math.min(45, this.wave * 1.3);
      baseDamage = 35;
      contactDamage = 35;
      xpValue = 24;
      scoreValue = 220;
    } else if (type === 'pallasito') {
      radius = 24;
      hp = 7;
      vy = 48 + Math.min(35, this.wave * 1.1);
      baseDamage = 30;
      contactDamage = 20;
      xpValue = 22;
      scoreValue = 200;
    } else if (type === 'acondrito') {
      radius = 27;
      hp = 14;
      vy = 86 + Math.min(60, this.wave * 1.7);
      baseDamage = 50;
      contactDamage = 30;
      explosionDamage = 30;
      xpValue = 28;
      scoreValue = 260;
    } else if (type === 'cometa') {
      radius = 25;
      hp = 10;
      vy = 46 + Math.min(34, this.wave * 1.0);
      baseDamage = 30;
      contactDamage = 30;
      xpValue = 26;
      scoreValue = 250;
    } else if (type === 'mesossiderito') {
      radius = 29;
      hp = 20;
      vy = 72 + Math.min(48, this.wave * 1.3);
      baseDamage = 30;
      contactDamage = 30;
      xpValue = 30;
      scoreValue = 280;
    } else if (type === 'enstatito') {
      radius = 25;
      hp = 18;
      vy = 98 + Math.min(66, this.wave * 1.85);
      baseDamage = 25;
      contactDamage = 25;
      xpValue = 32;
      scoreValue = 310;
    } else if (type === 'eucrito') {
      radius = 27;
      hp = 22;
      vy = 52 + Math.min(36, this.wave * 1.1);
      baseDamage = 30;
      contactDamage = 30;
      xpValue = 36;
      scoreValue = 340;
    } else if (type === 'diogenito') {
      radius = 36;
      hp = 100;
      vy = 32 + Math.min(22, this.wave * 0.45);
      baseDamage = 50;
      contactDamage = 50;
      xpValue = 55;
      scoreValue = 550;
    } else if (type === 'bolido') {
      radius = 23;
      hp = 14;
      vy = 232 + Math.min(72, this.wave * 0.85);
      baseDamage = 25;
      contactDamage = 25;
      xpValue = 42;
      scoreValue = 420;
    }

    const minExplodeY = this.height * 0.25;
    const maxExplodeY = Math.min(this.groundY - 75, this.height * 0.75);
    const explodeY =
      type === 'bolido'
        ? minExplodeY + Math.random() * Math.max(40, maxExplodeY - minExplodeY)
        : undefined;

    this.enemies.push({
      id: this.nextEntityId++,
      type,
      x,
      y: -radius - 10,
      vx: (Math.random() - 0.5) * 28,
      vy,
      radius,
      hp,
      maxHp: hp,
      baseDamage,
      contactDamage,
      explosionDamage,
      xpValue,
      scoreValue,
      rotation: type === 'mesossiderito' ? 0 : Math.random() * Math.PI * 2,
      spinSpeed:
        type === 'mesossiderito'
          ? 0
          : type === 'diogenito'
            ? (Math.random() - 0.5) * 0.55
            : type === 'bolido'
              ? (Math.random() - 0.5) * 3.8
              : (Math.random() - 0.5) * 1.6,
      hitFlash: 0,
      burnTimer: 0,
      burnTickAccum: 0,
      burnDps: 0,
      shootTimer: 1.2 + Math.random() * 1.2,
      wobblePhase: Math.random() * Math.PI * 2,
      expressionSeed: Math.random(),
      hitIds: new Set<number>(),
      isSplitChild: false,
      cloakTimer: type === 'enstatito' ? 1.0 : undefined,
      cloakRevealTimer: type === 'enstatito' ? 0 : undefined,
      cloakAlpha: type === 'enstatito' ? 1 : undefined,
      explodeY,
    });
  }

  public update(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);

    if (
      this.boss &&
      (this.boss.introState === 'roaring' || this.boss.introState === 'returning')
    ) {
      if (this.shakeTimer > 0) this.shakeTimer -= clampedDt;
      this.updateBossIntroFreeze(clampedDt);
      return;
    }

    this.time += clampedDt;
    this.runDuration += clampedDt;
    const targetBgProgress = Math.max(0, this.wave - 1);
    this.bgProgress +=
      (targetBgProgress - this.bgProgress) * Math.min(1, clampedDt * 1.4);

    if (this.waveBannerTimer > 0) this.waveBannerTimer -= clampedDt;
    if (this.fichaBannerTimer > 0) {
      this.fichaBannerTimer = Math.max(0, this.fichaBannerTimer - clampedDt);
    }
    if (this.shakeTimer > 0) this.shakeTimer -= clampedDt;
    if (this.baseFlashTimer > 0) this.baseFlashTimer -= clampedDt;
    if (this.screenFlashTimer > 0) {
      this.screenFlashTimer = Math.max(0, this.screenFlashTimer - clampedDt);
    }

    // Random Wave Events live updates
    let targetGravityMult = 1;
    let targetGravityTint = 0;
    if (this.activeWaveEventType === 'gravity_shift') {
      this.waveEventPhase += clampedDt;
      if (this.activeGravityVariant === 'low') {
        targetGravityMult = 0.52;
        targetGravityTint = -1;
      } else if (this.activeGravityVariant === 'high') {
        targetGravityMult = 1.78;
        targetGravityTint = 1;
      } else {
        const osc = Math.sin(this.waveEventPhase * 1.15);
        targetGravityTint = osc;
        targetGravityMult =
          osc < 0 ? 1 + osc * 0.48 : 1 + osc * 0.78;
      }
    }
    this.gravityMultiplier +=
      (targetGravityMult - this.gravityMultiplier) * Math.min(1, clampedDt * 4.5);
    this.gravityTint +=
      (targetGravityTint - this.gravityTint) * Math.min(1, clampedDt * 3.2);
    if (Math.abs(this.gravityTint) < 0.002 && targetGravityTint === 0) {
      this.gravityTint = 0;
    }

    if (
      this.activeWaveEventType === 'meteor_rain' &&
      (this.waveRemainingToSpawn > 0 || this.enemies.length > 0)
    ) {
      this.meteorRainSpawnTimer -= clampedDt;
      if (this.meteorRainSpawnTimer <= 0) {
        this.meteorRainSpawnTimer = 1.55 + Math.random() * 0.45;
        this.spawnMeteorRainBurst();
      }
    } else if (
      this.activeWaveEventType === 'sandstorm' &&
      Math.random() < Math.min(1, clampedDt * 18)
    ) {
      const sandLife = 0.55 + Math.random() * 0.35;
      this.particles.push({
        x: this.width + 20,
        y: 36 + Math.random() * (this.groundY - 46),
        vx: -(320 + Math.random() * 210),
        vy: 18 + (Math.random() - 0.5) * 36,
        size: 2 + Math.random() * 2.5,
        color: Math.random() < 0.5 ? '#fde047' : '#d97706',
        alpha: 0.65,
        life: sandLife,
        maxLife: sandLife,
      });
    }

    this.updatePlayer(clampedDt);
    this.updateDrones(clampedDt);
    this.updateSpawner(clampedDt);
    this.updateShootingStar(clampedDt);
    this.updateEnemies(clampedDt);
    this.updateBoss(clampedDt);
    this.updateProjectiles(clampedDt);
    this.updateXpOrbs(clampedDt);
    this.updateParticles(clampedDt);
    this.updateFloatingTexts(clampedDt);
    this.updateLightningArcs(clampedDt);

    // Check wave completion
    if (
      this.waveRemainingToSpawn === 0 &&
      this.enemies.length === 0 &&
      !this.boss
    ) {
      this.waveTransitionTimer += clampedDt;
      if (this.waveTransitionTimer >= 1.1) {
        this.waveTransitionTimer = 0;
        const totalWaveHealPercent =
          this.stats.waveHealPercent +
          (this.hasFicha('blindagem_estelar') ? 0.04 : 0);
        if (totalWaveHealPercent > 0 && this.player.hp < this.stats.maxHp) {
          const healAmt = Math.max(
            1,
            Math.round(this.stats.maxHp * totalWaveHealPercent)
          );
          const actualHeal = Math.min(this.stats.maxHp - this.player.hp, healAmt);
          this.player.hp = Math.min(this.stats.maxHp, this.player.hp + healAmt);
          if (actualHeal > 0) {
            this.spawnFloatingText(
              this.player.x,
              this.player.y - 68 * this.player.scale,
              `+${Math.round(actualHeal)} HP`,
              '#34d399',
              15
            );
          }
        }
        this.startWave(this.wave + 1);
      }
    }
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.hitFlashTimer > 0) p.hitFlashTimer -= dt;
    if (p.recoilTimer > 0) p.recoilTimer -= dt;
    if (p.slowTimer > 0) p.slowTimer = Math.max(0, p.slowTimer - dt);
    if (p.burnTimer > 0) {
      p.burnTickAccum += dt;
      while (p.burnTickAccum >= 1.0 && p.burnTimer > 0) {
        p.burnTickAccum -= 1.0;
        this.applyPlayerBurnTick();
      }
      p.burnTimer = Math.max(0, p.burnTimer - dt);
      if (p.burnTimer <= 0) {
        p.burnTickAccum = 0;
      }
    }
    if (p.fichaFireRateTimer > 0) {
      p.fichaFireRateTimer = Math.max(0, p.fichaFireRateTimer - dt);
    }

    // Smooth recovery of squash & stretch
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);

    // Follow mouse horizontally at movement speed (inverted during Barringer's Sandstorm)
    const slowFactor = p.slowTimer > 0 ? 0.55 : 1;
    const moveSpeed = 340 * this.stats.moveSpeedMultiplier * slowFactor;
    const targetMouseX = this.controlsInverted
      ? this.width - this.mouseX
      : this.mouseX;
    const dx = targetMouseX - p.x;
    if (Math.abs(dx) > 4) {
      const dir = Math.sign(dx) as 1 | -1;
      const step = Math.min(Math.abs(dx), moveSpeed * dt);
      p.vx = dir * (step / dt);
      p.x += dir * step;
      p.facing = dir;
      p.walkCycle += dt * (11 * this.stats.moveSpeedMultiplier * slowFactor);
      p.scarfWave += dt * 4;
    } else {
      p.vx = 0;
    }
    p.x = Math.max(22, Math.min(this.width - 22, p.x));

    // Vertical physics (gravity & landing, Mario-style variable jump when Controle de Impulso Ficha is active)
    if (!p.onGround) {
      const baseGrav = 1480 * this.gravityMultiplier;
      const gravity =
        this.hasFicha('molas_gravitacionais') && !this.jumpHeld && p.vy < 0
          ? baseGrav * 2.25
          : baseGrav;
      p.vy += gravity * dt;
      p.y += p.vy * dt;
      if (p.y >= this.groundY) {
        p.y = this.groundY;
        p.vy = 0;
        p.onGround = true;
        p.airJumpsUsed = 0;
        p.squashX = 1.18;
        p.squashY = 0.84;
        this.spawnDustPuff(p.x, this.groundY, '#64748b');
      }
    }

    // Auto-fire upward laser (doubled fire rate while Gatilho Relâmpago Ficha buff is active)
    p.fireCooldown -= dt;
    if (p.fireCooldown <= 0) {
      const effectiveFireRate =
        this.stats.fireRateMultiplier * (p.fichaFireRateTimer > 0 ? 2 : 1);
      const interval = 0.31 / effectiveFireRate;
      p.fireCooldown = interval;
      p.recoilTimer = 0.09;
      this.firePlayerLaser();
    }
  }

  private firePlayerLaser(): void {
    const isOvercharged =
      this.stats.chainLightningChance > 0 &&
      Math.random() < this.stats.chainLightningChance;
    const isCrit = Math.random() < this.stats.critChance;
    const dmg = isCrit
      ? this.stats.damage * (1 + this.stats.critBonusDamage)
      : this.stats.damage;

    const s = this.player.scale;
    const projSize = this.stats.projectileSizeMultiplier * (isOvercharged ? 1.18 : 1);
    const gunX = this.player.x + this.player.facing * 11 * s;
    const gunY = this.player.y - 50 * s;
    const speed = 700 * this.stats.projectileSpeedMultiplier;

    const basePierce = Math.floor(this.stats.pierce);
    const fracPierce = this.stats.pierce % 1;
    const pierceLeft =
      basePierce + (fracPierce > 0.001 && Math.random() < fracPierce ? 1 : 0);

    this.projectiles.push({
      id: this.nextEntityId++,
      kind: 'player_laser',
      fromPlayer: true,
      x: gunX,
      y: gunY,
      vx: 0,
      vy: -speed,
      radius: 7 * projSize,
      damage: dmg,
      isCrit,
      pierceLeft,
      life: 2.2,
      maxLife: 2.2,
      angle: -Math.PI / 2,
      sizeScale: projSize,
      isOvercharged,
      trail: [],
    });

    soundEngine.playLaser(isCrit || isOvercharged);
  }

  private updateDrones(dt: number): void {
    this.syncDrones();
    const total = this.drones.length;
    for (let i = 0; i < total; i++) {
      const drone = this.drones[i];
      if (drone.recoil > 0) drone.recoil -= dt;

      // Orbit offset around Antonio
      const offsetSign = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2) + 1;
      const targetX = this.player.x + offsetSign * (36 + tier * 22);
      const targetY = this.player.y - 66 * this.player.scale - (i % 3) * 14;

      drone.x += (targetX - drone.x) * Math.min(1, dt * 6.5);
      drone.y += (targetY - drone.y) * Math.min(1, dt * 6.5);

      // Find nearest target (enemy or boss)
      let bestTarget: { x: number; y: number } | null = null;
      let bestDist = Infinity;

      for (const e of this.enemies) {
        if (
          (e.type === 'enstatito' && (e.cloakAlpha ?? 1) < 0.35) ||
          (e.spawnInvulnTimer ?? 0) > 0
        ) {
          continue;
        }
        const d = Math.hypot(e.x - drone.x, e.y - drone.y);
        if (d < bestDist) {
          bestDist = d;
          bestTarget = e;
        }
      }
      if (
        this.boss &&
        this.boss.introState === 'active' &&
        !this.boss.dying &&
        this.boss.alpha > 0.35
      ) {
        const d = Math.hypot(this.boss.x - drone.x, this.boss.y - drone.y);
        if (d < bestDist) {
          bestTarget = this.boss;
        }
      }

      if (bestTarget) {
        drone.angle = Math.atan2(bestTarget.y - drone.y, bestTarget.x - drone.x);
      } else {
        drone.angle = -Math.PI / 2;
      }

      drone.shootTimer -= dt;
      if (drone.shootTimer <= 0 && bestTarget) {
        drone.shootTimer = 0.68 / Math.sqrt(this.stats.fireRateMultiplier);
        drone.recoil = 0.1;
        const speed = 640 * this.stats.projectileSpeedMultiplier;
        const projSize = this.stats.projectileSizeMultiplier;
        const isCrit = Math.random() < this.stats.critChance;
        const baseDmg = this.hasFicha('robozinho_guardiao')
          ? Math.max(0.5, this.stats.damage)
          : Math.max(
              0.5,
              this.stats.damage * 0.5 * this.stats.droneDamageMultiplier
            );
        const dmg = isCrit ? baseDmg * (1 + this.stats.critBonusDamage) : baseDmg;

        this.projectiles.push({
          id: this.nextEntityId++,
          kind: 'drone_laser',
          fromPlayer: true,
          x: drone.x + Math.cos(drone.angle) * 12,
          y: drone.y + Math.sin(drone.angle) * 12,
          vx: Math.cos(drone.angle) * speed,
          vy: Math.sin(drone.angle) * speed,
          radius: 5 * projSize,
          damage: dmg,
          isCrit,
          pierceLeft: 0,
          life: 2.0,
          maxLife: 2.0,
          angle: drone.angle,
          sizeScale: projSize,
          trail: [],
        });
      }
    }
  }

  private updateSpawner(dt: number): void {
    if (this.waveRemainingToSpawn <= 0) return;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnEnemy();
      this.waveRemainingToSpawn -= 1;
      const baseInterval = Math.max(0.38, 1.32 - this.wave * 0.038);
      this.spawnTimer = baseInterval * (0.75 + Math.random() * 0.5);
    }
  }

  private spawnShootingStar(forcedVariant?: ShootingStarVariant): void {
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? -24 : this.width + 24;
    const startY = 48 + Math.random() * 80;
    const dir = fromLeft ? 1 : -1;
    const speedX = 215 + Math.random() * 55;
    const speedY = 105 + Math.random() * 35;
    const variants: ShootingStarVariant[] = ['red', 'blue', 'green', 'yellow'];
    const variant =
      forcedVariant ?? variants[Math.floor(Math.random() * variants.length)];

    this.shootingStar = {
      id: this.nextEntityId++,
      variant,
      x: startX,
      y: startY,
      vx: dir * speedX,
      vy: speedY,
      radius: 22,
      rotation: 0,
      life: 9.0,
      maxLife: 9.0,
      trail: [],
    };
  }

  private updateShootingStar(dt: number): void {
    if (this.queuedCritShootingStar && !this.shootingStar) {
      this.queuedCritShootingStar = false;
      this.spawnShootingStar();
    }
    if (this.pendingShootingStarDelay !== null && !this.boss && !this.shootingStar) {
      this.pendingShootingStarDelay -= dt;
      if (this.pendingShootingStarDelay <= 0) {
        this.pendingShootingStarDelay = null;
        const forcedVariant = this.pendingShootingStarVariant ?? undefined;
        this.pendingShootingStarVariant = null;
        this.spawnShootingStar(forcedVariant);
      }
    }

    const star = this.shootingStar;
    if (!star) return;

    star.life -= dt;
    star.rotation += dt * 4.5;
    star.x += star.vx * dt;
    star.y += star.vy * dt;

    star.trail.unshift({ x: star.x, y: star.y });
    if (star.trail.length > 18) {
      star.trail.pop();
    }

    if (Math.random() < 0.55) {
      const palette: Record<ShootingStarVariant, [string, string]> = {
        red: ['#f87171', '#fecaca'],
        blue: ['#38bdf8', '#bae6fd'],
        green: ['#4ade80', '#bbf7d0'],
        yellow: ['#fde047', '#fef08a'],
      };
      const [c1, c2] = palette[star.variant];
      this.particles.push({
        x: star.x + (Math.random() - 0.5) * 10,
        y: star.y + (Math.random() - 0.5) * 10,
        vx: -star.vx * 0.12 + (Math.random() - 0.5) * 24,
        vy: -star.vy * 0.12 + (Math.random() - 0.5) * 24,
        size: 1.8 + Math.random() * 2.2,
        color: Math.random() < 0.5 ? c1 : c2,
        alpha: 0.95,
        life: 0.32,
        maxLife: 0.32,
      });
    }

    if (
      star.life <= 0 ||
      star.x < -90 ||
      star.x > this.width + 90 ||
      star.y > this.groundY + 10
    ) {
      this.shootingStar = null;
    }
  }

  private collectShootingStar(): void {
    const star = this.shootingStar;
    if (!star) return;
    this.shootingStar = null;

    const fxByVariant: Record<
      ShootingStarVariant,
      { primary: string; secondary: string; ring: string; label: string; text: string }
    > = {
      red: {
        primary: '#ef4444',
        secondary: '#fecaca',
        ring: '#f87171',
        label: 'Estrela Vermelha!',
        text: '#fca5a5',
      },
      blue: {
        primary: '#38bdf8',
        secondary: '#bae6fd',
        ring: '#60a5fa',
        label: 'Estrela Azul!',
        text: '#7dd3fc',
      },
      green: {
        primary: '#22c55e',
        secondary: '#bbf7d0',
        ring: '#4ade80',
        label: 'Estrela Verde!',
        text: '#86efac',
      },
      yellow: {
        primary: '#facc15',
        secondary: '#fef08a',
        ring: '#fde047',
        label: 'Estrela Cadente!',
        text: '#fde047',
      },
    };
    const fx = fxByVariant[star.variant];

    this.spawnBurst(star.x, star.y, fx.primary, 24);
    this.spawnBurst(star.x, star.y, fx.secondary, 14);
    this.spawnExplosionRing(star.x, star.y, 110, fx.ring);
    this.spawnFloatingText(star.x, star.y - 16, fx.label, fx.text, 17, true);
    soundEngine.playShootingStarHit();
    this.emitAchievements(recordAchievementShootingStar());
    if (this.onShootingStarReward) {
      this.onShootingStarReward(star.variant);
    }
  }

  private updateEnemies(dt: number): void {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hitFlash > 0) e.hitFlash -= dt;
      const isParalyzed = (e.paralyzeTimer ?? 0) > 0;
      if (isParalyzed) {
        e.paralyzeTimer = Math.max(0, (e.paralyzeTimer ?? 0) - dt);
      } else {
        e.wobblePhase += dt * 3;
        if (e.type === 'mesossiderito' && !e.isSplitChild) {
          e.rotation = Math.sin(e.wobblePhase * 0.85) * 0.14;
        } else {
          e.rotation += e.spinSpeed * dt;
        }
      }

      if (e.type === 'enstatito') {
        if ((e.cloakRevealTimer ?? 0) > 0) {
          e.cloakRevealTimer = Math.max(0, (e.cloakRevealTimer ?? 0) - dt);
        }
        if (e.y >= 10 && (e.cloakTimer ?? 0) > 0) {
          e.cloakTimer = Math.max(0, (e.cloakTimer ?? 0) - dt);
        }
        const revealActive = (e.cloakRevealTimer ?? 0) > 0;
        const entryVisible = (e.cloakTimer ?? 0) > 0;
        const targetAlpha = revealActive
          ? 0.94
          : entryVisible
            ? Math.min(1, (e.cloakTimer ?? 0) / 0.18)
            : 0;
        const curAlpha = e.cloakAlpha ?? 1;
        const lerpRate = targetAlpha > curAlpha ? 28 : 11;
        e.cloakAlpha = curAlpha + (targetAlpha - curAlpha) * Math.min(1, dt * lerpRate);
      }

      if ((e.spawnInvulnTimer ?? 0) > 0) {
        e.spawnInvulnTimer = Math.max(0, (e.spawnInvulnTimer ?? 0) - dt);
      }

      if ((e.markedTimer ?? 0) > 0) {
        e.markedTimer = Math.max(0, (e.markedTimer ?? 0) - dt);
      }

      // Burn DoT effect ("Efeito de incineração") - Eucrito is immune
      if (e.burnTimer > 0 && e.type !== 'eucrito') {
        e.burnTimer -= dt;
        e.burnTickAccum += dt;
        if (e.burnTickAccum >= 0.5) {
          e.burnTickAccum -= 0.5;
          const markMult = (e.markedTimer ?? 0) > 0 ? 1.25 : 1;
          const tickDmg = e.burnDps * 0.5 * markMult;
          e.hp -= tickDmg;
          this.spawnFloatingText(
            e.x + (Math.random() - 0.5) * 14,
            e.y - e.radius,
            this.formatDmg(tickDmg),
            '#fb923c',
            13
          );
          if (e.hp <= 0) {
            this.destroyEnemy(i, true, false, true);
            continue;
          }
        }
      }

      // Movement AI & shooting freeze while paralyzed by Arco Paralisante
      if (!isParalyzed) {
        const dxToPlayer = this.player.x - e.x;
        if (e.type === 'pallasito' || e.type === 'cometa' || e.type === 'eucrito') {
          // Keeps lateral distance while descending steadily and firing projectiles
          const desiredOffset = e.x < this.player.x ? -160 : 160;
          const targetX = Math.max(
            40,
            Math.min(this.width - 40, this.player.x + desiredOffset)
          );
          const steer = Math.sign(targetX - e.x) * 65 + Math.sin(e.wobblePhase) * 35;
          e.vx += (steer - e.vx) * Math.min(1, dt * 2.5);

          e.shootTimer -= dt;
          if (e.shootTimer <= 0 && e.y > 40 && e.y < this.groundY - 110) {
            const isComet = e.type === 'cometa';
            const isEucrito = e.type === 'eucrito';
            e.shootTimer = isComet ? 2.4 : isEucrito ? 2.3 : 2.25;
            const angle = Math.atan2(
              this.player.y - 24 - e.y,
              this.player.x - e.x
            );
            const spd = isComet ? 270 : isEucrito ? 295 : 285;
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: isEucrito
                ? 'magma_ball'
                : isComet
                  ? 'comet_ice'
                  : 'olivine_crystal',
              fromPlayer: false,
              x: e.x,
              y: e.y + e.radius * 0.6,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd,
              radius: isComet ? 12 : isEucrito ? 10 : 7,
              damage: isEucrito ? 10 : 5,
              pierceLeft: 0,
              life: 4.0,
              maxLife: 4.0,
              angle,
              trail: [],
            });
          }
        } else if (e.type === 'acondrito') {
          // Actively tries to hit Antonio
          const steer = Math.max(-135, Math.min(135, dxToPlayer * 0.95));
          e.vx += (steer - e.vx) * Math.min(1, dt * 3.0);
        } else {
          // Condrito, Carbonáceo, Siderito, Mesossiderito, Enstatito: gently steer toward Antonio while falling
          const maxSteer =
            e.type === 'carbonaceo'
              ? 58
              : e.type === 'siderito'
                ? 36
                : e.type === 'mesossiderito'
                  ? e.isSplitChild
                    ? 82
                    : 52
                  : e.type === 'enstatito'
                    ? 58
                    : e.type === 'diogenito'
                      ? 22
                      : e.type === 'bolido'
                        ? 40
                        : 54;
          const steer = Math.max(-maxSteer, Math.min(maxSteer, dxToPlayer * 0.35));
          e.vx += (steer - e.vx) * Math.min(1, dt * 2.0);
        }

        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.x = Math.max(e.radius + 8, Math.min(this.width - e.radius - 8, e.x));
      }

      // Bólido spontaneously explodes mid-flight between 25% and 75% screen height
      if (
        e.type === 'bolido' &&
        !isParalyzed &&
        e.explodeY !== undefined &&
        e.y >= e.explodeY
      ) {
        this.triggerBolidoExplosion(e);
        this.enemies.splice(i, 1);
        continue;
      }

      // Check direct collision with Antonio
      const playerScale = this.player.scale;
      const distPlayer = Math.hypot(
        e.x - this.player.x,
        e.y - (this.player.y - 26 * playerScale)
      );
      if (distPlayer < e.radius + 16 * playerScale) {
        if (e.type === 'acondrito') {
          this.triggerAcondritoExplosion(e, true);
          this.enemies.splice(i, 1);
          continue;
        } else {
          const wasInvuln = this.player.invulnTimer > 0;
          this.damagePlayer(e.contactDamage, true);
          if (e.type === 'cometa' && !wasInvuln) {
            this.applyPlayerSlow(3.0);
          } else if (e.type === 'eucrito' && !wasInvuln) {
            this.applyPlayerBurn(5.0);
          }
          this.spawnBurst(
            e.x,
            e.y,
            e.type === 'cometa'
              ? '#67e8f9'
              : e.type === 'eucrito'
                ? '#fb923c'
                : '#ef4444',
            12
          );
          this.enemies.splice(i, 1);
          continue;
        }
      }

      // Check impact with base/ground
      if (e.y + e.radius >= this.groundY) {
        this.baseFlashTimer = 0.25;
        this.triggerShake(0.2, 6);
        this.damagePlayer(e.baseDamage, false);
        if (e.type === 'acondrito') {
          this.spawnExplosionRing(e.x, this.groundY, 96, '#f97316');
          soundEngine.playExplosion(true);
        } else {
          this.spawnBurst(e.x, this.groundY, '#f87171', 14);
          soundEngine.playExplosion(false);
        }
        this.enemies.splice(i, 1);
      }
    }
  }

  private triggerAcondritoExplosion(enemy: Enemy, forceHitPlayer = false): void {
    const explosionRadius = 98;
    this.spawnExplosionRing(enemy.x, enemy.y, explosionRadius, '#f97316');
    this.spawnBurst(enemy.x, enemy.y, '#fb923c', 22);
    this.triggerShake(0.22, 7);
    soundEngine.playExplosion(true);

    const distToPlayer = Math.hypot(
      enemy.x - this.player.x,
      enemy.y - (this.player.y - 26 * this.player.scale)
    );
    if (forceHitPlayer || distToPlayer <= explosionRadius) {
      this.damagePlayer(enemy.explosionDamage ?? 30, true);
    }
  }

  private triggerBolidoExplosion(enemy: Enemy): void {
    this.spawnExplosionRing(enemy.x, enemy.y, 115, '#fef08a');
    this.spawnBurst(enemy.x, enemy.y, '#ffffff', 16);
    this.spawnBurst(enemy.x, enemy.y, '#facc15', 14);
    this.triggerShake(0.2, 5.5);
    soundEngine.playBolidoBurst();

    const shotCount = 10;
    const baseAngle = Math.random() * Math.PI * 2;
    const spd = 335;
    for (let k = 0; k < shotCount; k++) {
      const ang = baseAngle + (k * Math.PI * 2) / shotCount;
      this.projectiles.push({
        id: this.nextEntityId++,
        kind: 'bolido_light',
        fromPlayer: false,
        x: enemy.x,
        y: enemy.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: 7.5,
        damage: 20,
        pierceLeft: 0,
        life: 3.6,
        maxLife: 3.6,
        angle: ang,
        trail: [],
      });
    }
  }

  private destroyEnemy(
    index: number,
    killedByPlayer: boolean,
    killedByCrit = false,
    killedByBurn = false
  ): void {
    const e = this.enemies[index];
    this.enemies.splice(index, 1);

    if (e.type === 'acondrito') {
      this.triggerAcondritoExplosion(e, false);
      this.spawnMeteorRockShards(e, '#fb923c', '#7c2d12', 7);
    } else {
      this.spawnMeteorDestructionEffects(e, killedByCrit);
      soundEngine.playMeteorDestroy(e.radius >= 27, killedByCrit);
      this.triggerShake(0.09, e.radius >= 27 ? 2.6 : 1.4);
    }

    if (killedByPlayer) {
      this.kills += 1;
      this.score += e.scoreValue;

      if (this.hasFicha('colheita_critica')) {
        if (killedByCrit) {
          this.critKillStreak += 1;
          if (this.critKillStreak >= 3) {
            this.critKillStreak = 0;
            if (!this.shootingStar) {
              this.spawnShootingStar();
            } else {
              this.queuedCritShootingStar = true;
            }
            this.spawnFloatingText(
              e.x,
              e.y - e.radius - 20,
              'Estrela Cadente!',
              '#fde047',
              14,
              true
            );
          }
        } else {
          this.critKillStreak = 0;
        }
      }

      // Gatilho Relâmpago Ficha: doubles fire rate for 0.5 seconds on kill
      if (this.hasFicha('gatilho_relampago')) {
        this.player.fichaFireRateTimer = 0.5;
        const boostedInterval = 0.31 / (this.stats.fireRateMultiplier * 2);
        this.player.fireCooldown = Math.min(this.player.fireCooldown, boostedInterval);
      }

      const eventXpMult = this.activeWaveEventType === 'solar_storm' ? 2 : 1;
      const baseXpDrop =
        killedByCrit && this.stats.critKillXpBonus > 0
          ? Math.round(e.xpValue * (1 + this.stats.critKillXpBonus))
          : e.xpValue;
      const xpDrop = baseXpDrop * eventXpMult;
      this.spawnXpOrb(e.x, e.y, xpDrop);

      if (killedByCrit && this.stats.critKillXpBonus > 0) {
        this.spawnFloatingText(
          e.x,
          e.y - e.radius - 10,
          `+${Math.round(this.stats.critKillXpBonus * 100)}% XP`,
          '#38bdf8',
          12
        );
      }

      // Mesossiderito splits into 1 sad basalt meteor and 1 happy iron meteor
      if (e.type === 'mesossiderito' && !e.isSplitChild) {
        const childHp = Math.max(1, Math.round(e.maxHp * 0.5));
        const childBaseDmg = Math.max(1, Math.round(e.baseDamage * 0.5));
        const childContactDmg = Math.max(1, Math.round(e.contactDamage * 0.5));
        const childVy = Math.max(125, e.vy * 1.48);

        const splits: Array<{ dir: -1 | 1; variant: 'basalt' | 'iron' }> = [
          { dir: -1, variant: 'basalt' },
          { dir: 1, variant: 'iron' },
        ];

        for (const { dir, variant } of splits) {
          this.enemies.push({
            id: this.nextEntityId++,
            type: 'mesossiderito',
            x: Math.max(26, Math.min(this.width - 26, e.x + dir * 16)),
            y: e.y,
            vx: dir * 125,
            vy: childVy,
            radius: 18,
            hp: childHp,
            maxHp: childHp,
            baseDamage: childBaseDmg,
            contactDamage: childContactDmg,
            explosionDamage: 0,
            xpValue: 14,
            scoreValue: 130,
            rotation: 0,
            spinSpeed: dir * 1.05,
            hitFlash: 0.06,
            burnTimer: 0,
            burnTickAccum: 0,
            burnDps: 0,
            shootTimer: 1.5,
            wobblePhase: Math.random() * Math.PI * 2,
            expressionSeed: e.expressionSeed,
            hitIds: new Set<number>(e.hitIds),
            isSplitChild: true,
            splitVariant: variant,
            spawnInvulnTimer: 0.5,
          });
        }
        this.spawnFloatingText(e.x, e.y - e.radius - 6, 'Dividiu!', '#cbd5e1', 13);
      }

      // Ressonância Crítica Ficha (fusao_letal): crit kill marks a random enemy for 4s (+25% damage taken)
      if (killedByCrit && this.hasFicha('fusao_letal')) {
        const unmarked = this.enemies.filter((cand) => (cand.markedTimer ?? 0) <= 0);
        const pool = unmarked.length > 0 ? unmarked : this.enemies;
        if (pool.length > 0) {
          const picked = pool[Math.floor(Math.random() * pool.length)];
          picked.markedTimer = Math.max(picked.markedTimer ?? 0, 4.0);
          this.spawnExplosionRing(picked.x, picked.y, picked.radius + 16, '#fb923c');
          this.spawnFloatingText(
            picked.x,
            picked.y - picked.radius - 10,
            'Marcado!',
            '#fb923c',
            13
          );
        } else if (
          this.boss &&
          !this.boss.dying &&
          this.boss.introState === 'active'
        ) {
          this.boss.markedTimer = Math.max(this.boss.markedTimer ?? 0, 4.0);
          this.spawnExplosionRing(
            this.boss.x,
            this.boss.y,
            this.boss.radius + 18,
            '#fb923c'
          );
          this.spawnFloatingText(
            this.boss.x,
            this.boss.y - this.boss.radius - 14,
            'Marcado!',
            '#fb923c',
            14
          );
        }
      }

      // Shrapnel ("+4 balas por estilhaço")
      if (this.stats.shrapnelCount > 0) {
        const count = this.stats.shrapnelCount;
        const speed = 520 * this.stats.projectileSpeedMultiplier;
        const projSize = this.stats.projectileSizeMultiplier;
        const dmg = Math.max(1, this.stats.damage * 0.65);
        for (let s = 0; s < count; s++) {
          const angle = -Math.PI + ((s + 0.5) / count) * Math.PI * 2;
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'shrapnel',
            fromPlayer: true,
            x: e.x,
            y: e.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 4.5 * projSize,
            damage: dmg,
            pierceLeft: 0,
            life: 999,
            maxLife: 999,
            angle,
            sizeScale: projSize,
            trail: [],
          });
        }
      }

      // Chama Solar Ficha: enemies killed by burn damage explode in fire (25% base dmg + burn to nearby)
      if (killedByBurn && this.hasFicha('chama_solar')) {
        this.triggerSolarBurnExplosion(e);
      }
    }
  }

  private triggerSolarBurnExplosion(source: Enemy): void {
    const radius = 140;
    const fireDmg = Math.max(0.5, this.stats.damage * 0.25);
    const burnDps =
      this.stats.damage * 0.5 * Math.max(1, this.stats.burnStacks);

    this.spawnExplosionRing(source.x, source.y, radius, '#fb923c');
    this.spawnBurst(source.x, source.y, '#f97316', 20);
    this.spawnBurst(source.x, source.y, '#fde047', 10);
    soundEngine.playExplosion(false);

    const killIds: number[] = [];
    for (const other of this.enemies) {
      if ((other.spawnInvulnTimer ?? 0) > 0) continue;
      const dist = Math.hypot(other.x - source.x, other.y - source.y);
      if (dist <= radius + other.radius) {
        const markMult = (other.markedTimer ?? 0) > 0 ? 1.25 : 1;
        const dmg = fireDmg * markMult;
        other.hp -= dmg;
        other.hitFlash = 0.08;
        if (other.type !== 'eucrito') {
          other.burnTimer = 4.0;
          other.burnDps = Math.max(other.burnDps, burnDps);
        }
        this.spawnBurst(other.x, other.y, '#fb923c', 5);
        this.spawnFloatingText(
          other.x,
          other.y - other.radius - 4,
          this.formatDmg(dmg),
          '#fb923c',
          13
        );
        if (other.hp <= 0) {
          killIds.push(other.id);
        }
      }
    }

    for (const kId of killIds) {
      const idx = this.enemies.findIndex((cand) => cand.id === kId);
      if (idx !== -1) {
        this.destroyEnemy(idx, true, false, false);
      }
    }

    if (
      this.boss &&
      !this.boss.dying &&
      this.boss.introState === 'active'
    ) {
      const bDist = Math.hypot(this.boss.x - source.x, this.boss.y - source.y);
      if (bDist <= radius + this.boss.radius) {
        const markMult = (this.boss.markedTimer ?? 0) > 0 ? 1.25 : 1;
        const dmg = fireDmg * markMult;
        this.boss.hp -= dmg;
        this.boss.hitFlash = 0.08;
        this.boss.burnTimer = 4.0;
        this.boss.burnDps = Math.max(this.boss.burnDps, burnDps);
        this.spawnBurst(this.boss.x, this.boss.y, '#fb923c', 7);
        this.spawnFloatingText(
          this.boss.x + (Math.random() - 0.5) * 24,
          this.boss.y - this.boss.radius - 6,
          this.formatDmg(dmg),
          '#fb923c',
          14
        );
      }
    }
  }

  private updateBossIntroFreeze(dt: number): void {
    const b = this.boss;
    if (!b) return;

    if (b.introState === 'roaring') {
      b.introTimer += dt;
      if (b.introTimer >= 2.0) {
        b.introState = 'returning';
        b.introTimer = 0;
      }
    } else if (b.introState === 'returning') {
      b.introTimer += dt;
      if (b.introTimer >= 0.35) {
        b.introState = 'active';
        b.introTimer = 0;
        b.phaseTimer = 0;
      }
    }
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b) return;

    if (b.introState === 'descending') {
      b.introTimer += dt;
      b.sauropodPhase += dt * 0.9;
      const descendDuration = 0.9;
      const t = Math.min(1, b.introTimer / descendDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      b.y = -115 + (b.anchorY - -115) * eased;

      if (b.type === 'allende' && b.allendePieces) {
        for (const p of b.allendePieces) {
          p.state = 'united';
          p.x = b.x + p.ox;
          p.y = b.y + p.oy;
          p.rotation = Math.sin(b.sauropodPhase * 1.4 + p.seed) * 0.08;
        }
      }

      if (t >= 1) {
        b.y = b.anchorY;
        if (b.type === 'allende' && b.allendePieces) {
          for (const p of b.allendePieces) {
            p.state = 'united';
            p.x = b.x + p.ox;
            p.y = b.y + p.oy;
          }
        }
        b.introState = 'roaring';
        b.introTimer = 0;
        this.triggerShake(0.45, 7);
        if (b.type === 'hoba') {
          soundEngine.playHobaRoar();
        } else if (b.type === 'tunguska') {
          soundEngine.playTunguskaRoar();
        } else if (b.type === 'chelyabinsk') {
          soundEngine.playChelyabinskRoar();
        } else if (b.type === 'ensisheim') {
          soundEngine.playEnsisheimRoar();
        } else if (b.type === 'willamette') {
          soundEngine.playWillametteRoar();
        } else if (b.type === 'barringer') {
          soundEngine.playBarringerRoar();
        } else if (b.type === 'allende') {
          soundEngine.playAllendeRoar();
        } else {
          soundEngine.playChicxulubRoar();
        }
      }
      return;
    }

    if (b.introState !== 'active') {
      if (b.type === 'allende' && b.allendePieces) {
        for (const p of b.allendePieces) {
          p.state = 'united';
          p.x = b.x + p.ox;
          p.y = b.y + p.oy;
        }
      }
      return;
    }

    if (b.hitFlash > 0) b.hitFlash -= dt;
    b.phaseTimer += dt;
    b.sauropodPhase += dt * 0.9;

    if (b.dying) {
      b.deathTimer += dt;
      const progress = Math.min(1, b.deathTimer / b.deathDuration);
      this.triggerShake(0.1, 2.5 + progress * 6.5);

      b.deathSparkAccum += dt;
      while (b.deathSparkAccum >= 0.05) {
        b.deathSparkAccum -= 0.05;
        const ang = Math.random() * Math.PI * 2;
        const startDist = b.radius * (0.25 + Math.random() * 0.55);
        const spd = 140 + progress * 260 + Math.random() * 120;
        const life = 0.25 + Math.random() * 0.25;
        const sparkColor =
          Math.random() < 0.45
            ? '#ffffff'
            : Math.random() < 0.5
              ? '#fef08a'
              : b.type === 'tunguska'
                ? '#e9d5ff'
                : b.type === 'ensisheim'
                  ? '#cbd5e1'
                  : b.type === 'willamette'
                    ? '#fb923c'
                    : b.type === 'barringer'
                      ? '#fde047'
                      : b.type === 'allende'
                        ? '#818cf8'
                        : b.type === 'chelyabinsk'
                          ? '#fef9c3'
                          : '#fbbf24';
        this.particles.push({
          x: b.x + Math.cos(ang) * startDist,
          y: b.y + Math.sin(ang) * startDist,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 2.4 + Math.random() * 3.4 + progress * 1.8,
          color: sparkColor,
          alpha: 1,
          life,
          maxLife: life,
          gravity: 40,
        });

        if (Math.random() < 0.32) {
          soundEngine.playBossDeathSpark();
        }
      }

      if (b.deathTimer >= b.deathDuration) {
        this.defeatBoss();
      }
      return;
    }

    if ((b.markedTimer ?? 0) > 0) {
      b.markedTimer = Math.max(0, (b.markedTimer ?? 0) - dt);
    }

    // Burn DoT on boss
    if (b.burnTimer > 0) {
      b.burnTimer -= dt;
      b.burnTickAccum += dt;
      if (b.burnTickAccum >= 0.5) {
        b.burnTickAccum -= 0.5;
        const markMult = (b.markedTimer ?? 0) > 0 ? 1.25 : 1;
        const tickDmg = b.burnDps * 0.5 * markMult;
        b.hp -= tickDmg;
        this.spawnFloatingText(
          b.x + (Math.random() - 0.5) * 32,
          b.y - b.radius,
          this.formatDmg(tickDmg),
          '#fb923c',
          14
        );
        if (b.hp <= 0) {
          this.startBossDeath();
          return;
        }
      }
    }

    if (b.type === 'hoba') {
      // Hoba, A Muralha Plana: floats above Antonio, telegraphs, slams down releasing bilateral shockwaves, rises again
      if (b.hobaState === 'hover') {
        const hoverY = 136 + Math.sin(b.phaseTimer * 2.8) * 7;
        b.y += (hoverY - b.y) * Math.min(1, dt * 5);

        const targetX = Math.max(76, Math.min(this.width - 76, this.player.x));
        const dx = targetX - b.x;
        const maxSpeed = 265;
        const step = Math.sign(dx) * Math.min(Math.abs(dx), maxSpeed * dt);
        b.x += step;

        b.hobaTimer -= dt;
        if (b.hobaTimer <= 0) {
          b.hobaState = 'telegraph';
          b.hobaTimer = 0.5;
          b.hobaVy = 0;
        }
      } else if (b.hobaState === 'telegraph') {
        // Brief upward wind-up hover warning before plummeting
        b.y -= 34 * dt;
        b.hobaTimer -= dt;
        if (b.hobaTimer <= 0) {
          b.hobaState = 'slamming';
          b.hobaVy = 260;
          b.hobaTimer = 0;
        }
      } else if (b.hobaState === 'slamming') {
        b.hobaVy += 1950 * dt;
        b.y += b.hobaVy * dt;

        // Direct crush collision against Antonio while falling
        const ps = this.player.scale;
        if (
          Math.abs(b.x - this.player.x) < 56 + 6 * ps &&
          Math.abs(b.y - (this.player.y - 26 * ps)) < 30 + 10 * ps
        ) {
          this.damagePlayer(25, true);
        }

        if (b.y + 30 >= this.groundY) {
          b.y = this.groundY - 30;
          b.hobaVy = 0;
          b.hobaState = 'grounded';
          b.hobaTimer = 0.62;
          this.triggerShake(0.34, 9.5);
          soundEngine.playHobaSlam();
          this.spawnBurst(b.x - 42, this.groundY - 4, '#94a3b8', 10);
          this.spawnBurst(b.x + 42, this.groundY - 4, '#94a3b8', 10);
          this.spawnExplosionRing(b.x, this.groundY - 4, 120, '#38bdf8');

          // Shockwaves released to BOTH left and right along ground height
          for (const dir of [-1, 1] as const) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'hoba_shockwave',
              fromPlayer: false,
              x: b.x + dir * 52,
              y: this.groundY - 18,
              vx: dir * 345,
              vy: 0,
              radius: 17,
              damage: 15,
              pierceLeft: 0,
              life: 5.0,
              maxLife: 5.0,
              angle: 0,
              facing: dir,
              trail: [],
            });
          }
        }
      } else if (b.hobaState === 'grounded') {
        b.y = this.groundY - 30;
        b.hobaTimer -= dt;
        if (b.hobaTimer <= 0) {
          b.hobaState = 'rising';
          b.hobaTimer = 0.9;
        }
      } else if (b.hobaState === 'rising') {
        b.y += (136 - b.y) * Math.min(1, dt * 4.5);
        b.hobaTimer -= dt;
        if (Math.abs(b.y - 136) < 6 || b.hobaTimer <= 0) {
          b.hobaState = 'hover';
          b.hobaTimer = 1.9 + Math.random() * 0.6;
        }
      }
    } else if (b.type === 'tunguska') {
      // Figure-8 movement around (anchorX, anchorY) + periodic teleport with fade-out/fade-in
      if (b.teleportState === 'active') {
        const ampX = Math.min(200, this.width * 0.24);
        const ampY = 48;
        const targetX = b.anchorX + Math.sin(b.phaseTimer * 1.15) * ampX;
        const targetY = b.anchorY + Math.sin(b.phaseTimer * 2.3) * ampY;
        b.x += (targetX - b.x) * Math.min(1, dt * 6);
        b.y += (targetY - b.y) * Math.min(1, dt * 6);

        b.teleportTimer -= dt;
        if (b.teleportTimer <= 0) {
          b.teleportState = 'fading_out';
        }
      } else if (b.teleportState === 'fading_out') {
        b.alpha -= dt * 2.4;
        if (b.alpha <= 0) {
          b.alpha = 0;
          const padX = Math.min(220, this.width * 0.28);
          b.anchorX = padX + Math.random() * Math.max(60, this.width - padX * 2);
          b.anchorY = 115 + Math.random() * 85;
          b.x = b.anchorX;
          b.y = b.anchorY;
          b.teleportState = 'fading_in';
          this.spawnBurst(b.x, b.y, '#c084fc', 16);
        }
      } else if (b.teleportState === 'fading_in') {
        b.alpha += dt * 2.4;
        if (b.alpha >= 1) {
          b.alpha = 1;
          b.teleportState = 'active';
          b.teleportTimer = 5.5 + Math.random() * 2;
        }
      }

      // Attacks while visible
      if (b.alpha > 0.55) {
        b.attackTimer -= dt;
        if (b.attackTimer <= 0) {
          b.attackTimer = 1.45;
          // Fires purple spectral orbs toward Antonio
          const baseAngle = Math.atan2(
            this.player.y - 24 - b.y,
            this.player.x - b.x
          );
          for (const spread of [-0.16, 0, 0.16]) {
            const ang = baseAngle + spread;
            const spd = 290;
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'tunguska_orb',
              fromPlayer: false,
              x: b.x,
              y: b.y + 20,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              radius: 9,
              damage: 12,
              pierceLeft: 0,
              life: 4.5,
              maxLife: 4.5,
              angle: ang,
              trail: [],
            });
          }
        }

        b.specialTimer -= dt;
        if (b.specialTimer <= 0) {
          b.specialTimer = 4.2;
          // Horizontal purple rock/spectral sweeps from left->right and right->left at player height
          const fromLeft = Math.random() < 0.5;
          const startX = fromLeft ? -24 : this.width + 24;
          const vx = fromLeft ? 330 : -330;
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'tunguska_wave',
            fromPlayer: false,
            x: startX,
            y: this.groundY - 22,
            vx,
            vy: 0,
            radius: 17,
            damage: 15,
            pierceLeft: 0,
            life: 6.0,
            maxLife: 6.0,
            angle: 0,
            trail: [],
          });
        }
      }
    } else if (b.type === 'chicxulub') {
      // Chicxulub: moves left to right and back across upper sky
      b.y += (140 - b.y) * Math.min(1, dt * 3);
      b.x += b.patrolDir * 145 * dt;
      if (b.x > this.width - 95) {
        b.x = this.width - 95;
        b.patrolDir = -1;
      } else if (b.x < 95) {
        b.x = 95;
        b.patrolDir = 1;
      }

      // Attack 1: Ghost T-Rex skulls toward player
      b.attackTimer -= dt;
      if (b.attackTimer <= 0) {
        b.attackTimer = 1.65;
        const ang = Math.atan2(this.player.y - 24 - b.y, this.player.x - b.x);
        const spd = 275;
        this.projectiles.push({
          id: this.nextEntityId++,
          kind: 'chicxulub_trex',
          fromPlayer: false,
          x: b.x,
          y: b.y + 28,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          radius: 13,
          damage: 14,
          pierceLeft: 0,
          life: 4.5,
          maxLife: 4.5,
          angle: ang,
          trail: [],
        });
      }

      // Attack 2 / 3: Low-flying Pterosaurs (duck/pass underneath) OR Charging Ghost Triceratops along ground
      b.specialTimer -= dt;
      if (b.specialTimer <= 0) {
        b.specialTimer = 3.1;
        const fromLeft = Math.random() < 0.5;
        const startX = fromLeft ? -28 : this.width + 28;
        const dir = fromLeft ? 1 : -1;

        if (Math.random() < 0.5) {
          // Flying Ghost Pterosaur at mid-air height so Antonio passes safely underneath
          const baseAirY = this.groundY - 76;
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'chicxulub_pterosaur',
            fromPlayer: false,
            x: startX,
            y: baseAirY,
            vx: dir * 295,
            vy: 0,
            radius: 13,
            damage: 15,
            pierceLeft: 0,
            life: 6.0,
            maxLife: 6.0,
            angle: 0,
            groundY: baseAirY,
            facing: dir as 1 | -1,
            trail: [],
          });
        } else {
          // Ghost Triceratops (charges straight without jumping)
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'chicxulub_triceratops',
            fromPlayer: false,
            x: startX,
            y: this.groundY - 18,
            vx: dir * 325,
            vy: 0,
            radius: 18,
            damage: 18,
            pierceLeft: 0,
            life: 6.0,
            maxLife: 6.0,
            angle: 0,
            facing: dir as 1 | -1,
            trail: [],
          });
        }
      }
    } else if (b.type === 'chelyabinsk') {
      // Chelyabinsk, A Flashbang Natural: spins in the sky firing delayed-homing light rays + blinding Flashbang detonation
      const state = b.chelyabinskState ?? 'spinning';
      if (state === 'spinning') {
        b.spinAngle = (b.spinAngle ?? 0) + dt * 3.4;
        b.x += b.patrolDir * 115 * dt;
        if (b.x > this.width - 105) {
          b.x = this.width - 105;
          b.patrolDir = -1;
        } else if (b.x < 105) {
          b.x = 105;
          b.patrolDir = 1;
        }
        const targetY = 146 + Math.sin(b.phaseTimer * 1.9) * 18;
        b.y += (targetY - b.y) * Math.min(1, dt * 4);

        // Radial light rays that shoot outward and bend toward Antonio shortly after
        b.attackTimer -= dt;
        if (b.attackTimer <= 0) {
          b.attackTimer = 1.4;
          const rayCount = 4;
          const spd = 275;
          for (let i = 0; i < rayCount; i++) {
            const ang = (b.spinAngle ?? 0) + (i * Math.PI * 2) / rayCount;
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'chelyabinsk_ray',
              fromPlayer: false,
              x: b.x + Math.cos(ang) * (b.radius * 0.72),
              y: b.y + Math.sin(ang) * (b.radius * 0.72),
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              radius: 9,
              damage: 12,
              pierceLeft: 0,
              life: 4.4,
              maxLife: 4.4,
              angle: ang,
              age: 0,
              steerDelay: 0.36,
              steerEnd: 1.4,
              turnRate: 3.15,
              trail: [],
            });
          }
        }

        b.chelyabinskTimer = (b.chelyabinskTimer ?? 6.2) - dt;
        if (b.chelyabinskTimer <= 0) {
          b.chelyabinskState = 'charging_flash';
          b.chelyabinskTimer = 1.05;
        }
      } else {
        // Charging Flashbang explosion
        b.spinAngle = (b.spinAngle ?? 0) + dt * 9.5;
        b.chelyabinskTimer = (b.chelyabinskTimer ?? 1.05) - dt;
        if (b.chelyabinskTimer <= 0) {
          soundEngine.playChelyabinskFlashbang();
          this.triggerShake(0.35, 8);
          this.screenFlashTimer = this.screenFlashDuration;
          this.spawnBurst(b.x, b.y, '#ffffff', 30);
          this.spawnBurst(b.x, b.y, '#fef08a', 18);
          this.spawnExplosionRing(b.x, b.y, 175, '#ffffff');

          // Emit 6 wide radiant flare rays with fair gaps
          const flareCount = 6;
          for (let i = 0; i < flareCount; i++) {
            const ang = (i * Math.PI * 2) / flareCount + 0.25;
            const spd = 215;
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'chelyabinsk_ray',
              fromPlayer: false,
              x: b.x + Math.cos(ang) * (b.radius * 0.8),
              y: b.y + Math.sin(ang) * (b.radius * 0.8),
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              radius: 9,
              damage: 13,
              pierceLeft: 0,
              life: 4.0,
              maxLife: 4.0,
              angle: ang,
              trail: [],
            });
          }

          b.chelyabinskState = 'spinning';
          b.chelyabinskTimer = 6.6 + Math.random() * 1.4;
          b.attackTimer = 1.8;
        }
      }
    } else if (b.type === 'ensisheim') {
      // Ensisheim, O Prisioneiro: chain whips + anchoring chains into the ground to yank itself down and slam
      const state = b.ensisheimState ?? 'patrol';
      if (state === 'patrol') {
        const targetY = 146 + Math.sin(b.phaseTimer * 2.1) * 8;
        b.y += (targetY - b.y) * Math.min(1, dt * 4.5);

        const targetX = Math.max(90, Math.min(this.width - 90, this.player.x));
        const dx = targetX - b.x;
        const step = Math.sign(dx) * Math.min(Math.abs(dx), 170 * dt);
        b.x += step;

        b.ensisheimTimer = (b.ensisheimTimer ?? 1.5) - dt;
        if (b.ensisheimTimer <= 0) {
          const nextAtk = b.ensisheimNextAttack ?? 'whip';
          if (nextAtk === 'whip') {
            b.ensisheimState = 'whip_windup';
            b.ensisheimTimer = 0.42;
            const px = this.player.x;
            const py = this.groundY - 10;
            const clampX = (val: number) => Math.max(24, Math.min(this.width - 24, val));
            const sideOffset = px >= b.x ? -135 : 135;
            b.ensisheimWhipTargets = [
              { x: clampX(px), y: py },
              { x: clampX(px + sideOffset), y: py },
            ];
            b.ensisheimWhipHit = false;
          } else {
            b.ensisheimState = 'anchor_windup';
            b.ensisheimTimer = 0.55;
            const clampAnchor = (val: number) => Math.max(40, Math.min(this.width - 40, val));
            b.ensisheimAnchorPoints = [
              { x: clampAnchor(b.x - 50), y: this.groundY },
              { x: clampAnchor(b.x + 50), y: this.groundY },
            ];
          }
        }
      } else if (state === 'whip_windup') {
        b.ensisheimTimer = (b.ensisheimTimer ?? 0.42) - dt;
        if (b.ensisheimTimer <= 0) {
          b.ensisheimState = 'whipping';
          b.ensisheimTimer = 0.42;
          b.ensisheimWhipHit = false;
          soundEngine.playEnsisheimWhip();
          this.triggerShake(0.18, 5);
          for (const tip of b.ensisheimWhipTargets ?? []) {
            this.spawnBurst(tip.x, tip.y, '#facc15', 8);
          }
        }
      } else if (state === 'whipping') {
        b.ensisheimTimer = (b.ensisheimTimer ?? 0.42) - dt;
        if (b.ensisheimTimer > 0.2 && !b.ensisheimWhipHit) {
          const ps = this.player.scale;
          const px = this.player.x;
          const py = this.player.y - 26 * ps;
          for (const tip of b.ensisheimWhipTargets ?? []) {
            const distToWhip = this.pointToSegmentDist(px, py, b.x, b.y, tip.x, tip.y);
            if (distToWhip < 8 + 14 * ps) {
              this.damagePlayer(16, true);
              this.spawnBurst(px, py, '#facc15', 10);
              b.ensisheimWhipHit = true;
              break;
            }
          }
        }
        if (b.ensisheimTimer <= 0) {
          b.ensisheimState = 'patrol';
          b.ensisheimTimer = 1.45 + Math.random() * 0.45;
          b.ensisheimNextAttack = 'anchor';
          b.ensisheimWhipTargets = [];
        }
      } else if (state === 'anchor_windup') {
        b.ensisheimTimer = (b.ensisheimTimer ?? 0.55) - dt;
        if (b.ensisheimTimer <= 0) {
          b.ensisheimState = 'pull_slam';
          b.ensisheimVy = 310;
        }
      } else if (state === 'pull_slam') {
        b.ensisheimVy = (b.ensisheimVy ?? 310) + 2400 * dt;
        b.y += b.ensisheimVy * dt;

        const ps = this.player.scale;
        // Direct crush collision while yanking downward
        if (
          Math.hypot(b.x - this.player.x, b.y - (this.player.y - 26 * ps)) <
          b.radius + 16 * ps
        ) {
          this.damagePlayer(25, true);
        }

        const impactY = this.groundY - b.radius * 0.82;
        if (b.y >= impactY) {
          b.y = impactY;
          b.ensisheimVy = 0;
          b.ensisheimState = 'grounded';
          b.ensisheimTimer = 0.54;
          soundEngine.playEnsisheimSlam();
          this.triggerShake(0.4, 11);
          this.spawnBurst(b.x - 36, this.groundY - 4, '#94a3b8', 12);
          this.spawnBurst(b.x + 36, this.groundY - 4, '#facc15', 10);
          this.spawnExplosionRing(b.x, this.groundY - 4, 135, '#94a3b8');

          // Close-range slam shock impact check
          if (
            Math.abs(b.x - this.player.x) < 62 + 14 * ps &&
            this.player.y > this.groundY - (62 + 14 * ps)
          ) {
            this.damagePlayer(25, true);
          }

          // Bilateral ground chain shockwaves
          for (const dir of [-1, 1] as const) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'ensisheim_shockwave',
              fromPlayer: false,
              x: b.x + dir * 48,
              y: this.groundY - 18,
              vx: dir * 355,
              vy: 0,
              radius: 17,
              damage: 16,
              pierceLeft: 0,
              life: 5.0,
              maxLife: 5.0,
              angle: 0,
              facing: dir,
              trail: [],
            });
          }
        }
      } else if (state === 'grounded') {
        b.y = this.groundY - b.radius * 0.82;
        b.ensisheimTimer = (b.ensisheimTimer ?? 0.54) - dt;
        if (b.ensisheimTimer <= 0) {
          b.ensisheimState = 'rising';
          b.ensisheimTimer = 0.85;
          b.ensisheimAnchorPoints = [];
        }
      } else if (state === 'rising') {
        b.y += (146 - b.y) * Math.min(1, dt * 4.8);
        b.ensisheimTimer = (b.ensisheimTimer ?? 0.85) - dt;
        if (Math.abs(b.y - 146) < 6 || b.ensisheimTimer <= 0) {
          b.ensisheimState = 'patrol';
          b.ensisheimTimer = 1.6 + Math.random() * 0.5;
          b.ensisheimNextAttack = 'whip';
        }
      }
    } else if (b.type === 'willamette') {
      // Willamette, O Colosso de Ferro: 4 rear smokestack pipes + telegraphed falling smoke clouds + 2-bounce bolts/nails/nuts
      const targetY = 144 + Math.sin(b.phaseTimer * 1.9) * 6;
      b.y += (targetY - b.y) * Math.min(1, dt * 4.2);

      // Ambient industrial exhaust smoke drifting from the 4 rear pipes
      if (Math.random() < Math.min(1, dt * 18)) {
        const pipeOffsets = [-0.54, -0.2, 0.2, 0.54];
        const chosenOff = pipeOffsets[Math.floor(Math.random() * pipeOffsets.length)];
        const smokeLife = 0.65 + Math.random() * 0.4;
        this.particles.push({
          x: b.x + chosenOff * b.radius + (Math.random() - 0.5) * 6,
          y: b.y - b.radius * 0.96,
          vx: (Math.random() - 0.5) * 26,
          vy: -55 - Math.random() * 40,
          size: 5 + Math.random() * 5,
          color: Math.random() < 0.35 ? '#78716c' : '#475569',
          alpha: 0.68,
          life: smokeLife,
          maxLife: smokeLife,
          drag: 1.1,
        });
      }

      const wState = b.willametteState ?? 'patrol';
      if (wState === 'patrol') {
        b.x += b.patrolDir * 112 * dt;
        if (b.x > this.width - 96) {
          b.x = this.width - 96;
          b.patrolDir = -1;
        } else if (b.x < 96) {
          b.x = 96;
          b.patrolDir = 1;
        }

        b.willametteTimer = (b.willametteTimer ?? 1.5) - dt;
        if (b.willametteTimer <= 0) {
          const nextAtk = b.willametteNextAttack ?? 'smoke';
          if (nextAtk === 'smoke') {
            b.willametteState = 'smoke_vent';
            b.willametteTimer = 0.65;
            soundEngine.playWillametteSteam();
            this.triggerShake(0.24, 5.5);

            // Launch 4 dark industrial smoke clouds upward out of screen from the 4 rear pipes
            const pipeXs = [-0.54, -0.2, 0.2, 0.54];
            for (const off of pipeXs) {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'willamette_smoke_rise',
                fromPlayer: false,
                x: b.x + off * b.radius,
                y: b.y - b.radius * 0.92,
                vx: off * 65 + (Math.random() - 0.5) * 28,
                vy: -380 - Math.random() * 70,
                radius: 21,
                damage: 0,
                pierceLeft: 0,
                life: 2.2,
                maxLife: 2.2,
                angle: Math.random() * Math.PI * 2,
                gravity: -160,
                spinSpeed: (Math.random() - 0.5) * 2.2,
                trail: [],
              });
            }

            // Pick 5 distinct landing X positions (1 near Antonio, 4 spread across arena) for rapid falling smoke clouds
            const dropXs: number[] = [];
            const clampedPlayerX = Math.max(46, Math.min(this.width - 46, this.player.x));
            dropXs.push(clampedPlayerX);
            let safety = 0;
            while (dropXs.length < 5 && safety < 40) {
              safety++;
              const candidateX = 46 + Math.random() * Math.max(40, this.width - 92);
              if (dropXs.every((ex) => Math.abs(ex - candidateX) >= 82)) {
                dropXs.push(candidateX);
              }
            }
            while (dropXs.length < 5) {
              dropXs.push(46 + Math.random() * Math.max(40, this.width - 92));
            }

            for (let k = 0; k < dropXs.length; k++) {
              const tDur = 0.85 + k * 0.16;
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'willamette_smoke_drop',
                fromPlayer: false,
                x: dropXs[k],
                y: -52,
                vx: 0,
                vy: 0,
                radius: 24,
                damage: 14,
                pierceLeft: 0,
                life: tDur + 2.4,
                maxLife: tDur + 2.4,
                angle: Math.random() * Math.PI * 2,
                spinSpeed: (k % 2 === 0 ? 1 : -1) * 2.4,
                telegraphTimer: tDur,
                telegraphDuration: tDur,
                trail: [],
              });
            }
          } else {
            b.willametteState = 'scrap_barrage';
            b.willametteScrapShotsLeft = 6;
            b.willametteScrapCooldown = 0.18;
            b.willametteTimer = 2.0;
          }
        }
      } else if (wState === 'smoke_vent') {
        b.willametteTimer = (b.willametteTimer ?? 0.65) - dt;
        if (b.willametteTimer <= 0) {
          b.willametteState = 'patrol';
          b.willametteTimer = 2.1 + Math.random() * 0.4;
          b.willametteNextAttack = 'scrap';
        }
      } else if (wState === 'scrap_barrage') {
        b.x += b.patrolDir * 68 * dt;
        if (b.x > this.width - 96) {
          b.x = this.width - 96;
          b.patrolDir = -1;
        } else if (b.x < 96) {
          b.x = 96;
          b.patrolDir = 1;
        }

        b.willametteScrapCooldown = (b.willametteScrapCooldown ?? 0) - dt;
        if (
          (b.willametteScrapShotsLeft ?? 0) > 0 &&
          (b.willametteScrapCooldown ?? 0) <= 0
        ) {
          const shotIdx = 6 - (b.willametteScrapShotsLeft ?? 0);
          b.willametteScrapShotsLeft = (b.willametteScrapShotsLeft ?? 1) - 1;
          b.willametteScrapCooldown = 0.28;

          const variants: Array<'bolt' | 'nail' | 'nut'> = ['bolt', 'nail', 'nut'];
          const scrapVariant = variants[shotIdx % variants.length];
          const originX = b.x + (Math.random() - 0.5) * 44;
          const originY = b.y + 18;
          const aimX = Math.max(
            42,
            Math.min(this.width - 42, this.player.x + (Math.random() - 0.5) * 200)
          );
          const flightTime = 0.8;
          const vx = (aimX - originX) / flightTime;
          const vy = -110 - Math.random() * 90;

          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'willamette_scrap',
            fromPlayer: false,
            x: originX,
            y: originY,
            vx,
            vy,
            radius: 15,
            damage: 14,
            pierceLeft: 0,
            life: 6.5,
            maxLife: 6.5,
            angle: Math.random() * Math.PI * 2,
            spinSpeed: (Math.random() < 0.5 ? 1 : -1) * (7.5 + Math.random() * 4.5),
            gravity: 1120,
            bouncesLeft: 2,
            scrapVariant,
            trail: [],
          });

          this.spawnBurst(originX, originY, '#fb923c', 5);
          soundEngine.playScrapClang();
        }

        if ((b.willametteScrapShotsLeft ?? 0) <= 0) {
          b.willametteTimer = (b.willametteTimer ?? 0.35) - dt;
          if (b.willametteTimer <= 0) {
            b.willametteState = 'patrol';
            b.willametteTimer = 1.9 + Math.random() * 0.45;
            b.willametteNextAttack = 'smoke';
          }
        } else {
          b.willametteTimer = 0.35;
        }
      }
    } else if (b.type === 'barringer') {
      // Barringer, O Titã Desértico: cacti dropped below -> thorn bursts, diagonal dive & ascent (no shockwave), and sandstorm direction inversion
      const bState = b.barringerState ?? 'patrol';

      if (bState === 'patrol') {
        const targetY = 144 + Math.sin(b.phaseTimer * 2.1) * 7;
        b.y += (targetY - b.y) * Math.min(1, dt * 4.5);
        b.x += b.patrolDir * 124 * dt;
        if (b.x > this.width - 92) {
          b.x = this.width - 92;
          b.patrolDir = -1;
        } else if (b.x < 92) {
          b.x = 92;
          b.patrolDir = 1;
        }

        b.barringerTimer = (b.barringerTimer ?? 1.4) - dt;
        if (b.barringerTimer <= 0) {
          const nextAtk = b.barringerNextAttack ?? 'cactus';
          if (nextAtk === 'cactus') {
            b.barringerState = 'cactus_barrage';
            b.barringerCactusShotsLeft = 5;
            b.barringerCactusCooldown = 0.14;
            b.barringerTimer = 1.8;
          } else if (nextAtk === 'dive') {
            b.barringerState = 'dive_windup';
            b.barringerTimer = 0.44;
            const diveDir = this.player.x >= b.x ? 1 : -1;
            b.patrolDir = diveDir;
            b.barringerDiveVx = diveDir * 355;
            b.barringerDiveVy = 540;
          } else {
            b.barringerState = 'sandstorm';
            b.barringerTimer = 0.78;
            soundEngine.playBarringerSandstorm();
            this.triggerShake(0.32, 6);
            this.spawnBurst(b.x, b.y, '#eab308', 20);
          }
        }
      } else if (bState === 'cactus_barrage') {
        const targetY = 140 + Math.sin(b.phaseTimer * 2.4) * 6;
        b.y += (targetY - b.y) * Math.min(1, dt * 4.5);
        b.x += b.patrolDir * 135 * dt;
        if (b.x > this.width - 92) {
          b.x = this.width - 92;
          b.patrolDir = -1;
        } else if (b.x < 92) {
          b.x = 92;
          b.patrolDir = 1;
        }

        b.barringerCactusCooldown = (b.barringerCactusCooldown ?? 0) - dt;
        if (
          (b.barringerCactusShotsLeft ?? 0) > 0 &&
          (b.barringerCactusCooldown ?? 0) <= 0
        ) {
          b.barringerCactusShotsLeft = (b.barringerCactusShotsLeft ?? 1) - 1;
          b.barringerCactusCooldown = 0.34;
          const dropX = b.x + (Math.random() - 0.5) * 26;
          const dropY = b.y + b.radius * 0.72;
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'barringer_cactus',
            fromPlayer: false,
            x: dropX,
            y: dropY,
            vx: (Math.random() - 0.5) * 36,
            vy: 215,
            radius: 13,
            damage: 14,
            pierceLeft: 0,
            life: 4.5,
            maxLife: 4.5,
            angle: Math.random() * Math.PI * 2,
            spinSpeed: (Math.random() < 0.5 ? 1 : -1) * 3.8,
            gravity: 660,
            trail: [],
          });
          this.spawnBurst(dropX, dropY, '#4ade80', 5);
        }

        if ((b.barringerCactusShotsLeft ?? 0) <= 0) {
          b.barringerTimer = (b.barringerTimer ?? 0.35) - dt;
          if (b.barringerTimer <= 0) {
            b.barringerState = 'patrol';
            b.barringerTimer = 1.5 + Math.random() * 0.35;
            b.barringerNextAttack = 'dive';
          }
        } else {
          b.barringerTimer = 0.35;
        }
      } else if (bState === 'dive_windup') {
        b.barringerTimer = (b.barringerTimer ?? 0.44) - dt;
        if (b.barringerTimer <= 0) {
          b.barringerState = 'dive_down';
        }
      } else if (bState === 'dive_down') {
        const vx = b.barringerDiveVx ?? 340;
        const vy = b.barringerDiveVy ?? 540;
        b.x += vx * dt;
        b.y += vy * dt;

        if (b.x > this.width - 78) {
          b.x = this.width - 78;
          b.barringerDiveVx = -Math.abs(vx);
        } else if (b.x < 78) {
          b.x = 78;
          b.barringerDiveVx = Math.abs(vx);
        }

        const ps = this.player.scale;
        if (
          Math.hypot(b.x - this.player.x, b.y - (this.player.y - 26 * ps)) <
          b.radius + 16 * ps
        ) {
          this.damagePlayer(25, true);
        }

        const groundStopY = this.groundY - b.radius * 0.85;
        if (b.y >= groundStopY) {
          b.y = groundStopY;
          // No shockwave! Dust impact only, then ascend diagonally
          this.triggerShake(0.24, 6.5);
          soundEngine.playHobaSlam();
          this.spawnBurst(b.x, this.groundY - 4, '#eab308', 14);
          this.spawnDustPuff(b.x - 24, this.groundY, '#d97706');
          this.spawnDustPuff(b.x + 24, this.groundY, '#d97706');

          b.barringerState = 'dive_up';
          const curVx = b.barringerDiveVx ?? 340;
          b.barringerDiveVx = curVx;
          b.barringerDiveVy = -450;
        }
      } else if (bState === 'dive_up') {
        const vx = b.barringerDiveVx ?? 320;
        const vy = b.barringerDiveVy ?? -450;
        b.x += vx * dt;
        b.y += vy * dt;

        if (b.x > this.width - 82) {
          b.x = this.width - 82;
          b.barringerDiveVx = -Math.abs(vx);
        } else if (b.x < 82) {
          b.x = 82;
          b.barringerDiveVx = Math.abs(vx);
        }

        const ps = this.player.scale;
        if (
          Math.hypot(b.x - this.player.x, b.y - (this.player.y - 26 * ps)) <
          b.radius + 16 * ps
        ) {
          this.damagePlayer(25, true);
        }

        if (b.y <= 144) {
          b.y = 144;
          b.barringerState = 'patrol';
          b.barringerTimer = 1.4 + Math.random() * 0.35;
          b.barringerNextAttack = 'sandstorm';
        }
      } else if (bState === 'sandstorm') {
        b.barringerTimer = (b.barringerTimer ?? 0.78) - dt;
        // Swirl desert sand particles across the screen during charge
        if (Math.random() < Math.min(1, dt * 32)) {
          const sandLife = 0.45 + Math.random() * 0.3;
          this.particles.push({
            x: Math.random() * this.width,
            y: 40 + Math.random() * (this.groundY - 50),
            vx: (Math.random() < 0.5 ? -1 : 1) * (240 + Math.random() * 180),
            vy: (Math.random() - 0.5) * 45,
            size: 2.5 + Math.random() * 3,
            color: Math.random() < 0.5 ? '#fde047' : '#d97706',
            alpha: 0.75,
            life: sandLife,
            maxLife: sandLife,
          });
        }

        if (b.barringerTimer <= 0) {
          this.controlsInverted = !this.controlsInverted;
          this.spawnFloatingText(
            this.player.x,
            this.player.y - 76 * this.player.scale,
            this.controlsInverted
              ? 'Tempestade de Areia! Direção Invertida!'
              : 'Tempestade Dissipada! Direção Normal!',
            this.controlsInverted ? '#fbbf24' : '#fde68a',
            15
          );
          this.spawnExplosionRing(b.x, b.y, 145, '#eab308');
          b.barringerState = 'patrol';
          b.barringerTimer = 1.65 + Math.random() * 0.35;
          b.barringerNextAttack = 'cactus';
        }
      }
    } else if (b.type === 'allende') {
      // Allende, O Enxame Fragmentado:
      // 1. Shoots small meteorites in all directions that boomerang back into the united pieces
      // 2. Splits into 5 pieces that fall one by one aiming at Antonio, then all rise from the ground and reunite
      const aState = b.allendeState ?? 'patrol';
      const pieces = b.allendePieces ?? [];

      const getHoverTarget = (pieceIdx: number, total: number) => {
        const margin = 82;
        const usableW = Math.max(200, this.width - margin * 2);
        const slot = total > 1 ? pieceIdx / (total - 1) : 0.5;
        const tx = margin + slot * usableW;
        const ty = 122 + (pieceIdx % 2 === 0 ? 0 : 40);
        return { tx, ty };
      };

      if (aState === 'patrol') {
        const targetY = 148 + Math.sin(b.phaseTimer * 2.0) * 7;
        b.y += (targetY - b.y) * Math.min(1, dt * 4.5);
        b.x += b.patrolDir * 116 * dt;
        if (b.x > this.width - 96) {
          b.x = this.width - 96;
          b.patrolDir = -1;
        } else if (b.x < 96) {
          b.x = 96;
          b.patrolDir = 1;
        }

        for (const p of pieces) {
          p.state = 'united';
          p.x = b.x + p.ox;
          p.y = b.y + p.oy;
          p.rotation = Math.sin(b.phaseTimer * 1.4 + p.seed) * 0.08;
        }

        b.allendeTimer = (b.allendeTimer ?? 1.4) - dt;
        if (b.allendeTimer <= 0) {
          const nextAtk = b.allendeNextAttack ?? 'boomerang';
          if (nextAtk === 'boomerang') {
            b.allendeState = 'boomerang_burst';
            b.allendeSubTimer = 0.28;
            b.allendeTimer = 0.75;
            this.spawnBurst(b.x, b.y, '#818cf8', 12);
          } else {
            b.allendeState = 'splitting';
            b.allendeTimer = 0.62;
            // Shuffle piece array order so the 5 pieces fall in varied positions each cycle
            for (let k = pieces.length - 1; k > 0; k--) {
              const j = Math.floor(Math.random() * (k + 1));
              [pieces[k], pieces[j]] = [pieces[j], pieces[k]];
            }
            for (const p of pieces) {
              p.state = 'hover';
              p.x = b.x + p.ox;
              p.y = b.y + p.oy;
              p.vx = 0;
              p.vy = 0;
              p.hitPlayer = false;
            }
            soundEngine.playAllendeShift(false);
            this.spawnExplosionRing(b.x, b.y, 95, '#818cf8');
          }
        }
      } else if (aState === 'boomerang_burst') {
        for (const p of pieces) {
          p.state = 'united';
          p.x = b.x + p.ox;
          p.y = b.y + p.oy;
        }

        if ((b.allendeSubTimer ?? 0) > 0) {
          b.allendeSubTimer = (b.allendeSubTimer ?? 0) - dt;
          if (b.allendeSubTimer <= 0) {
            // Fire small meteorites in all directions (one aimed directly at Antonio)
            const shotCount = 10;
            const aimAng = Math.atan2(
              this.player.y - 26 - b.y,
              this.player.x - b.x
            );
            const spd = 490;
            for (let k = 0; k < shotCount; k++) {
              const ang = aimAng + (k * Math.PI * 2) / shotCount;
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'allende_meteorite',
                fromPlayer: false,
                x: b.x + Math.cos(ang) * 28,
                y: b.y + Math.sin(ang) * 28,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                radius: 10,
                damage: 14,
                pierceLeft: 0,
                life: 6.5,
                maxLife: 6.5,
                angle: ang,
                spinSpeed: (k % 2 === 0 ? 1 : -1) * 6.5,
                boomerangReturnDelay: 1.25,
                boomerangReturning: false,
                trail: [],
              });
            }
            this.spawnBurst(b.x, b.y, '#c084fc', 16);
            soundEngine.playAllendeShift(false);
          }
        } else {
          b.allendeTimer = (b.allendeTimer ?? 0.5) - dt;
          if (b.allendeTimer <= 0) {
            b.allendeState = 'patrol';
            b.allendeTimer = 2.45 + Math.random() * 0.35;
            b.allendeNextAttack = 'split';
          }
        }
      } else if (aState === 'splitting') {
        b.allendeTimer = Math.max(0, (b.allendeTimer ?? 0.62) - dt);
        const progress = 1 - b.allendeTimer / 0.62;
        const eased = 1 - Math.pow(1 - progress, 3);

        for (let k = 0; k < pieces.length; k++) {
          const p = pieces[k];
          const { tx, ty } = getHoverTarget(k, pieces.length);
          const startX = b.x + p.ox;
          const startY = b.y + p.oy;
          p.x = startX + (tx - startX) * eased;
          p.y = startY + (ty - startY) * eased;
          p.rotation += dt * (k % 2 === 0 ? 2.4 : -2.4);
        }

        if (b.allendeTimer <= 0) {
          b.allendeState = 'dropping';
          b.allendeDropIndex = 0;
          b.allendeSubTimer = 0.16;
        }
      } else if (aState === 'dropping') {
        const dropIdx = b.allendeDropIndex ?? 0;

        const psGround = this.player.scale;
        const playerFootY = this.player.y - 16 * psGround;
        for (let k = 0; k < pieces.length; k++) {
          const p = pieces[k];
          if (p.state === 'hover') {
            const { tx, ty } = getHoverTarget(k, pieces.length);
            p.x += (tx - p.x) * Math.min(1, dt * 6);
            p.y +=
              (ty + Math.sin(b.phaseTimer * 3.2 + k * 1.4) * 6 - p.y) *
              Math.min(1, dt * 6);
            p.rotation += dt * (k % 2 === 0 ? 1.6 : -1.6);
          } else if (p.state === 'grounded') {
            // Grounded Allende fragments remain hazardous if stepped on
            if (
              Math.hypot(p.x - this.player.x, p.y - playerFootY) <
              p.radius + 14 * psGround
            ) {
              if (this.player.invulnTimer <= 0) {
                this.spawnBurst(
                  this.player.x,
                  this.player.y - 14 * psGround,
                  '#818cf8',
                  9
                );
              }
              this.damagePlayer(18, true);
            }
          }
        }

        if (dropIdx < pieces.length) {
          const active = pieces[dropIdx];
          if (active.state === 'hover') {
            b.allendeSubTimer = (b.allendeSubTimer ?? 0.16) - dt;
            if (b.allendeSubTimer <= 0) {
              active.state = 'telegraph';
              active.timer = 0.34;
              active.hitPlayer = false;
            }
          } else if (active.state === 'telegraph') {
            active.timer -= dt;
            active.rotation += dt * 7.5;
            if (active.timer <= 0) {
              active.state = 'falling';
              const fallVy = 575;
              const distY = Math.max(80, this.groundY - active.radius - active.y);
              const flightT = distY / fallVy;
              const aimVx = Math.max(
                -380,
                Math.min(380, (this.player.x - active.x) / flightT)
              );
              active.vx = aimVx;
              active.vy = fallVy;
            }
          } else if (active.state === 'falling') {
            active.x += active.vx * dt;
            active.y += active.vy * dt;
            active.rotation += dt * 5.2;
            active.x = Math.max(
              active.radius + 14,
              Math.min(this.width - active.radius - 14, active.x)
            );

            const ps = this.player.scale;
            if (
              !active.hitPlayer &&
              Math.hypot(
                active.x - this.player.x,
                active.y - (this.player.y - 26 * ps)
              ) <
                active.radius + 15 * ps
            ) {
              active.hitPlayer = true;
              this.damagePlayer(22, true);
            }

            const groundStopY = this.groundY - active.radius * 0.7;
            if (active.y >= groundStopY) {
              active.y = groundStopY;
              active.state = 'grounded';
              active.vx = 0;
              active.vy = 0;
              this.triggerShake(0.16, 4.8);
              soundEngine.playHobaSlam();
              this.spawnBurst(active.x, this.groundY - 4, '#818cf8', 11);
              this.spawnDustPuff(active.x - 16, this.groundY, '#475569');
              this.spawnDustPuff(active.x + 16, this.groundY, '#475569');
              b.allendeDropIndex = dropIdx + 1;
              b.allendeSubTimer =
                b.allendeDropIndex >= pieces.length ? 0.42 : 0.18;
            }
          }
        } else {
          // All 5 pieces have fallen -> wait briefly then erupt from the ground and reunite!
          b.allendeSubTimer = (b.allendeSubTimer ?? 0.42) - dt;
          if (b.allendeSubTimer <= 0) {
            b.allendeState = 'reuniting';
            b.allendeTimer = 0.72;
            soundEngine.playAllendeShift(true);
            this.triggerShake(0.22, 5);
            for (const p of pieces) {
              p.state = 'rising';
              p.vx = p.x;
              p.vy = p.y;
              this.spawnBurst(p.x, this.groundY - 4, '#818cf8', 9);
              this.spawnDustPuff(p.x, this.groundY, '#64748b');
            }
          }
        }
      } else if (aState === 'reuniting') {
        b.allendeTimer = Math.max(0, (b.allendeTimer ?? 0.72) - dt);
        const progress = 1 - b.allendeTimer / 0.72;
        const eased = 1 - Math.pow(1 - progress, 3);

        for (const p of pieces) {
          const startX = p.vx;
          const startY = p.vy;
          const destX = b.x + p.ox;
          const destY = b.y + p.oy;
          p.x = startX + (destX - startX) * eased;
          p.y = startY + (destY - startY) * eased;
          p.rotation = p.rotation * (1 - eased);
        }

        if (b.allendeTimer <= 0) {
          for (const p of pieces) {
            p.state = 'united';
            p.x = b.x + p.ox;
            p.y = b.y + p.oy;
            p.vx = 0;
            p.vy = 0;
            p.rotation = 0;
          }
          this.spawnExplosionRing(b.x, b.y, 115, '#818cf8');
          this.spawnBurst(b.x, b.y, '#c084fc', 16);
          soundEngine.playAllendeShift(true);
          b.allendeState = 'patrol';
          b.allendeTimer = 1.5 + Math.random() * 0.35;
          b.allendeNextAttack = 'boomerang';
        }
      }
    }
  }

  private pointToSegmentDist(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    return Math.hypot(px - projX, py - projY);
  }

  private startBossDeath(killedByCrit = false): void {
    const b = this.boss;
    if (!b || b.dying) return;
    b.hp = 0;
    b.dying = true;
    b.deathTimer = 0;
    b.deathDuration = 1.5;
    b.deathSparkAccum = 0;
    b.burnTimer = 0;
    b.alpha = 1;
    this.bossKilledByCrit = killedByCrit;
    this.controlsInverted = false;
    this.screenFlashTimer = 0;
    this.projectiles = this.projectiles.filter((p) => p.fromPlayer);
    this.triggerShake(0.25, 4);
    soundEngine.playBossDeathStart();
  }

  private defeatBoss(): void {
    const b = this.boss;
    if (!b) return;
    this.boss = null;
    this.controlsInverted = false;
    this.screenFlashTimer = 0;
    this.bossesDefeated += 1;
    this.kills += 1;
    this.score += 1500 + this.bossesDefeated * 500;
    this.triggerShake(0.55, 13);
    soundEngine.playBossDeathExplosion();
    this.emitAchievements(recordAchievementBossDefeated());

    const color =
      b.type === 'hoba'
        ? '#38bdf8'
        : b.type === 'tunguska'
          ? '#c084fc'
          : b.type === 'chelyabinsk'
            ? '#fef08a'
            : b.type === 'ensisheim'
              ? '#94a3b8'
              : b.type === 'willamette'
                ? '#ea580c'
                : b.type === 'barringer'
                  ? '#eab308'
                  : b.type === 'allende'
                    ? '#818cf8'
                    : '#f59e0b';
    this.spawnBurst(b.x, b.y, color, 38);
    this.spawnBurst(b.x, b.y, '#ffffff', 28);
    this.spawnBurst(b.x, b.y, '#fef08a', 20);
    this.spawnExplosionRing(b.x, b.y, 160, '#ffffff');
    this.spawnExplosionRing(b.x, b.y, 130, color);

    const bossIndex = Math.max(0, Math.floor(this.wave / 10) - 1);
    const baseOrbXp = Math.round(16 * Math.pow(2, bossIndex));
    const orbXpValue =
      this.bossKilledByCrit && this.stats.critKillXpBonus > 0
        ? Math.round(baseOrbXp * (1 + this.stats.critKillXpBonus))
        : baseOrbXp;
    this.bossKilledByCrit = false;

    // Shower XP orbs
    for (let i = 0; i < 10; i++) {
      this.spawnXpOrb(
        b.x + (Math.random() - 0.5) * 80,
        b.y + (Math.random() - 0.5) * 60,
        orbXpValue
      );
    }

    // Clear boss projectiles so player isn't hit right after victory
    this.projectiles = this.projectiles.filter((p) => p.fromPlayer);
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.life -= dt;
      proj.age = (proj.age ?? 0) + dt;
      if (proj.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (
        proj.kind === 'chelyabinsk_ray' &&
        proj.steerDelay !== undefined &&
        proj.steerEnd !== undefined &&
        proj.age >= proj.steerDelay &&
        proj.age <= proj.steerEnd
      ) {
        const speed = Math.hypot(proj.vx, proj.vy) || 260;
        const currentAng = Math.atan2(proj.vy, proj.vx);
        const targetAng = Math.atan2(
          this.player.y - 26 - proj.y,
          this.player.x - proj.x
        );
        let diff = targetAng - currentAng;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const maxTurn = (proj.turnRate ?? 3.0) * dt;
        const newAng = currentAng + Math.max(-maxTurn, Math.min(maxTurn, diff));
        proj.vx = Math.cos(newAng) * speed;
        proj.vy = Math.sin(newAng) * speed;
        proj.angle = newAng;
      } else if (
        proj.kind === 'shrapnel' &&
        this.hasFicha('estilhaco_estelar')
      ) {
        const speed = Math.hypot(proj.vx, proj.vy) || 520;
        const currentAng = Math.atan2(proj.vy, proj.vx);
        const age = proj.age ?? 0;
        const turnRate = 7.8 * Math.exp(-age * 1.85);
        const clockwiseAng = currentAng + turnRate * dt;
        proj.vx = Math.cos(clockwiseAng) * speed;
        proj.vy = Math.sin(clockwiseAng) * speed;
        proj.angle = clockwiseAng;
      } else if (proj.kind === 'reactive_shot') {
        const target =
          (proj.homingTargetId !== undefined
            ? this.findTargetById(proj.homingTargetId)
            : null) ?? this.findNearestHostileTarget(proj.x, proj.y);
        if (target) {
          this.steerProjectileToward(proj, target.x, target.y, 2.65, dt);
        }
      } else if (proj.kind === 'allende_meteorite') {
        if (!proj.boomerangReturning) {
          const nearEdge =
            (proj.x <= 22 && proj.vx < 0) ||
            (proj.x >= this.width - 22 && proj.vx > 0) ||
            (proj.y <= 22 && proj.vy < 0) ||
            (proj.y >= this.groundY - 12 && proj.vy > 0);
          if (
            nearEdge ||
            (proj.age ?? 0) >= (proj.boomerangReturnDelay ?? 1.25)
          ) {
            proj.boomerangReturning = true;
            if (nearEdge) {
              this.spawnBurst(proj.x, proj.y, '#818cf8', 4);
            }
          }
        }
        if (proj.boomerangReturning) {
          if (
            this.boss &&
            this.boss.type === 'allende' &&
            !this.boss.dying &&
            (this.boss.allendeState === 'patrol' ||
              this.boss.allendeState === 'boomerang_burst' ||
              this.boss.allendeState === 'splitting')
          ) {
            const dxB = this.boss.x - proj.x;
            const dyB = this.boss.y - proj.y;
            const distB = Math.hypot(dxB, dyB);
            if (distB < 38) {
              this.spawnBurst(proj.x, proj.y, '#818cf8', 4);
              this.projectiles.splice(i, 1);
              continue;
            }
            const retSpeed = 480;
            const targetVx = (dxB / (distB || 1)) * retSpeed;
            const targetVy = (dyB / (distB || 1)) * retSpeed;
            const blend = Math.min(1, dt * 6.5);
            proj.vx += (targetVx - proj.vx) * blend;
            proj.vy += (targetVy - proj.vy) * blend;
          } else {
            proj.life = Math.min(proj.life, 0.8);
          }
        }
      }

      if (
        proj.kind === 'willamette_smoke_drop' ||
        proj.kind === 'event_meteor_rain'
      ) {
        if ((proj.telegraphTimer ?? 0) > 0) {
          proj.telegraphTimer = Math.max(0, (proj.telegraphTimer ?? 0) - dt);
          proj.y = -52;
          proj.vx = 0;
          proj.vy = 0;
          if (proj.telegraphTimer <= 0) {
            proj.vy = proj.kind === 'event_meteor_rain' ? 860 : 840;
          }
        }
      }

      if (proj.spinSpeed) {
        proj.angle += proj.spinSpeed * dt;
      }

      if (proj.gravity) {
        proj.vy += proj.gravity * dt;
      }

      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;

      // Low-flying Pterosaurs glide smoothly across the sky so Antonio passes underneath
      if (proj.kind === 'chicxulub_pterosaur') {
        const baseY = proj.groundY ?? this.groundY - 76;
        proj.y = baseY + Math.sin((proj.age ?? 0) * 7.2 + proj.id) * 5;
      }

      // Willamette scrap hardware bounces 2 times on the ground, then falls off the bottom of the screen
      if (
        proj.kind === 'willamette_scrap' &&
        (proj.bouncesLeft ?? 0) > 0 &&
        proj.vy > 0 &&
        proj.y + proj.radius >= this.groundY
      ) {
        proj.bouncesLeft = (proj.bouncesLeft ?? 1) - 1;
        proj.y = this.groundY - proj.radius;
        proj.vy = proj.bouncesLeft === 1 ? -520 : -390;
        proj.vx *= 0.88;
        this.spawnBurst(proj.x, this.groundY - 2, '#fb923c', 6);
        soundEngine.playScrapClang();
      }

      const skipTopCull =
        (proj.kind === 'willamette_smoke_drop' ||
          proj.kind === 'event_meteor_rain') &&
        (proj.telegraphTimer ?? 0) > 0;
      const isBoomerang = proj.kind === 'allende_meteorite';
      const cullSide = isBoomerang ? 280 : 90;
      const cullTop = isBoomerang ? 280 : 140;
      const cullBottom = isBoomerang ? 240 : 90;
      if (
        proj.x < -cullSide ||
        proj.x > this.width + cullSide ||
        (!skipTopCull && proj.y < -cullTop) ||
        proj.y > this.height + cullBottom
      ) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (proj.fromPlayer) {
        let removed = false;

        // Check shooting star hit first!
        if (this.shootingStar) {
          const star = this.shootingStar;
          const starDist = Math.hypot(proj.x - star.x, proj.y - star.y);
          if (starDist < proj.radius + star.radius) {
            this.collectShootingStar();
            if (proj.pierceLeft > 0) {
              proj.pierceLeft -= 1;
              this.applyPierceBoost(proj);
            } else {
              this.projectiles.splice(i, 1);
              continue;
            }
          }
        }

        // Check enemy hits
        const pendingArcs: Array<{
          x: number;
          y: number;
          excludeId: number;
        }> = [];
        for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
          const e = this.enemies[ei];
          if ((e.spawnInvulnTimer ?? 0) > 0) continue;
          if (e.hitIds.has(proj.id)) continue;

          const dist = Math.hypot(proj.x - e.x, proj.y - e.y);
          if (dist < proj.radius + e.radius) {
            e.hitIds.add(proj.id);

            // Marca Vital Ficha (mira_cirurgica): crit hits mark the target (+25% damage taken)
            const wasMarked = (e.markedTimer ?? 0) > 0;
            if (proj.isCrit && this.hasFicha('mira_cirurgica')) {
              e.markedTimer = Math.max(e.markedTimer ?? 0, 999);
              if (!wasMarked) {
                this.spawnFloatingText(
                  e.x,
                  e.y - e.radius - 16,
                  'Marcado!',
                  '#fb923c',
                  12
                );
              }
            }

            const { damage: hitDamage, isPulso2x } = this.computeFichaHitDamage(
              proj.damage,
              e.x,
              e.y,
              (e.markedTimer ?? 0) > 0,
              e.hp,
              proj.kind === 'player_laser'
            );
            e.hp -= hitDamage;
            e.hitFlash = 0.08;
            if (e.type === 'enstatito') {
              e.cloakRevealTimer = 0.2;
              e.cloakAlpha = 0.95;
            }

            if (this.stats.burnStacks > 0 && e.type !== 'eucrito') {
              e.burnTimer = 4.0;
              e.burnDps = this.stats.damage * 0.5 * this.stats.burnStacks;
            }

            // Feixe Expandido Ficha: small knockback on very close enemies
            if (this.hasFicha('feixe_expandido')) {
              const ps = this.player.scale;
              const pCenterY = this.player.y - 26 * ps;
              const distPlayer = Math.hypot(e.x - this.player.x, e.y - pCenterY);
              if (distPlayer <= 190) {
                const kDist = distPlayer || 1;
                const awayX = (e.x - this.player.x) / kDist;
                e.x = Math.max(
                  e.radius + 8,
                  Math.min(this.width - e.radius - 8, e.x + awayX * 14)
                );
                e.y = Math.max(-24, e.y - 16);
                e.vx += awayX * 48;
                this.spawnBurst(e.x, e.y + e.radius * 0.4, '#bae6fd', 4);
              }
            }

            if (proj.isOvercharged) {
              pendingArcs.push({
                x: e.x,
                y: e.y,
                excludeId: e.id,
              });
            }

            this.spawnFloatingText(
              e.x + (Math.random() - 0.5) * 16,
              e.y - e.radius - 4,
              isPulso2x
                ? `${this.formatDmg(hitDamage)} 2x!`
                : proj.isCrit
                  ? `${this.formatDmg(hitDamage)}!`
                  : this.formatDmg(hitDamage),
              isPulso2x
                ? '#fb7185'
                : proj.isOvercharged
                  ? '#67e8f9'
                  : proj.isCrit
                    ? '#facc15'
                    : '#f8fafc',
              isPulso2x || proj.isCrit ? 18 : 14,
              isPulso2x || proj.isCrit
            );
            this.spawnBurst(
              proj.x,
              proj.y,
              isPulso2x
                ? '#fb7185'
                : proj.isOvercharged
                  ? '#67e8f9'
                  : proj.isCrit
                    ? '#facc15'
                    : '#38bdf8',
              isPulso2x ? 7 : 4
            );
            soundEngine.playHit(proj.isCrit || isPulso2x);

            // Diogenito reflects every hitting player projectile back toward Antonio as a reddish 15-dmg bolt
            if (e.type === 'diogenito') {
              const playerTargetY = this.player.y - 26 * this.player.scale;
              const reflectAngle = Math.atan2(
                playerTargetY - proj.y,
                this.player.x - proj.x
              );
              const reflectSpeed = 335;
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'diogenito_reflected',
                fromPlayer: false,
                x: proj.x,
                y: proj.y,
                vx: Math.cos(reflectAngle) * reflectSpeed,
                vy: Math.sin(reflectAngle) * reflectSpeed,
                radius: Math.min(8.5, Math.max(5.5, proj.radius)),
                damage: 15,
                pierceLeft: 0,
                life: 4.0,
                maxLife: 4.0,
                angle: reflectAngle,
                trail: [],
              });
              this.spawnBurst(proj.x, proj.y, '#ef4444', 6);
            }

            if (e.hp <= 0) {
              this.destroyEnemy(ei, true, Boolean(proj.isCrit));
            }

            if (proj.pierceLeft > 0) {
              proj.pierceLeft -= 1;
              this.applyPierceBoost(proj);
            } else {
              this.projectiles.splice(i, 1);
              removed = true;
              break;
            }
          }
        }

        if (pendingArcs.length > 0) {
          for (const arc of pendingArcs) {
            this.triggerOverchargedArc(arc.x, arc.y, arc.excludeId, false);
          }
        }

        if (removed) continue;

        // Check boss hit
        if (
          this.boss &&
          this.boss.introState === 'active' &&
          !this.boss.dying &&
          this.boss.alpha > 0.35 &&
          !this.boss.hitIds.has(proj.id)
        ) {
          const b = this.boss;
          const hitBoss =
            b.type === 'hoba'
              ? Math.abs(proj.x - b.x) < 64 + proj.radius &&
                Math.abs(proj.y - b.y) < 30 + proj.radius
              : b.type === 'allende' &&
                  b.allendePieces &&
                  (b.allendeState === 'splitting' ||
                    b.allendeState === 'dropping' ||
                    b.allendeState === 'reuniting')
                ? b.allendePieces.some(
                    (p) => Math.hypot(proj.x - p.x, proj.y - p.y) < proj.radius + p.radius
                  )
                : Math.hypot(proj.x - b.x, proj.y - b.y) < proj.radius + b.radius;
          if (hitBoss) {
            b.hitIds.add(proj.id);

            const wasMarked = (b.markedTimer ?? 0) > 0;
            if (proj.isCrit && this.hasFicha('mira_cirurgica')) {
              b.markedTimer = Math.max(b.markedTimer ?? 0, 999);
              if (!wasMarked) {
                this.spawnFloatingText(
                  b.x,
                  b.y - b.radius - 16,
                  'Marcado!',
                  '#fb923c',
                  14
                );
              }
            }

            const { damage: hitDamage, isPulso2x } = this.computeFichaHitDamage(
              proj.damage,
              b.x,
              b.y,
              (b.markedTimer ?? 0) > 0,
              b.hp,
              proj.kind === 'player_laser'
            );
            b.hp -= hitDamage;
            b.hitFlash = 0.07;

            if (this.stats.burnStacks > 0) {
              b.burnTimer = 4.0;
              b.burnDps = this.stats.damage * 0.5 * this.stats.burnStacks;
            }

            this.spawnFloatingText(
              proj.x,
              proj.y - 10,
              isPulso2x
                ? `${this.formatDmg(hitDamage)} 2x!`
                : proj.isCrit
                  ? `${this.formatDmg(hitDamage)}!`
                  : this.formatDmg(hitDamage),
              isPulso2x
                ? '#fb7185'
                : proj.isOvercharged
                  ? '#67e8f9'
                  : proj.isCrit
                    ? '#facc15'
                    : '#e2e8f0',
              isPulso2x || proj.isCrit ? 18 : 14,
              isPulso2x || proj.isCrit
            );
            this.spawnBurst(
              proj.x,
              proj.y,
              isPulso2x
                ? '#fb7185'
                : proj.isOvercharged
                  ? '#67e8f9'
                  : proj.isCrit
                    ? '#facc15'
                    : '#38bdf8',
              isPulso2x ? 7 : 4
            );
            soundEngine.playHit(proj.isCrit || isPulso2x);

            if (proj.isOvercharged && b.hp > 0) {
              this.triggerOverchargedArc(b.x, b.y, b.id, true);
            }

            if (b.hp <= 0) {
              this.startBossDeath(Boolean(proj.isCrit));
            }

            if (proj.pierceLeft > 0) {
              proj.pierceLeft -= 1;
              this.applyPierceBoost(proj);
            } else {
              this.projectiles.splice(i, 1);
            }
          }
        }
      } else {
        // Rising vent smoke & telegraphed queued drops do not damage Antonio yet
        if (
          proj.kind === 'willamette_smoke_rise' ||
          ((proj.kind === 'willamette_smoke_drop' ||
            proj.kind === 'event_meteor_rain') &&
            (proj.telegraphTimer ?? 0) > 0)
        ) {
          continue;
        }

        // Enemy / Boss projectile vs Antonio
        const ps = this.player.scale;
        const playerCenterY = this.player.y - 26 * ps;
        const dist = Math.hypot(proj.x - this.player.x, proj.y - playerCenterY);
        if (dist < proj.radius + 14 * ps) {
          const wasInvuln = this.player.invulnTimer > 0;
          this.damagePlayer(proj.damage, true);
          if (proj.kind === 'comet_ice' && !wasInvuln) {
            this.applyPlayerSlow(3.0);
          } else if (proj.kind === 'magma_ball' && !wasInvuln) {
            this.applyPlayerBurn(5.0);
          }
          this.spawnBurst(
            proj.x,
            proj.y,
            proj.kind === 'comet_ice'
              ? '#67e8f9'
              : proj.kind === 'magma_ball' || proj.kind === 'event_meteor_rain'
                ? '#fb923c'
                : proj.kind === 'willamette_smoke_drop'
                  ? '#64748b'
                  : proj.kind === 'willamette_scrap'
                    ? '#fb923c'
                    : proj.kind === 'barringer_cactus' ||
                        proj.kind === 'barringer_thorn'
                      ? '#4ade80'
                      : proj.kind === 'bolido_light'
                        ? '#fef08a'
                        : proj.kind === 'allende_meteorite'
                          ? '#818cf8'
                          : '#ef4444',
            8
          );
          this.projectiles.splice(i, 1);
        } else if (proj.kind === 'barringer_cactus') {
          if (proj.y + proj.radius >= this.groundY) {
            const impactX = proj.x;
            const impactY = this.groundY - 4;
            this.spawnBurst(impactX, impactY, '#4ade80', 10);
            this.spawnBurst(impactX, impactY, '#eab308', 6);
            soundEngine.playCactusPop();

            // Explode into 5 cactus thorns flying outward in a fan
            const thornAngles = [
              -Math.PI * 0.86,
              -Math.PI * 0.68,
              -Math.PI * 0.5,
              -Math.PI * 0.32,
              -Math.PI * 0.14,
            ];
            for (const ang of thornAngles) {
              const spd = 295;
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'barringer_thorn',
                fromPlayer: false,
                x: impactX,
                y: impactY - 4,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                radius: 6.5,
                damage: 11,
                pierceLeft: 0,
                life: 3.4,
                maxLife: 3.4,
                angle: ang,
                gravity: 340,
                trail: [],
              });
            }
            this.projectiles.splice(i, 1);
          }
        } else if (
          proj.kind === 'olivine_crystal' ||
          proj.kind === 'comet_ice' ||
          proj.kind === 'magma_ball' ||
          proj.kind === 'diogenito_reflected' ||
          proj.kind === 'tunguska_orb' ||
          proj.kind === 'chicxulub_trex' ||
          proj.kind === 'chelyabinsk_ray' ||
          proj.kind === 'willamette_smoke_drop' ||
          proj.kind === 'event_meteor_rain' ||
          proj.kind === 'barringer_thorn' ||
          proj.kind === 'bolido_light'
        ) {
          if (proj.y >= this.groundY) {
            this.spawnBurst(
              proj.x,
              this.groundY,
              proj.kind === 'comet_ice'
                ? '#67e8f9'
                : proj.kind === 'magma_ball' || proj.kind === 'event_meteor_rain'
                  ? '#fb923c'
                  : proj.kind === 'diogenito_reflected'
                    ? '#ef4444'
                    : proj.kind === 'chelyabinsk_ray' || proj.kind === 'bolido_light'
                      ? '#fef08a'
                      : proj.kind === 'willamette_smoke_drop'
                        ? '#475569'
                        : proj.kind === 'barringer_thorn'
                          ? '#4ade80'
                          : '#94a3b8',
              proj.kind === 'willamette_smoke_drop' ||
                proj.kind === 'event_meteor_rain'
                ? 10
                : 5
            );
            this.projectiles.splice(i, 1);
          }
        }
      }
    }
  }

  private findTargetById(id: number): { x: number; y: number } | null {
    const enemy = this.enemies.find((e) => e.id === id);
    if (enemy) return enemy;
    if (
      this.boss &&
      this.boss.id === id &&
      this.boss.introState === 'active' &&
      !this.boss.dying &&
      this.boss.alpha > 0.35
    ) {
      return this.boss;
    }
    return null;
  }

  private findNearestHostileTarget(
    x: number,
    y: number
  ): { x: number; y: number } | null {
    let best: { x: number; y: number } | null = null;
    let bestDist = Infinity;

    for (const e of this.enemies) {
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    if (
      this.boss &&
      this.boss.introState === 'active' &&
      !this.boss.dying &&
      this.boss.alpha > 0.35
    ) {
      const d = Math.hypot(this.boss.x - x, this.boss.y - y);
      if (d < bestDist) {
        best = this.boss;
      }
    }
    return best;
  }

  private steerProjectileToward(
    proj: Projectile,
    tx: number,
    ty: number,
    turnRate: number,
    dt: number
  ): void {
    const speed = Math.hypot(proj.vx, proj.vy);
    if (speed <= 0.001) return;
    const currentAng = Math.atan2(proj.vy, proj.vx);
    const targetAng = Math.atan2(ty - proj.y, tx - proj.x);
    let diff = targetAng - currentAng;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const maxTurn = turnRate * dt;
    const newAng = currentAng + Math.max(-maxTurn, Math.min(maxTurn, diff));
    proj.vx = Math.cos(newAng) * speed;
    proj.vy = Math.sin(newAng) * speed;
    proj.angle = newAng;
  }

  private applyPierceBoost(proj: Projectile): void {
    if (!this.hasFicha('laser_perfurante')) return;
    proj.vx *= 1.2;
    proj.vy *= 1.2;
    proj.damage *= 1.2;
    this.spawnBurst(proj.x, proj.y, '#fb923c', 4);
  }

  private computeFichaHitDamage(
    baseDamage: number,
    targetX: number,
    targetY: number,
    isTargetMarked = false,
    targetCurrentHp = 0,
    allowPulsoDestruidor = false
  ): { damage: number; isPulso2x: boolean } {
    let bonus = 0;

    // Botas Propulsoras Ficha: +25% damage when hitting while walking
    if (this.hasFicha('botas_propulsoras') && Math.abs(this.player.vx) > 10) {
      bonus += 0.25;
    }

    // Feixe Acelerado Ficha: up to +25% damage based on distance from Antonio
    if (this.hasFicha('feixe_acelerado')) {
      const pCenterY = this.player.y - 26 * this.player.scale;
      const dist = Math.hypot(targetX - this.player.x, targetY - pCenterY);
      const t = Math.max(0, Math.min(1, (dist - 90) / 470));
      bonus += 0.25 * t;
    }

    // Kit de Reparo Solar Ficha: +25% damage while below 50% max HP
    if (
      this.hasFicha('kit_reparo_solar') &&
      this.player.hp < this.stats.maxHp * 0.5
    ) {
      bonus += 0.25;
    }

    const baseTotal = baseDamage * (1 + bonus);
    let totalDamage = isTargetMarked ? baseTotal * 1.25 : baseTotal;
    let isPulso2x = false;

    // Núcleo Sobrecarregado Ficha (Pulso Destruidor):
    // 20% chance per shot to deal 2x damage if target current HP > player base damage
    if (
      allowPulsoDestruidor &&
      this.hasFicha('nucleo_sobrecarregado') &&
      targetCurrentHp > this.stats.damage &&
      Math.random() < 0.2
    ) {
      totalDamage *= 2;
      isPulso2x = true;
    }

    return { damage: totalDamage, isPulso2x };
  }

  private triggerOverchargedArc(
    originX: number,
    originY: number,
    excludeId: number,
    hitWasBoss: boolean
  ): void {
    const maxRadius = 250;
    const maxRays = Math.max(1, Math.round(this.stats.chainLightningRays));
    const baseArcDamage = Math.max(0.5, this.stats.damage * 0.5);
    const canParalyze = this.hasFicha('descarga_em_cadeia');

    const visitedEnemyIds = new Set<number>();
    if (!hitWasBoss) {
      visitedEnemyIds.add(excludeId);
    }

    let curX = originX;
    let curY = originY;
    let bossStruck = hitWasBoss;
    const killIds: number[] = [];
    let arcsTriggered = 0;

    for (let step = 0; step < maxRays; step++) {
      let bestTarget: Enemy | null = null;
      let bestDist = maxRadius;

      for (const candidate of this.enemies) {
        if (visitedEnemyIds.has(candidate.id)) continue;
        if ((candidate.spawnInvulnTimer ?? 0) > 0) continue;
        const d = Math.hypot(candidate.x - curX, candidate.y - curY);
        if (d <= bestDist) {
          bestDist = d;
          bestTarget = candidate;
        }
      }

      let jumpToBoss = false;
      if (
        !bossStruck &&
        this.boss &&
        this.boss.introState === 'active' &&
        !this.boss.dying &&
        this.boss.alpha > 0.35
      ) {
        const bDist = Math.hypot(this.boss.x - curX, this.boss.y - curY);
        if (bDist <= bestDist) {
          bestDist = bDist;
          jumpToBoss = true;
        }
      }

      if (jumpToBoss && this.boss) {
        bossStruck = true;
        arcsTriggered += 1;
        const markMult = (this.boss.markedTimer ?? 0) > 0 ? 1.25 : 1;
        const arcDmg = baseArcDamage * markMult;
        this.boss.hp -= arcDmg;
        this.boss.hitFlash = 0.09;

        this.lightningArcs.push({
          x1: curX,
          y1: curY,
          x2: this.boss.x,
          y2: this.boss.y,
          life: 0.2,
          maxLife: 0.2,
        });
        this.spawnFloatingText(
          this.boss.x + (Math.random() - 0.5) * 20,
          this.boss.y - this.boss.radius - 6,
          this.formatDmg(arcDmg),
          '#67e8f9',
          14
        );
        this.spawnBurst(this.boss.x, this.boss.y, '#67e8f9', 6);
        curX = this.boss.x;
        curY = this.boss.y;
        if (this.boss.hp <= 0) {
          this.startBossDeath(false);
        }
        continue;
      }

      if (!bestTarget) break;

      visitedEnemyIds.add(bestTarget.id);
      arcsTriggered += 1;

      const markMult = (bestTarget.markedTimer ?? 0) > 0 ? 1.25 : 1;
      const arcDmg = baseArcDamage * markMult;
      bestTarget.hp -= arcDmg;
      bestTarget.hitFlash = 0.1;

      if (bestTarget.type === 'enstatito') {
        bestTarget.cloakRevealTimer = 0.2;
        bestTarget.cloakAlpha = 0.95;
      }

      if (canParalyze && bestTarget.hp > 0) {
        const wasParalyzed = (bestTarget.paralyzeTimer ?? 0) > 0;
        bestTarget.paralyzeTimer = Math.max(bestTarget.paralyzeTimer ?? 0, 0.5);
        if (!wasParalyzed) {
          this.spawnFloatingText(
            bestTarget.x,
            bestTarget.y - bestTarget.radius - 18,
            'Paralisado!',
            '#c084fc',
            11
          );
        }
      }

      this.lightningArcs.push({
        x1: curX,
        y1: curY,
        x2: bestTarget.x,
        y2: bestTarget.y,
        life: 0.2,
        maxLife: 0.2,
      });
      this.spawnFloatingText(
        bestTarget.x,
        bestTarget.y - bestTarget.radius - 4,
        this.formatDmg(arcDmg),
        '#67e8f9',
        13
      );
      this.spawnBurst(bestTarget.x, bestTarget.y, '#67e8f9', 5);

      curX = bestTarget.x;
      curY = bestTarget.y;

      if (bestTarget.hp <= 0) {
        killIds.push(bestTarget.id);
      }
    }

    if (arcsTriggered > 0) {
      soundEngine.playElectricArc();
    }

    for (const kId of killIds) {
      const idx = this.enemies.findIndex((e) => e.id === kId);
      if (idx !== -1) {
        this.destroyEnemy(idx, true, false);
      }
    }
  }

  private applyPlayerSlow(duration: number): void {
    const alreadySlowed = this.player.slowTimer > 0;
    this.player.slowTimer = Math.max(this.player.slowTimer, duration);
    this.spawnBurst(this.player.x, this.player.y - 26, '#67e8f9', 10);
    if (!alreadySlowed) {
      this.spawnFloatingText(
        this.player.x,
        this.player.y - 84,
        'Lentidão!',
        '#67e8f9',
        15
      );
    }
  }

  private applyPlayerBurn(duration: number): void {
    const alreadyBurning = this.player.burnTimer > 0;
    this.player.burnTimer = Math.max(this.player.burnTimer, duration + 0.05);
    if (!alreadyBurning) {
      this.player.burnTickAccum = 0;
      this.spawnFloatingText(
        this.player.x,
        this.player.y - 84 * this.player.scale,
        'Incineração!',
        '#fb923c',
        15
      );
    }
    this.spawnBurst(
      this.player.x,
      this.player.y - 26 * this.player.scale,
      '#f97316',
      10
    );
  }

  private applyPlayerBurnTick(): void {
    if (this.player.hp <= 0) return;
    const burnDmg = 2;
    this.player.hp = Math.max(0, this.player.hp - burnDmg);
    this.player.hitFlashTimer = 0.08;
    this.spawnBurst(
      this.player.x + (Math.random() - 0.5) * 14,
      this.player.y - 26 * this.player.scale,
      '#fb923c',
      5
    );
    this.spawnFloatingText(
      this.player.x + (Math.random() - 0.5) * 16,
      this.player.y - 60 * this.player.scale,
      `-${burnDmg}`,
      '#fb923c',
      14
    );
    if (this.player.hp <= 0) {
      this.triggerGameOver();
    }
  }

  private damagePlayer(amount: number, respectInvuln: boolean): void {
    if (respectInvuln && this.player.invulnTimer > 0) return;

    // Propulsor Aéreo / Amortecedor Aéreo Ficha: -20% damage taken when Antonio is hit in mid-air
    const reducedInAir =
      respectInvuln &&
      !this.player.onGround &&
      this.hasFicha('propulsor_aereo');
    const finalAmount = reducedInAir
      ? Math.max(1, Math.round(amount * 0.8))
      : amount;

    this.player.hp = Math.max(0, this.player.hp - finalAmount);
    if (respectInvuln) {
      this.player.invulnTimer = 0.65;
    }
    this.player.hitFlashTimer = 0.16;
    this.triggerShake(0.18, 6);
    soundEngine.playPlayerHurt();

    if (reducedInAir) {
      this.spawnBurst(
        this.player.x,
        this.player.y - 26 * this.player.scale,
        '#38bdf8',
        7
      );
    }

    this.spawnFloatingText(
      this.player.x,
      this.player.y - 64 * this.player.scale,
      reducedInAir ? `-${finalAmount} (Ar)` : `-${finalAmount}`,
      reducedInAir ? '#7dd3fc' : '#f87171',
      17
    );

    if (this.player.hp > 0 && this.hasFicha('traje_compacto')) {
      this.fireReactiveShot();
    }

    if (this.player.hp <= 0) {
      this.triggerGameOver();
    }
  }

  private fireReactiveShot(): void {
    const candidates: Array<{ id: number; x: number; y: number }> =
      this.enemies.map((e) => ({ id: e.id, x: e.x, y: e.y }));
    if (
      this.boss &&
      this.boss.introState === 'active' &&
      !this.boss.dying &&
      this.boss.alpha > 0.35
    ) {
      candidates.push({ id: this.boss.id, x: this.boss.x, y: this.boss.y });
    }

    const chosen =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)]
        : null;

    const s = this.player.scale;
    const originX = this.player.x;
    const originY = this.player.y - 28 * s;
    const angle = chosen
      ? Math.atan2(chosen.y - originY, chosen.x - originX)
      : -Math.PI / 2;
    const speed = 560 * this.stats.projectileSpeedMultiplier;
    const projSize = this.stats.projectileSizeMultiplier;

    this.projectiles.push({
      id: this.nextEntityId++,
      kind: 'reactive_shot',
      fromPlayer: true,
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 6.5 * projSize,
      damage: this.stats.damage,
      pierceLeft: 0,
      life: 2.6,
      maxLife: 2.6,
      angle,
      sizeScale: projSize,
      homingTargetId: chosen?.id,
      trail: [],
    });

    this.spawnBurst(originX, originY, '#fb923c', 6);
    soundEngine.playLaser(false);
  }

  public awardCurrentRunCoins(minimumOnDefeat = false): {
    baseCoinsEarned: number;
    coinBonusPercent: number;
    coinsEarned: number;
    totalCoins: number;
  } {
    const currentTotal = loadCoins();
    const coinBonusPercent = Math.max(
      0,
      Math.round((this.stats.coinMultiplier - 1) * 100)
    );
    if (this.coinsAwardedForRun) {
      return {
        baseCoinsEarned: 0,
        coinBonusPercent,
        coinsEarned: 0,
        totalCoins: currentTotal,
      };
    }
    this.coinsAwardedForRun = true;

    const hasProgress =
      this.kills > 0 || this.wave > 1 || this.bossesDefeated > 0;
    const baseCoinsEarned =
      hasProgress || minimumOnDefeat
        ? calculateRunCoins(this.kills, this.wave, this.bossesDefeated)
        : 0;
    const coinsEarned =
      baseCoinsEarned > 0
        ? Math.round(baseCoinsEarned * this.stats.coinMultiplier)
        : 0;

    const totalCoins = currentTotal + coinsEarned;
    if (coinsEarned > 0) {
      saveCoins(totalCoins);
      this.emitAchievements(recordAchievementCoins(totalCoins));
    }
    return { baseCoinsEarned, coinBonusPercent, coinsEarned, totalCoins };
  }

  private triggerGameOver(): void {
    const prevRecord = Number(localStorage.getItem('antonio_best_score') || '0');
    const isNewRecord = this.score > prevRecord;
    if (isNewRecord) {
      localStorage.setItem('antonio_best_score', String(this.score));
      localStorage.setItem('antonio_best_wave', String(this.wave));
    } else {
      const prevWave = Number(localStorage.getItem('antonio_best_wave') || '0');
      if (this.wave > prevWave) {
        localStorage.setItem('antonio_best_wave', String(this.wave));
      }
    }

    const { baseCoinsEarned, coinBonusPercent, coinsEarned, totalCoins } =
      this.awardCurrentRunCoins(true);
    this.emitAchievements(recordAchievementRunCompleted(totalCoins));

    if (this.onGameOver) {
      this.onGameOver({
        wave: this.wave,
        level: this.level,
        kills: this.kills,
        score: this.score,
        bossesDefeated: this.bossesDefeated,
        durationSeconds: Math.floor(this.runDuration),
        isNewRecord,
        baseCoinsEarned,
        coinBonusPercent,
        coinsEarned,
        totalCoins,
        acquiredCards: { ...this.acquiredCards },
        acquiredFichas: { ...this.acquiredFichas },
      });
    }
  }

  private spawnXpOrb(x: number, y: number, baseValue: number): void {
    this.xpOrbs.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 60,
      vy: -80 - Math.random() * 60,
      value: baseValue,
      life: 10,
    });
  }

  private updateXpOrbs(dt: number): void {
    for (let i = this.xpOrbs.length - 1; i >= 0; i--) {
      const orb = this.xpOrbs[i];
      orb.life -= dt;
      // Magnetize smoothly toward Antonio!
      const dx = this.player.x - orb.x;
      const dy = this.player.y - 28 * this.player.scale - orb.y;
      const dist = Math.hypot(dx, dy) || 1;
      const pull = 380 + (1 - Math.min(1, dist / 600)) * 320;
      orb.vx += ((dx / dist) * pull - orb.vx) * Math.min(1, dt * 7);
      orb.vy += ((dy / dist) * pull - orb.vy) * Math.min(1, dt * 7);
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;

      if (dist < 24 || orb.life <= 0) {
        this.grantXp(orb.value);
        this.xpOrbs.splice(i, 1);
      }
    }
  }

  private grantXp(baseAmount: number): void {
    const gained = Math.round(baseAmount * this.stats.xpMultiplier);
    this.xp += gained;
    if (this.tryTriggerLevelUp()) {
      if (this.onLevelUp) {
        this.onLevelUp();
      }
    }
  }

  public tryTriggerLevelUp(): boolean {
    if (this.xp < this.xpToNext) return false;
    this.xp -= this.xpToNext;
    this.level += 1;
    this.xpToNext = Math.round(this.xpToNext * 1.28 + 18);
    if (this.hasFicha('coletor_cosmico')) {
      this.triggerColetorCosmicoWave();
    }
    soundEngine.playLevelUp();
    return true;
  }

  private triggerColetorCosmicoWave(): void {
    const originX = this.player.x;
    const originY = this.player.y - 26 * this.player.scale;
    this.spawnExplosionRing(originX, originY, 320, '#38bdf8');
    this.spawnExplosionRing(originX, originY, 220, '#a855f7');
    this.spawnBurst(originX, originY, '#38bdf8', 16);

    for (const e of this.enemies) {
      const dx = e.x - originX;
      const dy = e.y - originY;
      const dist = Math.hypot(dx, dy) || 1;
      const closeness = 1 - Math.min(0.55, dist / 760);
      const upPush = 70 + 50 * closeness;
      const horizDir = Math.abs(dx) < 8 ? (e.id % 2 === 0 ? 1 : -1) : Math.sign(dx);
      const horizPush = (38 + 34 * closeness) * horizDir;
      e.x = Math.max(
        e.radius + 8,
        Math.min(this.width - e.radius - 8, e.x + horizPush)
      );
      e.y = Math.max(-42, e.y - upPush);
      e.vx += horizDir * 68;
      this.spawnBurst(e.x, e.y, '#7dd3fc', 4);
    }
  }

  private updateLightningArcs(dt: number): void {
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].life -= dt;
      if (this.lightningArcs[i].life <= 0) {
        this.lightningArcs.splice(i, 1);
      }
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.ring) {
        p.size += dt * (p.ringSpeed ?? 310);
        p.alpha = p.life / p.maxLife;
      } else {
        if (p.drag) {
          const damp = Math.exp(-p.drag * dt);
          p.vx *= damp;
          p.vy *= damp;
        }
        if (p.gravity) p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.spin) {
          p.rotation = (p.rotation ?? 0) + p.spin * dt;
        }
        p.alpha = p.life / p.maxLife;
      }
    }
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
    }
  }

  private spawnMeteorRockShards(
    e: Enemy,
    color: string,
    outlineColor: string,
    count: number
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = 95 + Math.random() * 175 + (e.radius >= 27 ? 35 : 0);
      const life = 0.42 + Math.random() * 0.28;
      this.particles.push({
        x: e.x + Math.cos(ang) * (e.radius * 0.35),
        y: e.y + Math.sin(ang) * (e.radius * 0.35),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        size: 4 + Math.random() * (e.radius * 0.22),
        color,
        outlineColor,
        alpha: 1,
        life,
        maxLife: life,
        gravity: 420,
        drag: 1.1,
        shape: 'rock',
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() < 0.5 ? 1 : -1) * (6 + Math.random() * 10),
      });
    }
  }

  private spawnMeteorDestructionEffects(e: Enemy, isCrit: boolean): void {
    const paletteMap: Record<
      EnemyType,
      { primary: string; shard: string; outline: string; spark: string }
    > = {
      condrito: {
        primary: '#f59e0b',
        shard: '#92400e',
        outline: '#451a03',
        spark: '#fde68a',
      },
      carbonaceo: {
        primary: '#64748b',
        shard: '#334155',
        outline: '#0f172a',
        spark: '#cbd5e1',
      },
      siderito: {
        primary: '#cbd5e1',
        shard: '#64748b',
        outline: '#1e293b',
        spark: '#f8fafc',
      },
      pallasito: {
        primary: '#34d399',
        shard: '#047857',
        outline: '#064e3b',
        spark: '#a7f3d0',
      },
      acondrito: {
        primary: '#fb923c',
        shard: '#c2410c',
        outline: '#431407',
        spark: '#fef08a',
      },
      cometa: {
        primary: '#67e8f9',
        shard: '#0ea5e9',
        outline: '#0c4a6e',
        spark: '#e0f2fe',
      },
      mesossiderito: {
        primary: '#cbd5e1',
        shard: '#78716c',
        outline: '#1e293b',
        spark: '#fde68a',
      },
      enstatito: {
        primary: '#a3e635',
        shard: '#4d7c0f',
        outline: '#1a2e05',
        spark: '#ecfccb',
      },
      eucrito: {
        primary: '#f97316',
        shard: '#7c2d12',
        outline: '#290d05',
        spark: '#fdba74',
      },
      diogenito: {
        primary: '#ef4444',
        shard: '#27272a',
        outline: '#09090b',
        spark: '#fca5a5',
      },
      bolido: {
        primary: '#fef08a',
        shard: '#f59e0b',
        outline: '#ffffff',
        spark: '#ffffff',
      },
    };
    const pal = paletteMap[e.type];
    const heavy = e.radius >= 27;

    // 1. Crisp expanding shockwave ring + bright core flash
    this.particles.push({
      x: e.x,
      y: e.y,
      vx: 0,
      vy: 0,
      size: Math.max(8, e.radius * 0.4),
      color: pal.primary,
      alpha: 0.92,
      life: 0.28,
      maxLife: 0.28,
      ring: true,
      ringSpeed: heavy ? 320 : 250,
      ringWidth: heavy ? 4.2 : 3.0,
    });
    this.particles.push({
      x: e.x,
      y: e.y,
      vx: 0,
      vy: 0,
      size: e.radius * 0.95,
      color: '#ffffff',
      alpha: 0.9,
      life: 0.11,
      maxLife: 0.11,
    });

    // 2. Tumbling jagged meteor rock fragments
    this.spawnMeteorRockShards(e, pal.shard, pal.outline, heavy ? 9 : 6);

    // 3. Velocity-aligned radiant sparks
    const sparkCount = heavy ? 14 : 10;
    for (let i = 0; i < sparkCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 150 + Math.random() * 240;
      const life = 0.24 + Math.random() * 0.22;
      this.particles.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.2 + Math.random() * 2.2,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? pal.spark : pal.primary,
        alpha: 1,
        life,
        maxLife: life,
        gravity: 140,
        drag: 2.4,
        shape: 'spark',
      });
    }

    // 4. Extra golden burst ring & stars when felled by a critical hit
    if (isCrit) {
      this.particles.push({
        x: e.x,
        y: e.y,
        vx: 0,
        vy: 0,
        size: Math.max(10, e.radius * 0.6),
        color: '#facc15',
        alpha: 0.95,
        life: 0.34,
        maxLife: 0.34,
        ring: true,
        ringSpeed: 380,
        ringWidth: 3.4,
      });
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2 + 0.2;
        const spd = 210 + Math.random() * 140;
        const life = 0.28 + Math.random() * 0.15;
        this.particles.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 2.8,
          color: '#facc15',
          alpha: 1,
          life,
          maxLife: life,
          drag: 2.2,
          shape: 'spark',
        });
      }
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 190;
      const life = 0.28 + Math.random() * 0.3;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.2 + Math.random() * 3.5,
        color,
        alpha: 1,
        life,
        maxLife: life,
        gravity: 220,
      });
    }
  }

  private spawnDustPuff(x: number, y: number, color: string): void {
    for (let i = 0; i < 6; i++) {
      const life = 0.22 + Math.random() * 0.16;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 2,
        vx: (Math.random() - 0.5) * 90,
        vy: -15 - Math.random() * 45,
        size: 2 + Math.random() * 2.5,
        color,
        alpha: 0.8,
        life,
        maxLife: life,
      });
    }
  }

  private spawnExplosionRing(
    x: number,
    y: number,
    _maxRadius: number,
    color: string
  ): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 16,
      color,
      alpha: 1,
      life: 0.28,
      maxLife: 0.28,
      ring: true,
    });
  }

  private spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    size: number,
    isCrit = false
  ): void {
    this.floatingTexts.push({
      id: this.nextEntityId++,
      x,
      y,
      vy: -42,
      text,
      color,
      size,
      life: 0.65,
      maxLife: 0.65,
      isCrit,
    });
  }

  private triggerShake(duration: number, intensity: number): void {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  private formatDmg(val: number): string {
    return Number.isInteger(val) ? String(val) : val.toFixed(1);
  }

  public getRenderData(isPlaying: boolean): RenderContextData {
    const canShake = this.screenShakeEnabled && this.shakeTimer > 0;
    const shakeX = canShake
      ? (Math.random() - 0.5) * 2 * this.shakeIntensity
      : 0;
    const shakeY = canShake
      ? (Math.random() - 0.5) * 2 * this.shakeIntensity
      : 0;

    let camera = {
      zoom: 1,
      angle: 0,
      focusX: this.width * 0.5,
      focusY: this.height * 0.5,
      isRoaring: false,
      roarProgress: 0,
    };

    const b = this.boss;
    if (b && b.introState === 'roaring') {
      const t = Math.min(1, b.introTimer / 0.24);
      const easeIn = 1 - Math.pow(1 - t, 3);
      const targetZoom = 1.85;
      const targetAngle = (-10 * Math.PI) / 180;
      camera = {
        zoom: 1 + (targetZoom - 1) * easeIn + Math.sin(b.introTimer * 3) * 0.025 * easeIn,
        angle: targetAngle * easeIn,
        focusX: this.width * 0.5 + (b.x - this.width * 0.5) * easeIn,
        focusY: this.height * 0.5 + (b.y - this.height * 0.5) * easeIn,
        isRoaring: true,
        roarProgress: Math.min(1, b.introTimer / 2.0),
      };
    } else if (b && b.introState === 'returning') {
      const t = Math.min(1, b.introTimer / 0.35);
      const inv = 1 - (1 - Math.pow(1 - t, 3));
      const targetZoom = 1.85;
      const targetAngle = (-10 * Math.PI) / 180;
      camera = {
        zoom: 1 + (targetZoom - 1) * inv,
        angle: targetAngle * inv,
        focusX: this.width * 0.5 + (b.x - this.width * 0.5) * inv,
        focusY: this.height * 0.5 + (b.y - this.height * 0.5) * inv,
        isRoaring: false,
        roarProgress: 0,
      };
    }

    const flashFadeWindow = this.screenFlashDuration - 0.25;
    const screenFlashAlpha =
      this.screenFlashTimer <= 0
        ? 0
        : this.screenFlashTimer > flashFadeWindow
          ? 1
          : Math.pow(this.screenFlashTimer / flashFadeWindow, 1.35);

    return {
      width: this.width,
      height: this.height,
      groundY: this.groundY,
      time: this.time,
      wave: this.wave,
      bgProgress: this.bgProgress,
      shakeX,
      shakeY,
      camera,
      baseFlashTimer: this.baseFlashTimer,
      screenFlashAlpha,
      stars: this.stars,
      player: this.player,
      drones: this.drones,
      enemies: this.enemies,
      boss: this.boss,
      shootingStar: this.shootingStar,
      projectiles: this.projectiles,
      particles: this.particles,
      xpOrbs: this.xpOrbs,
      floatingTexts: this.floatingTexts,
      lightningArcs: this.lightningArcs,
      mouseX: this.mouseX,
      controlsInverted: this.controlsInverted,
      gravityTint: this.gravityTint,
      solarStormActive: this.activeWaveEventType === 'solar_storm',
      isPlaying,
    };
  }

  private getActiveWaveEventSnapshot(): ActiveWaveEventSnapshot | null {
    if (!this.activeWaveEventType) return null;
    if (this.activeWaveEventType === 'gravity_shift') {
      const detail =
        this.activeGravityVariant === 'low'
          ? 'Baixa · Pulos mais leves'
          : this.activeGravityVariant === 'high'
            ? 'Alta · Pulos mais pesados'
            : this.gravityTint < -0.2
              ? 'Oscilando · Leve'
              : this.gravityTint > 0.2
                ? 'Oscilando · Pesada'
                : 'Oscilando · Neutra';
      return {
        type: 'gravity_shift',
        label: 'Gravidade Alterada',
        detail,
        gravityVariant: this.activeGravityVariant,
        gravityTint: this.gravityTint,
      };
    }
    if (this.activeWaveEventType === 'solar_storm') {
      return {
        type: 'solar_storm',
        label: 'Tempestade Solar',
        detail: '2x XP em todos os meteoros',
      };
    }
    if (this.activeWaveEventType === 'sandstorm') {
      return {
        type: 'sandstorm',
        label: 'Tempestade de Areia',
        detail: 'Direção invertida na onda inteira',
      };
    }
    return {
      type: 'meteor_rain',
      label: 'Chuva de Meteoros',
      detail: 'Desvie dos meteoros caindo do céu',
    };
  }

  private getWaveTimelineNodes(): WaveTimelineNode[] {
    this.ensureWavePlansUpTo(this.wave + 2);
    const offsets: Array<-2 | -1 | 0 | 1 | 2> = [-2, -1, 0, 1, 2];
    return offsets.map((offset) => {
      const targetWave = this.wave + offset;
      if (targetWave < 1) {
        return {
          wave: targetWave,
          offset,
          exists: false,
          isCurrent: false,
          isBoss: false,
          eventType: null,
          shootingStarVariant: null,
        };
      }
      const plan = this.wavePlans.get(targetWave);
      return {
        wave: targetWave,
        offset,
        exists: true,
        isCurrent: offset === 0,
        isBoss: plan?.isBoss ?? targetWave % 10 === 0,
        eventType: plan?.eventType ?? null,
        gravityVariant: plan?.gravityVariant,
        shootingStarVariant: plan?.shootingStarVariant ?? null,
        newMeteorName: this.getNewMeteorNameForWave(targetWave),
      };
    });
  }

  public getHudSnapshot(): HudSnapshot {
    const b = this.boss;
    const bossActive = b && b.introState === 'active';
    const bossIntroActive = b && b.introState !== 'active';

    return {
      hp: Math.ceil(this.player.hp),
      maxHp: this.stats.maxHp,
      xp: this.xp,
      xpToNext: this.xpToNext,
      level: this.level,
      wave: this.wave,
      kills: this.kills,
      score: this.score,
      enemiesRemaining: this.waveRemainingToSpawn + this.enemies.length,
      boss: bossActive
        ? {
            name: b.name,
            subtitle: b.subtitle,
            hp: Math.max(0, Math.ceil(b.hp)),
            maxHp: b.maxHp,
            type: b.type,
          }
        : null,
      stats: { ...this.stats },
      acquiredCards: { ...this.acquiredCards },
      acquiredFichas: { ...this.acquiredFichas },
      nextUpgradeRareBonus: this.nextUpgradeRareBonus,
      nextUpgradeEpicBonus: this.nextUpgradeEpicBonus,
      waveBannerTimer: this.waveBannerTimer,
      waveBannerDuration: this.waveBannerDuration,
      waveBannerTitle: this.waveBannerTitle,
      waveBannerSub: this.waveBannerSub,
      fichaBannerTimer: this.fichaBannerTimer,
      fichaBannerDuration: this.fichaBannerDuration,
      fichaBannerName: this.fichaBannerName,
      fichaBannerDesc: this.fichaBannerDesc,
      fichaBannerIcon: this.fichaBannerIcon,
      bossIntro: bossIntroActive
        ? {
            name: b.shortName,
            epithet: b.epithet,
            type: b.type,
            visible: b.introState === 'roaring',
          }
        : null,
      controlsInverted: this.controlsInverted,
      waveEvent: this.getActiveWaveEventSnapshot(),
      waveTimeline: this.getWaveTimelineNodes(),
    };
  }
}
