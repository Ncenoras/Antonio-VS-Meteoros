import { soundEngine } from './audio';
import { createStarfield, RenderContextData, Star } from './renderer';
import {
  applyPermanentUpgrades,
  calculateRunCoins,
  loadCoins,
  PermanentUpgradeLevels,
  saveCoins,
} from './shop';
import {
  Boss,
  BossType,
  Drone,
  Enemy,
  EnemyType,
  FloatingText,
  HudSnapshot,
  Particle,
  PlayerState,
  PlayerStats,
  Projectile,
  RunSummary,
  ShootingStar,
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
  public stars: Star[] = [];

  public wave = 1;
  public kills = 0;
  public score = 0;
  public bossesDefeated = 0;
  public level = 1;
  public xp = 0;
  public xpToNext = 50;
  public acquiredCards: Record<string, number> = {};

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
  private wavesSinceShootingStar = 0;
  private pendingShootingStarDelay: number | null = null;
  private bossBag: BossType[] = [];
  private lastBossType: BossType | null = null;

  // Camera shake & flashes
  public screenShakeEnabled = true;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private baseFlashTimer = 0;
  private coinsAwardedForRun = false;
  public rerollsUsed = 0;

  // Callbacks to React UI
  public onLevelUp?: () => void;
  public onShootingStarReward?: () => void;
  public onGameOver?: (summary: RunSummary) => void;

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
      waveHealPercent: 0,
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
    this.wave = 1;
    this.kills = 0;
    this.score = 0;
    this.bossesDefeated = 0;
    this.level = 1;
    this.xp = 0;
    this.xpToNext = 50;
    this.acquiredCards = {};
    this.mouseX = this.width * 0.5;
    this.shakeTimer = 0;
    this.baseFlashTimer = 0;
    this.coinsAwardedForRun = false;
    this.rerollsUsed = 0;
    this.wavesSinceShootingStar = 0;
    this.pendingShootingStarDelay = null;
    this.bossBag = [];
    this.lastBossType = null;
    this.startWave(1);
  }

  public getNextRerollCost(): number {
    return this.rerollsUsed === 0 ? 0 : 5 * Math.pow(2, this.rerollsUsed - 1);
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
      this.player.squashX = 0.82;
      this.player.squashY = 1.22;
      soundEngine.playJump(false);
      this.spawnDustPuff(this.player.x, this.groundY, '#94a3b8');
    } else if (this.player.airJumpsUsed < this.stats.extraAirJumps) {
      this.player.vy = -baseJumpVel * 0.92;
      this.player.airJumpsUsed += 1;
      this.player.squashX = 0.84;
      this.player.squashY = 1.2;
      soundEngine.playJump(true);
      this.spawnDustPuff(this.player.x, this.player.y - 6, '#38bdf8');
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

  public startWave(waveNum: number): void {
    this.wave = waveNum;
    if (waveNum % 10 === 0) {
      const bossIndex = Math.floor(waveNum / 10) - 1;
      if (this.bossBag.length === 0) {
        const freshBag: BossType[] = ['hoba', 'tunguska', 'chicxulub'];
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
    } else {
      this.waveRemainingToSpawn = 5 + Math.floor(waveNum * 2.1);
      this.spawnTimer = 0.45;
      this.waveBannerTimer = 2.4;
      this.waveBannerDuration = 2.4;
      this.waveBannerTitle = `Onda ${waveNum}`;
      this.waveBannerSub = this.getWaveSubtitle(waveNum);

      // Schedule a surprise Shooting Star roughly once every 3 waves
      this.wavesSinceShootingStar += 1;
      const roll = Math.random();
      const shouldSchedule =
        this.wavesSinceShootingStar >= 4 ||
        (this.wavesSinceShootingStar === 3 && roll < 0.72) ||
        (this.wavesSinceShootingStar === 2 && roll < 0.28);
      if (shouldSchedule) {
        this.wavesSinceShootingStar = 0;
        this.pendingShootingStarDelay = 2.0 + Math.random() * 4.5;
      } else {
        this.pendingShootingStarDelay = null;
      }
    }
  }

  private getWaveSubtitle(waveNum: number): string {
    if (waveNum === 5) return 'Alerta: Carbonáceos velozes avistados';
    if (waveNum === 11) return 'Alerta: Sideritos blindados entrando na órbita';
    if (waveNum === 15) return 'Alerta: Acondritos explosivos a caminho';
    if (waveNum === 21) return 'Alerta: Palasitos atiradores detectados';
    if (waveNum === 25) return 'Alerta: Cometas congelantes detectados na atmosfera';
    if (waveNum === 31) return 'Alerta: Mesossideritos divisíveis entrando em órbita';
    if (waveNum % 10 === 9) return 'Prepare-se: um Chefe se aproxima na próxima onda';
    return 'Destrua os meteoros antes que atinjam a base';
  }

  private spawnBoss(type: BossType, bossIndex: number): void {
    // Double boss HP every 10 waves
    const hp = Math.round(140 * Math.pow(2, bossIndex));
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
    };
    const meta = bossMeta[type];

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
    };
  }

  private pickEnemyTypeForWave(waveNum: number): EnemyType {
    const pool: Array<{ type: EnemyType; weight: number }> = [
      { type: 'condrito', weight: 46 },
    ];
    if (waveNum >= 5) pool.push({ type: 'carbonaceo', weight: 28 });
    if (waveNum >= 11) pool.push({ type: 'siderito', weight: 18 });
    if (waveNum >= 15) pool.push({ type: 'acondrito', weight: 16 });
    if (waveNum >= 21) pool.push({ type: 'pallasito', weight: 18 });
    if (waveNum >= 25) pool.push({ type: 'cometa', weight: 16 });
    if (waveNum >= 31) pool.push({ type: 'mesossiderito', weight: 14 });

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
    }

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
      spinSpeed: type === 'mesossiderito' ? 0 : (Math.random() - 0.5) * 1.6,
      hitFlash: 0,
      burnTimer: 0,
      burnTickAccum: 0,
      burnDps: 0,
      shootTimer: 1.2 + Math.random() * 1.2,
      wobblePhase: Math.random() * Math.PI * 2,
      expressionSeed: Math.random(),
      hitIds: new Set<number>(),
      isSplitChild: false,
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

    if (this.waveBannerTimer > 0) this.waveBannerTimer -= clampedDt;
    if (this.shakeTimer > 0) this.shakeTimer -= clampedDt;
    if (this.baseFlashTimer > 0) this.baseFlashTimer -= clampedDt;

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

    // Check wave completion
    if (
      this.waveRemainingToSpawn === 0 &&
      this.enemies.length === 0 &&
      !this.boss
    ) {
      this.waveTransitionTimer += clampedDt;
      if (this.waveTransitionTimer >= 1.1) {
        this.waveTransitionTimer = 0;
        if (this.stats.waveHealPercent > 0 && this.player.hp < this.stats.maxHp) {
          const healAmt = Math.max(
            1,
            Math.round(this.stats.maxHp * this.stats.waveHealPercent)
          );
          const actualHeal = Math.min(this.stats.maxHp - this.player.hp, healAmt);
          this.player.hp = Math.min(this.stats.maxHp, this.player.hp + healAmt);
          if (actualHeal > 0) {
            this.spawnFloatingText(
              this.player.x,
              this.player.y - 68,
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

    // Smooth recovery of squash & stretch
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);

    // Follow mouse horizontally at movement speed (does not teleport to mouse)
    const slowFactor = p.slowTimer > 0 ? 0.55 : 1;
    const moveSpeed = 340 * this.stats.moveSpeedMultiplier * slowFactor;
    const dx = this.mouseX - p.x;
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

    // Vertical physics (gravity & landing)
    if (!p.onGround) {
      p.vy += 1480 * dt;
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

    // Auto-fire upward laser
    p.fireCooldown -= dt;
    if (p.fireCooldown <= 0) {
      const interval = 0.31 / this.stats.fireRateMultiplier;
      p.fireCooldown = interval;
      p.recoilTimer = 0.09;
      this.firePlayerLaser();
    }
  }

  private firePlayerLaser(): void {
    const isCrit = Math.random() < this.stats.critChance;
    const dmg = isCrit
      ? this.stats.damage * (1 + this.stats.critBonusDamage)
      : this.stats.damage;

    const gunX = this.player.x + this.player.facing * 11;
    const gunY = this.player.y - 50;
    const speed = 700 * this.stats.projectileSpeedMultiplier;

    this.projectiles.push({
      id: this.nextEntityId++,
      kind: 'player_laser',
      fromPlayer: true,
      x: gunX,
      y: gunY,
      vx: 0,
      vy: -speed,
      radius: 7,
      damage: dmg,
      isCrit,
      pierceLeft: this.stats.pierce,
      life: 2.2,
      maxLife: 2.2,
      angle: -Math.PI / 2,
      trail: [],
    });

    soundEngine.playLaser(isCrit);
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
      const targetY = this.player.y - 66 - (i % 3) * 14;

      drone.x += (targetX - drone.x) * Math.min(1, dt * 6.5);
      drone.y += (targetY - drone.y) * Math.min(1, dt * 6.5);

      // Find nearest target (enemy or boss)
      let bestTarget: { x: number; y: number } | null = null;
      let bestDist = Infinity;

      for (const e of this.enemies) {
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
        const isCrit = Math.random() < this.stats.critChance;
        const baseDmg = Math.max(0.5, this.stats.damage * 0.5);
        const dmg = isCrit ? baseDmg * (1 + this.stats.critBonusDamage) : baseDmg;

        this.projectiles.push({
          id: this.nextEntityId++,
          kind: 'drone_laser',
          fromPlayer: true,
          x: drone.x + Math.cos(drone.angle) * 12,
          y: drone.y + Math.sin(drone.angle) * 12,
          vx: Math.cos(drone.angle) * speed,
          vy: Math.sin(drone.angle) * speed,
          radius: 5,
          damage: dmg,
          isCrit,
          pierceLeft: 0,
          life: 2.0,
          maxLife: 2.0,
          angle: drone.angle,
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
      const baseInterval = Math.max(0.45, 1.38 - this.wave * 0.036);
      this.spawnTimer = baseInterval * (0.75 + Math.random() * 0.5);
    }
  }

  private spawnShootingStar(): void {
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? -24 : this.width + 24;
    const startY = 48 + Math.random() * 80;
    const dir = fromLeft ? 1 : -1;
    const speedX = 215 + Math.random() * 55;
    const speedY = 105 + Math.random() * 35;

    this.shootingStar = {
      id: this.nextEntityId++,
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
    if (this.pendingShootingStarDelay !== null && !this.boss && !this.shootingStar) {
      this.pendingShootingStarDelay -= dt;
      if (this.pendingShootingStarDelay <= 0) {
        this.pendingShootingStarDelay = null;
        this.spawnShootingStar();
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
      this.particles.push({
        x: star.x + (Math.random() - 0.5) * 10,
        y: star.y + (Math.random() - 0.5) * 10,
        vx: -star.vx * 0.12 + (Math.random() - 0.5) * 24,
        vy: -star.vy * 0.12 + (Math.random() - 0.5) * 24,
        size: 1.8 + Math.random() * 2.2,
        color: Math.random() < 0.5 ? '#fde047' : '#fef08a',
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
    this.spawnBurst(star.x, star.y, '#facc15', 24);
    this.spawnBurst(star.x, star.y, '#fef08a', 14);
    this.spawnExplosionRing(star.x, star.y, 110, '#fde047');
    this.spawnFloatingText(star.x, star.y - 16, 'Estrela Cadente!', '#fde047', 17, true);
    soundEngine.playShootingStarHit();
    if (this.onShootingStarReward) {
      this.onShootingStarReward();
    }
  }

  private updateEnemies(dt: number): void {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hitFlash > 0) e.hitFlash -= dt;
      e.wobblePhase += dt * 3;
      if (e.type === 'mesossiderito') {
        e.rotation = Math.sin(e.wobblePhase * 0.85) * 0.14;
      } else {
        e.rotation += e.spinSpeed * dt;
      }

      // Burn DoT effect ("Efeito de incineração")
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.burnTickAccum += dt;
        if (e.burnTickAccum >= 0.5) {
          e.burnTickAccum -= 0.5;
          const tickDmg = e.burnDps * 0.5;
          e.hp -= tickDmg;
          this.spawnFloatingText(
            e.x + (Math.random() - 0.5) * 14,
            e.y - e.radius,
            this.formatDmg(tickDmg),
            '#fb923c',
            13
          );
          if (e.hp <= 0) {
            this.destroyEnemy(i, true);
            continue;
          }
        }
      }

      // Movement AI per enemy type
      const dxToPlayer = this.player.x - e.x;
      if (e.type === 'pallasito' || e.type === 'cometa') {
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
          e.shootTimer = isComet ? 2.4 : 2.25;
          const angle = Math.atan2(
            this.player.y - 24 - e.y,
            this.player.x - e.x
          );
          const spd = isComet ? 270 : 285;
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: isComet ? 'comet_ice' : 'olivine_crystal',
            fromPlayer: false,
            x: e.x,
            y: e.y + e.radius * 0.6,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            radius: isComet ? 12 : 7,
            damage: 5,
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
        // Condrito, Carbonáceo, Siderito, Mesossiderito: gently steer toward Antonio while falling
        const maxSteer =
          e.type === 'carbonaceo'
            ? 58
            : e.type === 'siderito'
              ? 36
              : e.type === 'mesossiderito'
                ? e.isSplitChild
                  ? 82
                  : 52
                : 54;
        const steer = Math.max(-maxSteer, Math.min(maxSteer, dxToPlayer * 0.35));
        e.vx += (steer - e.vx) * Math.min(1, dt * 2.0);
      }

      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.x = Math.max(e.radius + 8, Math.min(this.width - e.radius - 8, e.x));

      // Check direct collision with Antonio
      const distPlayer = Math.hypot(
        e.x - this.player.x,
        e.y - (this.player.y - 26)
      );
      if (distPlayer < e.radius + 16) {
        if (e.type === 'acondrito') {
          this.triggerAcondritoExplosion(e, true);
          this.enemies.splice(i, 1);
          continue;
        } else {
          const wasInvuln = this.player.invulnTimer > 0;
          this.damagePlayer(e.contactDamage, true);
          if (e.type === 'cometa' && !wasInvuln) {
            this.applyPlayerSlow(3.0);
          }
          this.spawnBurst(
            e.x,
            e.y,
            e.type === 'cometa' ? '#67e8f9' : '#ef4444',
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
      enemy.y - (this.player.y - 26)
    );
    if (forceHitPlayer || distToPlayer <= explosionRadius) {
      this.damagePlayer(enemy.explosionDamage ?? 30, true);
    }
  }

  private destroyEnemy(index: number, killedByPlayer: boolean): void {
    const e = this.enemies[index];
    this.enemies.splice(index, 1);

    if (e.type === 'acondrito') {
      this.triggerAcondritoExplosion(e, false);
    } else {
      const burstColor =
        e.type === 'pallasito'
          ? '#34d399'
          : e.type === 'cometa'
            ? '#67e8f9'
            : e.type === 'mesossiderito'
              ? '#cbd5e1'
              : e.type === 'siderito'
                ? '#94a3b8'
                : e.type === 'carbonaceo'
                  ? '#64748b'
                  : '#d97706';
      this.spawnBurst(e.x, e.y, burstColor, 14);
      soundEngine.playExplosion(false);
    }

    if (killedByPlayer) {
      this.kills += 1;
      this.score += e.scoreValue;
      this.spawnXpOrb(e.x, e.y, e.xpValue);

      // Mesossiderito splits into two smaller, faster meteors with half HP & damage
      if (e.type === 'mesossiderito' && !e.isSplitChild) {
        const childHp = Math.max(1, Math.round(e.maxHp * 0.5));
        const childBaseDmg = Math.max(1, Math.round(e.baseDamage * 0.5));
        const childContactDmg = Math.max(1, Math.round(e.contactDamage * 0.5));
        const childVy = Math.max(125, e.vy * 1.48);

        for (const dir of [-1, 1] as const) {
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
            spinSpeed: 0,
            hitFlash: 0.06,
            burnTimer: 0,
            burnTickAccum: 0,
            burnDps: 0,
            shootTimer: 1.5,
            wobblePhase: Math.random() * Math.PI * 2,
            expressionSeed: e.expressionSeed,
            hitIds: new Set<number>(e.hitIds),
            isSplitChild: true,
          });
        }
        this.spawnFloatingText(e.x, e.y - e.radius - 6, 'Dividiu!', '#cbd5e1', 13);
      }

      // Shrapnel ("+4 balas por estilhaço")
      if (this.stats.shrapnelCount > 0) {
        const count = this.stats.shrapnelCount;
        const speed = 520 * this.stats.projectileSpeedMultiplier;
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
            radius: 4.5,
            damage: dmg,
            pierceLeft: 0,
            life: 999,
            maxLife: 999,
            angle,
            trail: [],
          });
        }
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

      if (t >= 1) {
        b.y = b.anchorY;
        b.introState = 'roaring';
        b.introTimer = 0;
        this.triggerShake(0.45, 7);
        if (b.type === 'hoba') {
          soundEngine.playHobaRoar();
        } else if (b.type === 'tunguska') {
          soundEngine.playTunguskaRoar();
        } else {
          soundEngine.playChicxulubRoar();
        }
      }
      return;
    }

    if (b.introState !== 'active') {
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

    // Burn DoT on boss
    if (b.burnTimer > 0) {
      b.burnTimer -= dt;
      b.burnTickAccum += dt;
      if (b.burnTickAccum >= 0.5) {
        b.burnTickAccum -= 0.5;
        const tickDmg = b.burnDps * 0.5;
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
        if (
          Math.abs(b.x - this.player.x) < 62 &&
          Math.abs(b.y - (this.player.y - 26)) < 40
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
    } else {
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

      // Attack 2 / 3: Leaping Raptor Spirits OR Charging Ghost Triceratops along ground
      b.specialTimer -= dt;
      if (b.specialTimer <= 0) {
        b.specialTimer = 3.1;
        const fromLeft = Math.random() < 0.5;
        const startX = fromLeft ? -28 : this.width + 28;
        const dir = fromLeft ? 1 : -1;

        if (Math.random() < 0.5) {
          // Raptor Spirit (hops along ground at player height)
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'chicxulub_raptor',
            fromPlayer: false,
            x: startX,
            y: this.groundY - 14,
            vx: dir * 285,
            vy: -320,
            radius: 14,
            damage: 15,
            pierceLeft: 0,
            life: 6.0,
            maxLife: 6.0,
            angle: 0,
            gravity: 980,
            groundY: this.groundY - 14,
            bounceVy: -350,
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
    }
  }

  private startBossDeath(): void {
    const b = this.boss;
    if (!b || b.dying) return;
    b.hp = 0;
    b.dying = true;
    b.deathTimer = 0;
    b.deathDuration = 1.5;
    b.deathSparkAccum = 0;
    b.burnTimer = 0;
    b.alpha = 1;
    this.projectiles = this.projectiles.filter((p) => p.fromPlayer);
    this.triggerShake(0.25, 4);
    soundEngine.playBossDeathStart();
  }

  private defeatBoss(): void {
    const b = this.boss;
    if (!b) return;
    this.boss = null;
    this.bossesDefeated += 1;
    this.kills += 1;
    this.score += 1500 + this.bossesDefeated * 500;
    this.triggerShake(0.55, 13);
    soundEngine.playBossDeathExplosion();

    const color =
      b.type === 'hoba'
        ? '#38bdf8'
        : b.type === 'tunguska'
          ? '#c084fc'
          : '#f59e0b';
    this.spawnBurst(b.x, b.y, color, 38);
    this.spawnBurst(b.x, b.y, '#ffffff', 28);
    this.spawnBurst(b.x, b.y, '#fef08a', 20);
    this.spawnExplosionRing(b.x, b.y, 160, '#ffffff');
    this.spawnExplosionRing(b.x, b.y, 130, color);

    // Shower XP orbs
    for (let i = 0; i < 10; i++) {
      this.spawnXpOrb(
        b.x + (Math.random() - 0.5) * 80,
        b.y + (Math.random() - 0.5) * 60,
        16
      );
    }

    // Clear boss projectiles so player isn't hit right after victory
    this.projectiles = this.projectiles.filter((p) => p.fromPlayer);
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.life -= dt;
      if (proj.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (proj.gravity) {
        proj.vy += proj.gravity * dt;
      }

      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;

      // Bouncing ground creatures (Raptor spirits)
      if (proj.groundY !== undefined && proj.y >= proj.groundY) {
        proj.y = proj.groundY;
        proj.vy = proj.bounceVy ?? -320;
      }

      if (
        proj.x < -80 ||
        proj.x > this.width + 80 ||
        proj.y < -80 ||
        proj.y > this.height + 80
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
            } else {
              this.projectiles.splice(i, 1);
              continue;
            }
          }
        }

        // Check enemy hits
        for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
          const e = this.enemies[ei];
          if (e.hitIds.has(proj.id)) continue;

          const dist = Math.hypot(proj.x - e.x, proj.y - e.y);
          if (dist < proj.radius + e.radius) {
            e.hitIds.add(proj.id);
            e.hp -= proj.damage;
            e.hitFlash = 0.08;

            if (this.stats.burnStacks > 0) {
              e.burnTimer = 4.0;
              e.burnDps = this.stats.damage * 0.5 * this.stats.burnStacks;
            }

            this.spawnFloatingText(
              e.x + (Math.random() - 0.5) * 16,
              e.y - e.radius - 4,
              proj.isCrit
                ? `${this.formatDmg(proj.damage)}!`
                : this.formatDmg(proj.damage),
              proj.isCrit ? '#facc15' : '#f8fafc',
              proj.isCrit ? 18 : 14,
              proj.isCrit
            );
            this.spawnBurst(
              proj.x,
              proj.y,
              proj.isCrit ? '#facc15' : '#38bdf8',
              4
            );
            soundEngine.playHit(proj.isCrit);

            if (e.hp <= 0) {
              this.destroyEnemy(ei, true);
            }

            if (proj.pierceLeft > 0) {
              proj.pierceLeft -= 1;
            } else {
              this.projectiles.splice(i, 1);
              removed = true;
              break;
            }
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
              : Math.hypot(proj.x - b.x, proj.y - b.y) < proj.radius + b.radius;
          if (hitBoss) {
            b.hitIds.add(proj.id);
            b.hp -= proj.damage;
            b.hitFlash = 0.07;

            if (this.stats.burnStacks > 0) {
              b.burnTimer = 4.0;
              b.burnDps = this.stats.damage * 0.5 * this.stats.burnStacks;
            }

            this.spawnFloatingText(
              proj.x,
              proj.y - 10,
              proj.isCrit
                ? `${this.formatDmg(proj.damage)}!`
                : this.formatDmg(proj.damage),
              proj.isCrit ? '#facc15' : '#e2e8f0',
              proj.isCrit ? 18 : 14,
              proj.isCrit
            );
            this.spawnBurst(
              proj.x,
              proj.y,
              proj.isCrit ? '#facc15' : '#38bdf8',
              4
            );
            soundEngine.playHit(proj.isCrit);

            if (b.hp <= 0) {
              this.startBossDeath();
            }

            if (proj.pierceLeft > 0) {
              proj.pierceLeft -= 1;
            } else {
              this.projectiles.splice(i, 1);
            }
          }
        }
      } else {
        // Enemy / Boss projectile vs Antonio
        const playerCenterY = this.player.y - 26;
        const dist = Math.hypot(proj.x - this.player.x, proj.y - playerCenterY);
        if (dist < proj.radius + 14) {
          const wasInvuln = this.player.invulnTimer > 0;
          this.damagePlayer(proj.damage, true);
          if (proj.kind === 'comet_ice' && !wasInvuln) {
            this.applyPlayerSlow(3.0);
          }
          this.spawnBurst(
            proj.x,
            proj.y,
            proj.kind === 'comet_ice' ? '#67e8f9' : '#ef4444',
            8
          );
          this.projectiles.splice(i, 1);
        } else if (
          proj.kind === 'olivine_crystal' ||
          proj.kind === 'comet_ice' ||
          proj.kind === 'tunguska_orb' ||
          proj.kind === 'chicxulub_trex'
        ) {
          if (proj.y >= this.groundY) {
            this.spawnBurst(
              proj.x,
              this.groundY,
              proj.kind === 'comet_ice' ? '#67e8f9' : '#94a3b8',
              5
            );
            this.projectiles.splice(i, 1);
          }
        }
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

  private damagePlayer(amount: number, respectInvuln: boolean): void {
    if (respectInvuln && this.player.invulnTimer > 0) return;

    this.player.hp = Math.max(0, this.player.hp - amount);
    if (respectInvuln) {
      this.player.invulnTimer = 0.65;
    }
    this.player.hitFlashTimer = 0.16;
    this.triggerShake(0.18, 6);
    soundEngine.playPlayerHurt();

    this.spawnFloatingText(
      this.player.x,
      this.player.y - 64,
      `-${amount}`,
      '#f87171',
      17
    );

    if (this.player.hp <= 0) {
      this.triggerGameOver();
    }
  }

  public awardCurrentRunCoins(minimumOnDefeat = false): {
    coinsEarned: number;
    totalCoins: number;
  } {
    const currentTotal = loadCoins();
    if (this.coinsAwardedForRun) {
      return { coinsEarned: 0, totalCoins: currentTotal };
    }
    this.coinsAwardedForRun = true;

    const hasProgress =
      this.kills > 0 || this.wave > 1 || this.bossesDefeated > 0;
    const coinsEarned =
      hasProgress || minimumOnDefeat
        ? calculateRunCoins(this.kills, this.wave, this.bossesDefeated)
        : 0;

    const totalCoins = currentTotal + coinsEarned;
    if (coinsEarned > 0) {
      saveCoins(totalCoins);
    }
    return { coinsEarned, totalCoins };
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

    const { coinsEarned, totalCoins } = this.awardCurrentRunCoins(true);

    if (this.onGameOver) {
      this.onGameOver({
        wave: this.wave,
        level: this.level,
        kills: this.kills,
        score: this.score,
        bossesDefeated: this.bossesDefeated,
        durationSeconds: Math.floor(this.runDuration),
        isNewRecord,
        coinsEarned,
        totalCoins,
        acquiredCards: { ...this.acquiredCards },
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
      const dy = this.player.y - 28 - orb.y;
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
    if (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.xpToNext = Math.round(this.xpToNext * 1.28 + 18);
      soundEngine.playLevelUp();
      if (this.onLevelUp) {
        this.onLevelUp();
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
        p.size += dt * 310;
        p.alpha = p.life / p.maxLife;
      } else {
        if (p.gravity) p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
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

    return {
      width: this.width,
      height: this.height,
      groundY: this.groundY,
      time: this.time,
      shakeX,
      shakeY,
      camera,
      baseFlashTimer: this.baseFlashTimer,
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
      mouseX: this.mouseX,
      isPlaying,
    };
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
      waveBannerTimer: this.waveBannerTimer,
      waveBannerDuration: this.waveBannerDuration,
      waveBannerTitle: this.waveBannerTitle,
      waveBannerSub: this.waveBannerSub,
      bossIntro: bossIntroActive
        ? {
            name: b.shortName,
            epithet: b.epithet,
            type: b.type,
            visible: b.introState === 'roaring',
          }
        : null,
    };
  }
}
