import {
  Boss,
  BossType,
  Drone,
  Enemy,
  EnemyType,
  FloatingText,
  Particle,
  PlayerState,
  Projectile,
  ShootingStar,
  XpOrb,
} from './types';

export interface Star {
  x: number;
  y: number;
  size: number;
  twinkleOffset: number;
  speed: number;
  alpha: number;
}

export interface CameraRenderState {
  zoom: number;
  angle: number;
  focusX: number;
  focusY: number;
  isRoaring: boolean;
  roarProgress: number;
}

export interface RenderContextData {
  width: number;
  height: number;
  groundY: number;
  time: number;
  shakeX: number;
  shakeY: number;
  camera: CameraRenderState;
  baseFlashTimer: number;
  stars: Star[];
  player: PlayerState;
  drones: Drone[];
  enemies: Enemy[];
  boss: Boss | null;
  shootingStar: ShootingStar | null;
  projectiles: Projectile[];
  particles: Particle[];
  xpOrbs: XpOrb[];
  floatingTexts: FloatingText[];
  mouseX: number;
  isPlaying: boolean;
}

export function createStarfield(width: number, height: number): Star[] {
  const stars: Star[] = [];
  const count = 95;
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * (height * 0.85),
      size: 0.9 + Math.random() * 2.1,
      twinkleOffset: Math.random() * Math.PI * 2,
      speed: 4 + Math.random() * 14,
      alpha: 0.3 + Math.random() * 0.65,
    });
  }
  return stars;
}

export function renderTitleScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  stars: Star[]
): void {
  const groundY = height - Math.max(84, Math.floor(height * 0.13));

  // 1. Deep space sky transitioning into rich purple nebula near bottom
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, '#05060f');
  skyGrad.addColorStop(0.45, '#0e0b22');
  skyGrad.addColorStop(0.78, '#281349');
  skyGrad.addColorStop(1, '#4c1d7a');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Layered glowing purple/violet space nebula clouds in the lower section
  const nebulaBlobs = [
    {
      x: width * 0.18 + Math.sin(time * 0.18) * 28,
      y: groundY - 58,
      r: Math.max(240, width * 0.3),
      color1: 'rgba(147, 51, 234, 0.34)',
      color2: 'rgba(88, 28, 135, 0)',
    },
    {
      x: width * 0.52 + Math.cos(time * 0.14) * 36,
      y: groundY - 72,
      r: Math.max(280, width * 0.36),
      color1: 'rgba(192, 38, 211, 0.26)',
      color2: 'rgba(107, 33, 168, 0)',
    },
    {
      x: width * 0.84 + Math.sin(time * 0.2 + 1.5) * 26,
      y: groundY - 48,
      r: Math.max(230, width * 0.28),
      color1: 'rgba(126, 34, 206, 0.38)',
      color2: 'rgba(59, 7, 100, 0)',
    },
  ];

  for (const blob of nebulaBlobs) {
    const grad = ctx.createRadialGradient(
      blob.x,
      blob.y,
      blob.r * 0.08,
      blob.x,
      blob.y,
      blob.r
    );
    grad.addColorStop(0, blob.color1);
    grad.addColorStop(1, blob.color2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, groundY);
  }

  // Soft purple cosmic horizon mist right behind the ground line
  const horizonBand = ctx.createLinearGradient(0, groundY - 120, 0, groundY);
  horizonBand.addColorStop(0, 'rgba(168, 85, 247, 0)');
  horizonBand.addColorStop(0.65, 'rgba(168, 85, 247, 0.22)');
  horizonBand.addColorStop(1, 'rgba(216, 180, 254, 0.35)');
  ctx.fillStyle = horizonBand;
  ctx.fillRect(0, groundY - 120, width, 120);

  // 3. Twinkling stars across the sky
  for (const s of stars) {
    if (s.y > groundY - 6) continue;
    const twinkle = 0.45 + 0.55 * Math.sin(time * 2.2 + s.twinkleOffset);
    ctx.fillStyle = `rgba(241, 245, 249, ${(s.alpha * twinkle).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Pure black flat ground plane
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, groundY, width, height - groundY);

  // 5. Pure black Antonio silhouette running infinitely left-to-right
  const runSpeed = 190;
  const runnerX = ((time * runSpeed) % (width + 120)) - 60;
  drawBlackRunnerAntonio(ctx, runnerX, groundY, time);
}

function drawBlackRunnerAntonio(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  time: number
): void {
  const walkCycle = time * 13;
  const legA = Math.sin(walkCycle) * 11;
  const legB = Math.sin(walkCycle + Math.PI) * 11;
  const bob = Math.abs(Math.cos(walkCycle)) * -3.5;

  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#000000';
  ctx.strokeStyle = '#000000';

  // Flowing scarf silhouette trailing behind
  const wave1 = Math.sin(time * 11) * 5;
  const wave2 = Math.cos(time * 9) * 6;
  ctx.beginPath();
  ctx.moveTo(-4, -32 + bob);
  ctx.quadraticCurveTo(-20, -32 + wave1 + bob, -34, -24 + wave2 + bob);
  ctx.lineTo(-30, -17 + wave2 + bob);
  ctx.quadraticCurveTo(-16, -23 + wave1 + bob, -4, -25 + bob);
  ctx.closePath();
  ctx.fill();

  // Back leg
  ctx.save();
  ctx.translate(-3, -15 + bob);
  ctx.rotate((legB * Math.PI) / 48);
  ctx.beginPath();
  ctx.roundRect(-3.5, 0, 7, 16, 3);
  ctx.roundRect(-3.5, 12, 10, 5, 2.5);
  ctx.fill();
  ctx.restore();

  // Front leg
  ctx.save();
  ctx.translate(3, -15 + bob);
  ctx.rotate((legA * Math.PI) / 48);
  ctx.beginPath();
  ctx.roundRect(-3.5, 0, 7, 16, 3);
  ctx.roundRect(-3.5, 12, 10, 5, 2.5);
  ctx.fill();
  ctx.restore();

  // Torso leaning slightly forward in run
  ctx.save();
  ctx.rotate(0.1);
  ctx.beginPath();
  ctx.roundRect(-10, -35 + bob, 20, 22, 6);
  ctx.fill();

  // Head
  ctx.beginPath();
  ctx.arc(1, -46 + bob, 11.5, 0, Math.PI * 2);
  ctx.fill();

  // Spiky hair silhouette
  ctx.beginPath();
  ctx.moveTo(-10, -49 + bob);
  ctx.lineTo(-14, -56 + bob);
  ctx.lineTo(-5, -55 + bob);
  ctx.lineTo(-2, -62 + bob);
  ctx.lineTo(5, -56 + bob);
  ctx.lineTo(13, -54 + bob);
  ctx.lineTo(10, -45 + bob);
  ctx.closePath();
  ctx.fill();

  // Laser cannon held forward/upward
  ctx.beginPath();
  ctx.roundRect(7, -34 + bob, 9, 8, 3);
  ctx.roundRect(11, -47 + bob, 9, 20, 3);
  ctx.fillRect(12.5, -52 + bob, 6, 6);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  data: RenderContextData
): void {
  const { width, height, groundY, time, shakeX, shakeY, camera } = data;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Camera Zoom & Tilt Transform (used during boss roar intro)
  ctx.translate(width * 0.5, height * 0.5);
  if (camera.angle !== 0) {
    ctx.rotate(camera.angle);
  }
  if (camera.zoom !== 1) {
    ctx.scale(camera.zoom, camera.zoom);
  }
  ctx.translate(-camera.focusX, -camera.focusY);

  // 1. Sky gradient backdrop (extended wide so -30deg camera tilt never clips corners)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, '#070b17');
  skyGrad.addColorStop(0.55, '#0f1830');
  skyGrad.addColorStop(1, '#1a2749');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-width, -height, width * 3, height * 3);

  // Subtle cosmic horizon glow
  const horizonGlow = ctx.createRadialGradient(
    width * 0.5,
    groundY,
    40,
    width * 0.5,
    groundY,
    width * 0.65
  );
  horizonGlow.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
  horizonGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(-width, -height, width * 3, height + groundY);

  // 2. Twinkling stars
  for (const s of data.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * 2.4 + s.twinkleOffset);
    ctx.fillStyle = `rgba(226, 232, 240, ${(s.alpha * twinkle).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant silhouettes (observatory hills)
  drawDistantHills(ctx, width, groundY);

  // 3. XP Orbs
  for (const orb of data.xpOrbs) {
    ctx.save();
    const pulse = 1 + 0.18 * Math.sin(time * 8 + orb.x);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, 8 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(orb.x - 1, orb.y - 1, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Ground / Base Platform
  drawBaseGround(ctx, width, height, groundY, time, data.baseFlashTimer);

  // 5. Mouse target guide on ground
  if (data.isPlaying) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(data.mouseX - 8, groundY + 4);
    ctx.lineTo(data.mouseX + 8, groundY + 4);
    ctx.stroke();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.7)';
    ctx.beginPath();
    ctx.arc(data.mouseX, groundY + 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 6. Boss (behind player projectiles, with rich animations)
  if (data.boss) {
    if (camera.isRoaring) {
      // Echoing sonic roar shockwave rings radiating from the frozen boss
      const ringColor =
        data.boss.type === 'hoba'
          ? '148, 163, 184'
          : data.boss.type === 'tunguska'
            ? '192, 132, 252'
            : '245, 158, 11';
      for (let i = 0; i < 3; i++) {
        const waveCycle = (camera.roarProgress * 2.1 + i * 0.33) % 1;
        const ringRadius = data.boss.radius * (0.9 + waveCycle * 2.9);
        const alpha = (1 - waveCycle) * 0.55;
        ctx.save();
        ctx.strokeStyle = `rgba(${ringColor}, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 3.5 * (1 - waveCycle * 0.5);
        ctx.beginPath();
        ctx.arc(data.boss.x, data.boss.y, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawBoss(ctx, data.boss, data.player, time);
  }

  // 6.5 Shooting Star (bonus golden passive reward)
  if (data.shootingStar) {
    drawShootingStar(ctx, data.shootingStar, time);
  }

  // 7. Meteor Enemies
  for (const enemy of data.enemies) {
    drawEnemy(ctx, enemy, data.player, time);
  }

  // 8. Projectiles
  for (const proj of data.projectiles) {
    drawProjectile(ctx, proj, time);
  }

  // 9. Drones ("Robôzinhos")
  for (const drone of data.drones) {
    drawDrone(ctx, drone, time);
  }

  // 10. Player (Antonio)
  drawAntonio(ctx, data.player, time);

  // 11. Particles
  for (const p of data.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    if (p.ring) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 12. Floating Damage / XP Numbers
  for (const ft of data.floatingTexts) {
    const progress = 1 - ft.life / ft.maxLife;
    const alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = `${ft.isCrit ? '800' : '700'} ${ft.size}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(7, 11, 23, 0.85)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();

  // Dramatic vignette framing during boss roar zoom
  if (camera.isRoaring) {
    ctx.save();
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.28,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    vig.addColorStop(0, 'rgba(5, 6, 15, 0)');
    vig.addColorStop(1, 'rgba(5, 6, 15, 0.72)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

function drawDistantHills(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number
): void {
  ctx.save();
  ctx.fillStyle = '#0c1326';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(0, groundY - 42);
  ctx.quadraticCurveTo(width * 0.18, groundY - 82, width * 0.36, groundY - 38);
  ctx.quadraticCurveTo(width * 0.56, groundY - 6, width * 0.74, groundY - 64);
  ctx.quadraticCurveTo(width * 0.88, groundY - 94, width, groundY - 46);
  ctx.lineTo(width, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBaseGround(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number,
  time: number,
  baseFlashTimer: number
): void {
  ctx.save();
  // Planetary crust
  const groundGrad = ctx.createLinearGradient(0, groundY, 0, height);
  groundGrad.addColorStop(0, '#1e293b');
  groundGrad.addColorStop(0.25, '#0f172a');
  groundGrad.addColorStop(1, '#060a14');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(-width, groundY, width * 3, height * 2);

  // Energy barrier line across the base
  const isDamaged = baseFlashTimer > 0;
  const barrierColor = isDamaged
    ? `rgba(239, 68, 68, ${0.5 + 0.5 * Math.sin(time * 40)})`
    : 'rgba(56, 189, 248, 0.65)';

  ctx.strokeStyle = barrierColor;
  ctx.lineWidth = isDamaged ? 4 : 2.5;
  ctx.beginPath();
  ctx.moveTo(-width, groundY);
  ctx.lineTo(width * 2, groundY);
  ctx.stroke();

  // Subtle base tech segments
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 24; x < width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, groundY + 6);
    ctx.lineTo(x + 28, groundY + 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAntonio(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  time: number
): void {
  const { x, y, facing, squashX, squashY, walkCycle, recoilTimer, hitFlashTimer } =
    player;

  // Flicker slightly during invulnerability frames
  if (player.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0 && hitFlashTimer <= 0) {
    ctx.save();
    ctx.globalAlpha = 0.55;
  } else {
    ctx.save();
  }

  // Shadow on ground if near ground
  ctx.translate(x, y);
  ctx.scale(squashX, squashY);

  // Frost slow indicator around Antonio when chilled by Cometa
  if (player.slowTimer > 0) {
    ctx.save();
    const frostAlpha = 0.25 + 0.12 * Math.sin(time * 10);
    ctx.fillStyle = `rgba(103, 232, 249, ${frostAlpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(0, -18, 22, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(165, 243, 252, 0.78)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const a = time * 3.5 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 18;
      const sy = -14 + Math.sin(a * 1.5) * 10;
      ctx.beginPath();
      ctx.moveTo(sx - 3, sy);
      ctx.lineTo(sx + 3, sy);
      ctx.moveTo(sx, sy - 3);
      ctx.lineTo(sx, sy + 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  const isMoving = Math.abs(player.vx) > 25 && player.onGround;
  const legSwing = isMoving ? Math.sin(walkCycle) * 7 : player.onGround ? 0 : 4;
  const bodyBob = isMoving ? Math.abs(Math.cos(walkCycle)) * -2.2 : 0;

  // Flowing scarf behind Antonio
  ctx.save();
  const scarfDir = -facing;
  const wave1 = Math.sin(time * 10 + player.scarfWave) * 4;
  const wave2 = Math.cos(time * 8 + player.scarfWave) * 5;
  ctx.fillStyle = hitFlashTimer > 0 ? '#ffffff' : '#f97316';
  ctx.beginPath();
  ctx.moveTo(facing * -4, -30 + bodyBob);
  ctx.quadraticCurveTo(
    scarfDir * 14,
    -29 + wave1 + bodyBob,
    scarfDir * 24,
    -23 + wave2 + bodyBob
  );
  ctx.lineTo(scarfDir * 21, -17 + wave2 + bodyBob);
  ctx.quadraticCurveTo(scarfDir * 10, -21 + wave1 + bodyBob, facing * -3, -24 + bodyBob);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Legs
  ctx.fillStyle = hitFlashTimer > 0 ? '#ffffff' : '#1e293b';
  // Back leg
  ctx.beginPath();
  ctx.roundRect(-7 - legSwing * 0.5, -15, 6, 15, 3);
  ctx.fill();
  // Front leg
  ctx.beginPath();
  ctx.roundRect(1 + legSwing * 0.5, -15, 6, 15, 3);
  ctx.fill();

  // Boots
  ctx.fillStyle = hitFlashTimer > 0 ? '#ffffff' : '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(-8 - legSwing * 0.5, -5, 8, 5, 2);
  ctx.roundRect(0 + legSwing * 0.5, -5, 8, 5, 2);
  ctx.fill();

  // Torso (Space cadet jacket)
  ctx.fillStyle = hitFlashTimer > 0 ? '#ffffff' : '#2563eb';
  ctx.beginPath();
  ctx.roundRect(-10, -33 + bodyBob, 20, 20, 6);
  ctx.fill();

  // Jacket stripe
  ctx.fillStyle = hitFlashTimer > 0 ? '#ffffff' : '#60a5fa';
  ctx.fillRect(-3, -32 + bodyBob, 6, 18);

  // Scarf collar
  ctx.fillStyle = hitFlashTimer > 0 ? '#ffffff' : '#fb923c';
  ctx.beginPath();
  ctx.roundRect(-9, -35 + bodyBob, 18, 6, 3);
  ctx.fill();

  // Head
  ctx.fillStyle = hitFlashTimer > 0 ? '#ffffff' : '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, -44 + bodyBob, 11, 0, Math.PI * 2);
  ctx.fill();

  // Spiky Hair (symmetric cap + mirrored spikes so facing left/right never turns bald)
  ctx.fillStyle = hitFlashTimer > 0 ? '#ffffff' : '#1e1b4b';
  ctx.save();
  ctx.scale(facing, 1);
  // Base hair cap across upper scalp
  ctx.beginPath();
  ctx.arc(0, -46 + bodyBob, 11.6, Math.PI * 0.94, Math.PI * 2.06);
  ctx.closePath();
  ctx.fill();

  // Distinct spiky tufts & side tuft
  ctx.beginPath();
  ctx.moveTo(-11.5, -47 + bodyBob);
  ctx.lineTo(-13.5, -55 + bodyBob);
  ctx.lineTo(-6.5, -54 + bodyBob);
  ctx.lineTo(-4, -62 + bodyBob);
  ctx.lineTo(2, -56 + bodyBob);
  ctx.lineTo(8, -61 + bodyBob);
  ctx.lineTo(10, -53 + bodyBob);
  ctx.lineTo(13, -52 + bodyBob);
  ctx.lineTo(10.8, -46 + bodyBob);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Goggles / Visor on forehead + expressive eyes looking up toward sky/movement
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(-9, -52 + bodyBob, 18, 5, 2.5);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(-7, -51 + bodyBob, 6, 3, 1.5);
  ctx.roundRect(1, -51 + bodyBob, 6, 3, 1.5);
  ctx.fill();

  // Eyes (focused upward at meteors!)
  const eyeOffsetX = facing * 2.5;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-3.5 + eyeOffsetX, -42 + bodyBob, 1.7, 0, Math.PI * 2);
  ctx.arc(3.5 + eyeOffsetX, -42 + bodyBob, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Determined smile
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(eyeOffsetX, -38.5 + bodyBob, 2.6, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Laser Cannon (aimed straight UP!)
  const recoilY = recoilTimer > 0 ? Math.min(5, recoilTimer * 45) : 0;
  const gunX = facing * 11;
  const gunY = -30 + bodyBob + recoilY;

  // Arm holding gun
  ctx.fillStyle = hitFlashTimer > 0 ? '#ffffff' : '#1d4ed8';
  ctx.beginPath();
  ctx.roundRect(gunX - 4, -29 + bodyBob, 8, 9, 4);
  ctx.fill();

  // Gun body
  ctx.fillStyle = hitFlashTimer > 0 ? '#ffffff' : '#cbd5e1';
  ctx.beginPath();
  ctx.roundRect(gunX - 4.5, gunY - 18, 9, 20, 3);
  ctx.fill();

  // Energy core on laser gun
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(gunX - 2, gunY - 14, 4, 9);

  // Barrel tip
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(gunX - 3, gunY - 22, 6, 5);

  // Muzzle flash
  if (recoilTimer > 0.04) {
    ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
    ctx.beginPath();
    ctx.arc(gunX, gunY - 24, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawDrone(
  ctx: CanvasRenderingContext2D,
  drone: Drone,
  time: number
): void {
  ctx.save();
  ctx.translate(drone.x, drone.y + Math.sin(time * 5 + drone.bobPhase) * 3.5);

  // Hover thruster glow
  ctx.fillStyle = 'rgba(168, 85, 247, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 6, 3 + Math.sin(time * 24) * 1.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Antenna
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, -16);
  ctx.stroke();
  ctx.fillStyle = '#c084fc';
  ctx.beginPath();
  ctx.arc(0, -17, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Robot body
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-11, -10, 22, 18, 7);
  ctx.fill();
  ctx.stroke();

  // Visor screen
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(-7, -6, 14, 7, 3);
  ctx.fill();

  // Glowing digital eyes
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(-3, -2.5, 1.8, 0, Math.PI * 2);
  ctx.arc(3, -2.5, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Rotating turret barrel
  ctx.save();
  ctx.rotate(drone.angle);
  const kick = drone.recoil > 0 ? -3 : 0;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(6 + kick, -2.2, 9, 4.4);
  ctx.restore();

  ctx.restore();
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  enemy: Enemy,
  player: PlayerState,
  time: number
): void {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);

  // Burn flames aura if ignited
  if (enemy.burnTimer > 0) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const angle = time * 6 + i * (Math.PI / 2);
      const fx = Math.cos(angle) * (enemy.radius * 0.7);
      const fy = Math.sin(angle) * (enemy.radius * 0.7) - 5;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(249, 115, 22, 0.7)' : 'rgba(250, 204, 21, 0.75)';
      ctx.beginPath();
      ctx.arc(fx, fy, 4.5 + Math.sin(time * 18 + i) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Atmospheric reentry trail
  ctx.save();
  const trailAlpha = enemy.type === 'carbonaceo' ? 0.45 : enemy.type === 'cometa' ? 0.4 : 0.25;
  ctx.fillStyle =
    enemy.type === 'acondrito'
      ? `rgba(249, 115, 22, ${trailAlpha})`
      : enemy.type === 'pallasito'
        ? `rgba(16, 185, 129, ${trailAlpha})`
        : enemy.type === 'cometa'
          ? `rgba(103, 232, 249, ${trailAlpha})`
          : enemy.type === 'mesossiderito'
            ? `rgba(148, 163, 184, ${trailAlpha})`
            : `rgba(251, 146, 60, ${trailAlpha * 0.8})`;
  ctx.beginPath();
  ctx.moveTo(-enemy.radius * 0.72, 0);
  ctx.lineTo(0, -enemy.radius * (enemy.type === 'cometa' ? 2.35 : 1.85));
  ctx.lineTo(enemy.radius * 0.72, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Meteor Body (rotates subtly, face stays upright or tilted slightly so expressions are clear!)
  ctx.save();
  ctx.rotate(enemy.rotation);

  const r = enemy.radius;
  const flash = enemy.hitFlash > 0;

  if (enemy.type === 'condrito') {
    // Stony brown-gray chondrite
    ctx.fillStyle = flash ? '#ffffff' : '#785a46';
    ctx.strokeStyle = flash ? '#ffffff' : '#4a3528';
    ctx.lineWidth = 2.5;
    drawPolygonMeteor(ctx, r, 9, 0.14);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      ctx.fillStyle = '#5c4333';
      ctx.beginPath();
      ctx.arc(-r * 0.4, -r * 0.35, r * 0.2, 0, Math.PI * 2);
      ctx.arc(r * 0.42, r * 0.28, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (enemy.type === 'carbonaceo') {
    // Sleek fast dark carbon meteor
    ctx.fillStyle = flash ? '#ffffff' : '#334155';
    ctx.strokeStyle = flash ? '#ffffff' : '#0f172a';
    ctx.lineWidth = 2;
    drawPolygonMeteor(ctx, r, 7, 0.18);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.2, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (enemy.type === 'siderito') {
    // Heavy metallic iron meteor
    ctx.fillStyle = flash ? '#ffffff' : '#64748b';
    ctx.strokeStyle = flash ? '#ffffff' : '#cbd5e1';
    ctx.lineWidth = 3;
    drawPolygonMeteor(ctx, r, 8, 0.1);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      // Metallic sheen & rivets
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(-r * 0.35, -r * 0.35, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#334155';
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (enemy.type === 'pallasito') {
    // Rocky shell with glowing emerald olivine crystals protruding
    ctx.fillStyle = flash ? '#ffffff' : '#57534e';
    ctx.strokeStyle = flash ? '#ffffff' : '#292524';
    ctx.lineWidth = 2.5;
    drawPolygonMeteor(ctx, r, 9, 0.12);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      // Olivine crystal shards
      ctx.fillStyle = '#10b981';
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 1.2;
      const crystalAngles = [-2.2, -0.9, 0.4, 2.4];
      for (const a of crystalAngles) {
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(r * 0.7, -4);
        ctx.lineTo(r * 1.28, 0);
        ctx.lineTo(r * 0.7, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (enemy.type === 'acondrito') {
    // Volatile cracked lava-crimson achondrite
    const pulse = 1 + 0.06 * Math.sin(time * 16 + enemy.wobblePhase);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = flash ? '#ffffff' : '#451a1a';
    ctx.strokeStyle = flash ? '#ffffff' : '#f97316';
    ctx.lineWidth = 2.8;
    drawPolygonMeteor(ctx, r, 10, 0.15);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      // Glowing magma cracks
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.3);
      ctx.lineTo(-r * 0.15, 0);
      ctx.lineTo(-r * 0.4, r * 0.65);
      ctx.moveTo(r * 0.65, -r * 0.45);
      ctx.lineTo(r * 0.2, 0.1);
      ctx.lineTo(r * 0.55, r * 0.55);
      ctx.stroke();
    }
  } else if (enemy.type === 'cometa') {
    // Frosty icy comet body with translucent crystal core & ice spikes
    const iceGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 2, 0, 0, r * 1.15);
    if (flash) {
      iceGrad.addColorStop(0, '#ffffff');
      iceGrad.addColorStop(1, '#ffffff');
    } else {
      iceGrad.addColorStop(0, '#e0f2fe');
      iceGrad.addColorStop(0.55, '#38bdf8');
      iceGrad.addColorStop(1, '#0284c7');
    }

    ctx.fillStyle = iceGrad;
    ctx.strokeStyle = flash ? '#ffffff' : '#bae6fd';
    ctx.lineWidth = 2.4;
    drawPolygonMeteor(ctx, r, 8, 0.16);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      // Protruding frozen ice shards around rim
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.2;
      for (const a of [-2.35, -0.75, 0.8, 2.35]) {
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(r * 0.72, -3.5);
        ctx.lineTo(r * 1.22, 0);
        ctx.lineTo(r * 0.72, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Frosty internal shine facets
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.52, -r * 0.25);
      ctx.lineTo(-r * 0.12, -r * 0.56);
      ctx.moveTo(r * 0.2, -r * 0.5);
      ctx.lineTo(r * 0.45, -r * 0.1);
      ctx.stroke();
    }
  } else if (enemy.type === 'mesossiderito') {
    // Half dark volcanic basalt (left), half riveted steel metal (right)
    ctx.save();
    drawPolygonMeteor(ctx, r, 10, 0.11);
    ctx.clip();

    // Left half: rough basalt stone
    ctx.fillStyle = flash ? '#ffffff' : '#292524';
    ctx.fillRect(-r * 1.3, -r * 1.3, r * 1.3, r * 2.6);

    // Right half: bright alloy metal
    ctx.fillStyle = flash ? '#ffffff' : '#94a3b8';
    ctx.fillRect(0, -r * 1.3, r * 1.3, r * 2.6);

    if (!flash) {
      // Basalt porous craters on left
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(-r * 0.48, -r * 0.42, r * 0.2, 0, Math.PI * 2);
      ctx.arc(-r * 0.55, r * 0.36, r * 0.14, 0, Math.PI * 2);
      ctx.fill();

      // Metallic sheen & rivets on right
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(r * 0.45, -r * 0.42, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#334155';
      for (const [rx, ry] of [
        [r * 0.68, -r * 0.2],
        [r * 0.64, r * 0.38],
        [r * 0.24, -r * 0.68],
      ]) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Center fusion seam line
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.15);
      ctx.lineTo(0, r * 1.15);
      ctx.stroke();
    }
    ctx.restore();

    // Outer perimeter stroke
    ctx.strokeStyle = flash ? '#ffffff' : '#64748b';
    ctx.lineWidth = 2.6;
    drawPolygonMeteor(ctx, r, 10, 0.11);
    ctx.stroke();
  }
  ctx.restore();

  // Expressive Face (upright, eyes track Antonio slightly!)
  if (enemy.hitFlash <= 0) {
    drawMeteorFace(ctx, enemy, player, time);
  }

  // Mini HP bar when damaged
  if (enemy.hp < enemy.maxHp) {
    const barW = enemy.radius * 1.6;
    const barH = 4;
    const pct = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(-barW / 2, -enemy.radius - 11, barW, barH);
    ctx.fillStyle = enemy.type === 'acondrito' ? '#f97316' : '#38bdf8';
    ctx.fillRect(-barW / 2, -enemy.radius - 11, barW * pct, barH);
  }

  ctx.restore();
}

function drawPolygonMeteor(
  ctx: CanvasRenderingContext2D,
  radius: number,
  sides: number,
  jaggedness: number
): void {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2;
    const mod = 1 + ((i % 2 === 0 ? 1 : -1) * jaggedness);
    const px = Math.cos(angle) * radius * mod;
    const py = Math.sin(angle) * radius * mod;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawMeteorFace(
  ctx: CanvasRenderingContext2D,
  enemy: Enemy,
  player: PlayerState,
  time: number
): void {
  const r = enemy.radius;
  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;
  const lookX = (dx / dist) * 2.2;
  const lookY = (dy / dist) * 2.2;

  const eyeSpread = r * 0.34;
  const eyeY = -r * 0.12;

  if (enemy.type === 'condrito') {
    // Grumpy mischievous eyes & jagged smirk
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-eyeSpread, eyeY, r * 0.16, 0, Math.PI * 2);
    ctx.arc(eyeSpread, eyeY, r * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-eyeSpread + lookX * 0.6, eyeY + lookY * 0.6, r * 0.08, 0, Math.PI * 2);
    ctx.arc(eyeSpread + lookX * 0.6, eyeY + lookY * 0.6, r * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Angled eyebrows
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 4, eyeY - 6);
    ctx.lineTo(-eyeSpread + 4, eyeY - 3);
    ctx.moveTo(eyeSpread + 4, eyeY - 6);
    ctx.lineTo(eyeSpread - 4, eyeY - 3);
    ctx.stroke();

    // Jagged grin
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.32, r * 0.28);
    ctx.lineTo(-r * 0.1, r * 0.38);
    ctx.lineTo(r * 0.1, r * 0.28);
    ctx.lineTo(r * 0.32, r * 0.36);
    ctx.stroke();
  } else if (enemy.type === 'carbonaceo') {
    // Wide manic speeding eyes + whistling "O" mouth
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-eyeSpread, eyeY, r * 0.21, 0, Math.PI * 2);
    ctx.arc(eyeSpread, eyeY, r * 0.21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(-eyeSpread + lookX * 0.5, eyeY + lookY * 0.5, r * 0.09, 0, Math.PI * 2);
    ctx.arc(eyeSpread + lookX * 0.5, eyeY + lookY * 0.5, r * 0.09, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.34, r * 0.18, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.type === 'siderito') {
    // Heavy stoic armored brow + glowing amber slit eyes + clenched teeth
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-eyeSpread - 5, eyeY - 5, eyeSpread * 2 + 10, 6);

    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-eyeSpread - 3, eyeY, 7, 4);
    ctx.fillRect(eyeSpread - 4, eyeY, 7, 4);

    // Clenched steel teeth grill
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-r * 0.38, r * 0.24, r * 0.76, r * 0.24);
    ctx.strokeRect(-r * 0.38, r * 0.24, r * 0.76, r * 0.24);
    ctx.beginPath();
    ctx.moveTo(-r * 0.15, r * 0.24);
    ctx.lineTo(-r * 0.15, r * 0.48);
    ctx.moveTo(r * 0.15, r * 0.24);
    ctx.lineTo(r * 0.15, r * 0.48);
    ctx.stroke();
  } else if (enemy.type === 'pallasito') {
    // Squinting calculating crystalline eyes
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 5, eyeY);
    ctx.lineTo(-eyeSpread + 4, eyeY - 3);
    ctx.lineTo(-eyeSpread + 4, eyeY + 3);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(eyeSpread + 5, eyeY);
    ctx.lineTo(eyeSpread - 4, eyeY - 3);
    ctx.lineTo(eyeSpread - 4, eyeY + 3);
    ctx.closePath();
    ctx.fill();

    // Smug crystalline grin
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, r * 0.2, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (enemy.type === 'acondrito') {
    // Unstable crazed eyes & twitching jagged scream
    const jitter = Math.sin(time * 32 + enemy.id) * 1.2;
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-eyeSpread + jitter, eyeY, r * 0.21, 0, Math.PI * 2);
    ctx.arc(eyeSpread - jitter, eyeY, r * 0.18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(-eyeSpread + jitter, eyeY, r * 0.08, 0, Math.PI * 2);
    ctx.arc(eyeSpread - jitter, eyeY, r * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Jagged explosive mouth
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, r * 0.28);
    ctx.lineTo(-r * 0.18, r * 0.42);
    ctx.lineTo(0, r * 0.24);
    ctx.lineTo(r * 0.18, r * 0.42);
    ctx.lineTo(r * 0.35, r * 0.28);
    ctx.lineTo(r * 0.22, r * 0.5);
    ctx.lineTo(-r * 0.22, r * 0.5);
    ctx.closePath();
    ctx.fill();
  } else if (enemy.type === 'cometa') {
    // Sad watery eyes, upturned inner brows, glistening tear, and downturned frown
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-eyeSpread, eyeY, r * 0.17, r * 0.19, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeSpread, eyeY, r * 0.17, r * 0.19, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0c4a6e';
    ctx.beginPath();
    ctx.arc(-eyeSpread + lookX * 0.45, eyeY + 1 + lookY * 0.4, r * 0.085, 0, Math.PI * 2);
    ctx.arc(eyeSpread + lookX * 0.45, eyeY + 1 + lookY * 0.4, r * 0.085, 0, Math.PI * 2);
    ctx.fill();

    // Watery tear shine
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.arc(-eyeSpread - 1.5, eyeY + r * 0.16, r * 0.075, 0, Math.PI * 2);
    ctx.arc(eyeSpread + 1.5, eyeY + r * 0.16, r * 0.075, 0, Math.PI * 2);
    ctx.fill();

    // Sad angled eyebrows (drooping outward)
    ctx.strokeStyle = '#075985';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 5, eyeY - 4);
    ctx.lineTo(-eyeSpread + 4, eyeY - 7);
    ctx.moveTo(eyeSpread + 5, eyeY - 4);
    ctx.lineTo(eyeSpread - 4, eyeY - 7);
    ctx.stroke();

    // Downturned sad frown
    ctx.strokeStyle = '#082f49';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, r * 0.46, r * 0.25, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  } else if (enemy.type === 'mesossiderito') {
    // Left half (basalt) = SAD; Right half (metal) = HAPPY
    // Left sad eye + drooping brow
    ctx.fillStyle = '#e7e5e4';
    ctx.beginPath();
    ctx.arc(-eyeSpread, eyeY, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-eyeSpread + lookX * 0.4, eyeY + 0.8 + lookY * 0.4, r * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8a29e';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 4, eyeY - 3.5);
    ctx.lineTo(-eyeSpread + 3.5, eyeY - 6.5);
    ctx.stroke();

    // Right happy eye (bright cheerful arc + raised brow)
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(eyeSpread, eyeY, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(eyeSpread + lookX * 0.4, eyeY - 0.5 + lookY * 0.4, r * 0.075, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(eyeSpread - 4, eyeY - 6.5);
    ctx.lineTo(eyeSpread + 4, eyeY - 4.5);
    ctx.stroke();

    // Split Janus mouth: left half frowns down, right half smiles up
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#a8a29e';
    ctx.beginPath();
    ctx.moveTo(-r * 0.36, r * 0.4);
    ctx.quadraticCurveTo(-r * 0.18, r * 0.22, 0, r * 0.31);
    ctx.stroke();

    ctx.strokeStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(0, r * 0.31);
    ctx.quadraticCurveTo(r * 0.2, r * 0.46, r * 0.38, r * 0.21);
    ctx.stroke();
  }
}

function drawBoss(
  ctx: CanvasRenderingContext2D,
  boss: Boss,
  player: PlayerState,
  time: number
): void {
  ctx.save();
  ctx.globalAlpha = Math.max(0.05, boss.alpha);

  const dyingProgress = boss.dying
    ? Math.min(1, boss.deathTimer / Math.max(0.01, boss.deathDuration))
    : 0;
  const tremorAmp = boss.dying ? 2 + dyingProgress * 12 : 0;
  const jitterX = boss.dying ? Math.sin(time * 95) * tremorAmp : 0;
  const jitterY = boss.dying ? Math.cos(time * 113) * tremorAmp * 0.85 : 0;

  ctx.translate(boss.x + jitterX, boss.y + jitterY);

  // Burn flames if ignited
  if (boss.burnTimer > 0 && !boss.dying) {
    for (let i = 0; i < 6; i++) {
      const a = time * 4 + (i * Math.PI) / 3;
      const fx = Math.cos(a) * (boss.radius * 0.85);
      const fy = Math.sin(a) * (boss.radius * 0.85);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.72)';
      ctx.beginPath();
      ctx.arc(fx, fy, 7 + Math.sin(time * 14 + i) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Radiant light rays behind boss as it reaches critical brightness
  if (boss.dying) {
    const rayCount = 10;
    const rayReach = boss.radius * (1.2 + dyingProgress * 1.9);
    ctx.save();
    ctx.rotate(time * 2.4);
    const sparkColor =
      boss.type === 'hoba'
        ? '#38bdf8'
        : boss.type === 'tunguska'
          ? '#c084fc'
          : '#f59e0b';
    for (let i = 0; i < rayCount; i++) {
      const a = (i * Math.PI * 2) / rayCount;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.18 + dyingProgress * 0.45).toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(rayReach, -10 - dyingProgress * 10);
      ctx.lineTo(rayReach, 10 + dyingProgress * 10);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    void sparkColor;
  }

  if (boss.type === 'hoba') {
    drawHobaBoss(ctx, boss, player, time);
  } else if (boss.type === 'tunguska') {
    drawTunguskaBoss(ctx, boss, player, time);
  } else {
    drawChicxulubBoss(ctx, boss, player, time);
  }

  // Progressive blinding white-gold flash & core bloom during death animation
  if (boss.dying) {
    const bloomRadius = boss.radius * (1.1 + dyingProgress * 1.5);
    const bloomGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, bloomRadius);
    bloomGrad.addColorStop(
      0,
      `rgba(255, 255, 255, ${Math.min(0.98, 0.25 + dyingProgress * 0.75).toFixed(2)})`
    );
    bloomGrad.addColorStop(
      0.55,
      `rgba(254, 240, 138, ${Math.min(0.85, dyingProgress * 0.78).toFixed(2)})`
    );
    bloomGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = bloomGrad;
    ctx.beginPath();
    ctx.arc(0, 0, bloomRadius, 0, Math.PI * 2);
    ctx.fill();

    // Intense pulsing body flash silhouette
    const pulseWhite =
      dyingProgress * (0.65 + 0.35 * Math.abs(Math.sin(time * 28)));
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.94, pulseWhite).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(0, 0, boss.radius * (0.95 + dyingProgress * 0.14), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawHobaBoss(
  ctx: CanvasRenderingContext2D,
  boss: Boss,
  player: PlayerState,
  time: number
): void {
  const flash = boss.hitFlash > 0;
  const hoverTilt =
    boss.hobaState === 'slamming'
      ? 0
      : Math.sin(time * 2.2) * 0.025;

  ctx.save();
  ctx.rotate(hoverTilt);

  // Telegraph drop warning indicator beneath Hoba before slamming
  if (boss.hobaState === 'telegraph' && !boss.dying) {
    const pulse = 0.25 + 0.22 * Math.sin(time * 32);
    const warnGrad = ctx.createLinearGradient(0, 30, 0, 360);
    warnGrad.addColorStop(0, `rgba(56, 189, 248, ${pulse.toFixed(2)})`);
    warnGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = warnGrad;
    ctx.fillRect(-56, 30, 112, 330);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(-58, 30);
    ctx.lineTo(-58, 280);
    ctx.moveTo(58, 30);
    ctx.lineTo(58, 280);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Subtle heavy metallic cold aura
  const auraGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 96);
  auraGrad.addColorStop(0, 'rgba(148, 163, 184, 0.24)');
  auraGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.1)');
  auraGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 96, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3D Extruded Top Plane (perspective iron plateau)
  const topGrad = ctx.createLinearGradient(-56, -34, 56, -14);
  if (flash) {
    topGrad.addColorStop(0, '#ffffff');
    topGrad.addColorStop(1, '#f1f5f9');
  } else {
    topGrad.addColorStop(0, '#cbd5e1');
    topGrad.addColorStop(0.55, '#94a3b8');
    topGrad.addColorStop(1, '#64748b');
  }
  ctx.fillStyle = topGrad;
  ctx.strokeStyle = flash ? '#ffffff' : '#1e293b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-48, -33);
  ctx.lineTo(48, -33);
  ctx.lineTo(64, -15);
  ctx.lineTo(-64, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top face surface craters & metallic striations for pseudo-3D depth
  if (!flash) {
    ctx.fillStyle = 'rgba(51, 65, 85, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-24, -24, 11, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(22, -26, 9, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(241, 245, 249, 0.4)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-42, -31);
    ctx.lineTo(44, -31);
    ctx.stroke();
  }

  // 3D Bottom Shadow Lip (thickness under slab)
  ctx.fillStyle = flash ? '#f8fafc' : '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-64, 24);
  ctx.lineTo(64, 24);
  ctx.lineTo(56, 31);
  ctx.lineTo(-56, 31);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3D Front Vertical Slab Face (flat, square, bulky iron wall)
  const frontGrad = ctx.createLinearGradient(-64, -15, 64, 25);
  if (flash) {
    frontGrad.addColorStop(0, '#ffffff');
    frontGrad.addColorStop(1, '#e2e8f0');
  } else {
    frontGrad.addColorStop(0, '#64748b');
    frontGrad.addColorStop(0.55, '#475569');
    frontGrad.addColorStop(1, '#334155');
  }
  ctx.fillStyle = frontGrad;
  ctx.strokeStyle = flash ? '#ffffff' : '#0f172a';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-64, -15, 128, 40, 4);
  ctx.fill();
  ctx.stroke();

  // Right 3D beveled shadow panel on front wall for strong volume
  if (!flash) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    ctx.fillRect(46, -14, 17, 38);

    // Chiseled corner bevels & subtle metallic cracks
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-61, -13);
    ctx.lineTo(61, -13);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-54, -8);
    ctx.lineTo(-44, 0);
    ctx.lineTo(-48, 12);
    ctx.moveTo(49, -6);
    ctx.lineTo(41, 4);
    ctx.lineTo(45, 16);
    ctx.stroke();
  }

  // Bored Deadpan Slab Face ("cara meio entediada")
  if (!flash) {
    const dx = player.x - boss.x;
    const dy = player.y - boss.y;
    const dist = Math.hypot(dx, dy) || 1;
    const lx = (dx / dist) * 2.8;
    const ly = (dy / dist) * 1.8;

    const eyeY = -1;
    const eyeSpread = 22;

    // Eye whites (rectangular/oval half-lidded)
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-eyeSpread - 9, eyeY - 6, 18, 11, 3);
    ctx.roundRect(eyeSpread - 9, eyeY - 6, 18, 11, 3);
    ctx.fill();
    ctx.stroke();

    // Unimpressed pupils calmly looking down toward Antonio
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-eyeSpread + lx, eyeY + 1 + ly * 0.5, 3.1, 0, Math.PI * 2);
    ctx.arc(eyeSpread + lx, eyeY + 1 + ly * 0.5, 3.1, 0, Math.PI * 2);
    ctx.fill();

    // Heavy flat drooping eyelids covering top 55% of the eyes
    ctx.fillStyle = '#334155';
    ctx.fillRect(-eyeSpread - 9.5, eyeY - 6.5, 19, 6);
    ctx.fillRect(eyeSpread - 9.5, eyeY - 6.5, 19, 6);

    // Flat unbothered horizontal eyelids / brows
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 11, eyeY - 0.5);
    ctx.lineTo(-eyeSpread + 11, eyeY - 0.5);
    ctx.moveTo(eyeSpread - 11, eyeY - 0.5);
    ctx.lineTo(eyeSpread + 11, eyeY - 0.5);
    ctx.stroke();

    // Subtle tired under-eye bags
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 6, eyeY + 7);
    ctx.lineTo(-eyeSpread + 5, eyeY + 7);
    ctx.moveTo(eyeSpread - 5, eyeY + 7);
    ctx.lineTo(eyeSpread + 6, eyeY + 7);
    ctx.stroke();

    // Flat bored mouth ("meh")
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 14);
    ctx.quadraticCurveTo(0, 13.5, 13, 15.8);
    ctx.stroke();
  }

  ctx.restore();
}

function drawShootingStar(
  ctx: CanvasRenderingContext2D,
  star: ShootingStar,
  time: number
): void {
  ctx.save();

  // Luminous golden comet trail
  if (star.trail.length > 1) {
    for (let i = 0; i < star.trail.length - 1; i++) {
      const p1 = star.trail[i];
      const p2 = star.trail[i + 1];
      const t = 1 - i / star.trail.length;
      ctx.strokeStyle = `rgba(250, 204, 21, ${(t * 0.65).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.5, t * 14);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  }

  ctx.translate(star.x, star.y);

  // Outer golden aura pulse
  const pulse = 1 + 0.14 * Math.sin(time * 12);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, star.radius * 1.9 * pulse);
  glow.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
  glow.addColorStop(0.4, 'rgba(250, 204, 21, 0.55)');
  glow.addColorStop(1, 'rgba(234, 179, 8, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, star.radius * 1.9 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Spinning 5-point shooting star body
  ctx.rotate(star.rotation);
  const outerR = 17;
  const innerR = 7.5;
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bright star core
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTunguskaBoss(
  ctx: CanvasRenderingContext2D,
  boss: Boss,
  player: PlayerState,
  time: number
): void {
  const r = boss.radius;
  const flash = boss.hitFlash > 0;

  // Spectral outer cosmic vortex aura
  const auraGrad = ctx.createRadialGradient(0, 0, r * 0.35, 0, 0, r * 1.9);
  auraGrad.addColorStop(0, 'rgba(192, 132, 252, 0.5)');
  auraGrad.addColorStop(0.55, 'rgba(126, 34, 206, 0.25)');
  auraGrad.addColorStop(1, 'rgba(59, 7, 100, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Rotating spectral orbit ring
  ctx.save();
  ctx.rotate(time * 0.9);
  ctx.strokeStyle = 'rgba(216, 180, 254, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Orbiting spectral meteor shards & purple wisps
  for (let i = 0; i < 6; i++) {
    const angle = time * 2.1 + (i * Math.PI * 2) / 6;
    const dist = r * 1.24 + Math.sin(time * 4 + i) * 7;
    const wx = Math.cos(angle) * dist;
    const wy = Math.sin(angle) * dist;
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(angle + time * 3);
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(192, 132, 252, 0.65)' : 'rgba(147, 51, 234, 0.55)';
    drawPolygonMeteor(ctx, 6.5 + (i % 2) * 2.5, 5, 0.22);
    ctx.fill();
    ctx.restore();
  }

  // Undulating ectoplasm tail tendrils below
  for (let i = -3; i <= 3; i++) {
    const wave1 = Math.sin(time * 6.5 + i * 1.1) * 9;
    const wave2 = Math.cos(time * 5 + i * 0.9) * 11;
    ctx.fillStyle = flash
      ? 'rgba(255,255,255,0.75)'
      : `rgba(126, 34, 206, ${(0.48 - Math.abs(i) * 0.08).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(i * 11 - 6, r * 0.52);
    ctx.quadraticCurveTo(i * 13 + wave1, r * 1.15, i * 11 + wave2, r * 1.62);
    ctx.lineTo(i * 11 + 6, r * 0.52);
    ctx.closePath();
    ctx.fill();
  }

  // Translucent fractured phantom meteor body
  const bodyGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 6, 0, 0, r);
  if (flash) {
    bodyGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
    bodyGrad.addColorStop(1, 'rgba(243,232,255,0.85)');
  } else {
    bodyGrad.addColorStop(0, 'rgba(192, 132, 252, 0.65)');
    bodyGrad.addColorStop(0.65, 'rgba(107, 33, 168, 0.58)');
    bodyGrad.addColorStop(1, 'rgba(59, 7, 100, 0.72)');
  }
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = flash ? '#ffffff' : 'rgba(233, 213, 255, 0.88)';
  ctx.lineWidth = 3;
  drawPolygonMeteor(ctx, r, 14, 0.11);
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Glowing internal spectral fissures
    ctx.strokeStyle = 'rgba(240, 171, 252, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, -r * 0.35);
    ctx.lineTo(-r * 0.42, -r * 0.18);
    ctx.lineTo(-r * 0.55, r * 0.1);
    ctx.moveTo(r * 0.7, -r * 0.42);
    ctx.lineTo(r * 0.44, -r * 0.2);
    ctx.lineTo(r * 0.58, r * 0.12);
    ctx.stroke();

    // Ghostly spectral crest wisps on top
    ctx.fillStyle = 'rgba(192, 132, 252, 0.45)';
    for (let i = -1; i <= 1; i++) {
      const sway = Math.sin(time * 5 + i) * 4;
      ctx.beginPath();
      ctx.moveTo(i * 16 - 7, -r * 0.82);
      ctx.quadraticCurveTo(i * 18 + sway, -r * 1.25, i * 14 + sway, -r * 1.38);
      ctx.lineTo(i * 16 + 7, -r * 0.82);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Scary Ghost Face
  const dx = player.x - boss.x;
  const dy = player.y - boss.y;
  const d = Math.hypot(dx, dy) || 1;
  const lx = (dx / d) * 3.5;
  const ly = (dy / d) * 3.5;

  // Deep hollow eye sockets
  ctx.fillStyle = '#17062b';
  ctx.beginPath();
  ctx.moveTo(-r * 0.52, -r * 0.28);
  ctx.quadraticCurveTo(-r * 0.3, -r * 0.34, -r * 0.14, -r * 0.12);
  ctx.quadraticCurveTo(-r * 0.34, r * 0.04, -r * 0.5, -r * 0.08);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(r * 0.52, -r * 0.28);
  ctx.quadraticCurveTo(r * 0.3, -r * 0.34, r * 0.14, -r * 0.12);
  ctx.quadraticCurveTo(r * 0.34, r * 0.04, r * 0.5, -r * 0.08);
  ctx.closePath();
  ctx.fill();

  // Burning spirit pupils
  ctx.fillStyle = '#f0abfc';
  ctx.beginPath();
  ctx.arc(-r * 0.33 + lx, -r * 0.15 + ly, 5, 0, Math.PI * 2);
  ctx.arc(r * 0.33 + lx, -r * 0.15 + ly, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-r * 0.33 + lx, -r * 0.15 + ly, 2.2, 0, Math.PI * 2);
  ctx.arc(r * 0.33 + lx, -r * 0.15 + ly, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Spectral nasal slits
  ctx.fillStyle = '#17062b';
  ctx.beginPath();
  ctx.ellipse(-4, r * 0.04, 2.2, 4.5, -0.2, 0, Math.PI * 2);
  ctx.ellipse(4, r * 0.04, 2.2, 4.5, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Terrifying jagged phantom shriek mouth
  ctx.fillStyle = '#17062b';
  ctx.beginPath();
  ctx.moveTo(-r * 0.45, r * 0.2);
  ctx.lineTo(-r * 0.26, r * 0.12);
  ctx.lineTo(-r * 0.1, r * 0.24);
  ctx.lineTo(0, r * 0.13);
  ctx.lineTo(r * 0.1, r * 0.24);
  ctx.lineTo(r * 0.26, r * 0.12);
  ctx.lineTo(r * 0.45, r * 0.2);
  ctx.lineTo(r * 0.33, r * 0.62);
  ctx.lineTo(r * 0.14, r * 0.46);
  ctx.lineTo(0, r * 0.64);
  ctx.lineTo(-r * 0.14, r * 0.46);
  ctx.lineTo(-r * 0.33, r * 0.62);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#e9d5ff';
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

function drawChicxulubBoss(
  ctx: CanvasRenderingContext2D,
  boss: Boss,
  player: PlayerState,
  time: number
): void {
  const r = boss.radius;
  const flash = boss.hitFlash > 0;

  // Fiery atmospheric entry glow behind the Mesozoic meteor
  const heatAura = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.65);
  heatAura.addColorStop(0, 'rgba(249, 115, 22, 0.32)');
  heatAura.addColorStop(0.65, 'rgba(180, 83, 9, 0.14)');
  heatAura.addColorStop(1, 'rgba(120, 53, 15, 0)');
  ctx.fillStyle = heatAura;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // Swaying Palm Trees & Erupting Mini Volcanoes on the crust rim
  if (!flash) {
    drawPalmTree(ctx, -r * 0.86, -r * 0.34, -0.95, time + 0.4, 0.85);
    drawMiniVolcano(ctx, -r * 0.56, -r * 0.78, -0.48, time);
    drawPalmTree(ctx, -r * 0.1, -r * 0.96, -0.08, time, 1.05);
    drawMiniVolcano(ctx, r * 0.56, -r * 0.76, 0.48, time + 1.5);
    drawPalmTree(ctx, r * 0.88, -r * 0.28, 0.98, time + 1.2, 0.9);
  }

  // Detailed Ghost Sauropods walking around the planetoid rim
  for (let i = 0; i < 3; i++) {
    const orbitAngle = boss.sauropodPhase + (i * Math.PI * 2) / 3;
    const sx = Math.cos(orbitAngle) * (r + 5);
    const sy = Math.sin(orbitAngle) * (r + 5);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(orbitAngle + Math.PI / 2);
    drawGhostSauropod(ctx, time + i * 1.7);
    ctx.restore();
  }

  // Sculpted Brown Mesozoic Planetoid Body
  const rockGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.28, 8, 0, 0, r * 1.1);
  if (flash) {
    rockGrad.addColorStop(0, '#ffffff');
    rockGrad.addColorStop(1, '#f8fafc');
  } else {
    rockGrad.addColorStop(0, '#9a6133');
    rockGrad.addColorStop(0.55, '#6b401e');
    rockGrad.addColorStop(1, '#3b210d');
  }
  ctx.fillStyle = rockGrad;
  ctx.strokeStyle = flash ? '#ffffff' : '#2c1708';
  ctx.lineWidth = 3.5;
  drawPolygonMeteor(ctx, r, 16, 0.075);
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Lush prehistoric jungle moss patches & rocky craters
    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath();
    ctx.ellipse(-r * 0.24, -r * 0.78, 20, 8, -0.25, 0, Math.PI * 2);
    ctx.ellipse(r * 0.46, -r * 0.56, 16, 7, 0.45, 0, Math.PI * 2);
    ctx.ellipse(-r * 0.72, -r * 0.28, 12, 6, -0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#65a30d';
    ctx.beginPath();
    ctx.ellipse(-r * 0.24, -r * 0.8, 12, 4, -0.25, 0, Math.PI * 2);
    ctx.ellipse(r * 0.46, -r * 0.58, 9, 3.5, 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Glowing molten magma fissures snaking across the brown crust
    const lavaPulse = 0.65 + 0.35 * Math.sin(time * 5);
    ctx.strokeStyle = `rgba(249, 115, 22, ${lavaPulse.toFixed(2)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.76, r * 0.14);
    ctx.lineTo(-r * 0.56, r * 0.28);
    ctx.lineTo(-r * 0.64, r * 0.54);
    ctx.moveTo(r * 0.76, r * 0.12);
    ctx.lineTo(r * 0.56, r * 0.32);
    ctx.lineTo(r * 0.65, r * 0.56);
    ctx.stroke();

    // Craters with rim shading
    ctx.fillStyle = '#3f220d';
    ctx.beginPath();
    ctx.arc(-r * 0.56, r * 0.46, 9, 0, Math.PI * 2);
    ctx.arc(r * 0.54, r * 0.44, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Evil Sinister Face
  const dx = player.x - boss.x;
  const dy = player.y - boss.y;
  const d = Math.hypot(dx, dy) || 1;
  const lx = (dx / d) * 3;
  const ly = (dy / d) * 3;

  // Heavy furrowed rocky brow plates
  ctx.fillStyle = '#381e0b';
  ctx.strokeStyle = '#1f0f04';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.62, -r * 0.32);
  ctx.lineTo(-r * 0.1, -r * 0.1);
  ctx.lineTo(-r * 0.14, -r * 0.01);
  ctx.lineTo(-r * 0.58, -r * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(r * 0.62, -r * 0.32);
  ctx.lineTo(r * 0.1, -r * 0.1);
  ctx.lineTo(r * 0.14, -r * 0.01);
  ctx.lineTo(r * 0.58, -r * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark eye sockets
  ctx.fillStyle = '#1f0f04';
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 0.07, 13, 8.5, 0.26, 0, Math.PI * 2);
  ctx.ellipse(r * 0.34, -r * 0.07, 13, 8.5, -0.26, 0, Math.PI * 2);
  ctx.fill();

  // Blazing magma-amber reptilian eyes
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 0.07, 10, 6.2, 0.26, 0, Math.PI * 2);
  ctx.ellipse(r * 0.34, -r * 0.07, 10, 6.2, -0.26, 0, Math.PI * 2);
  ctx.fill();

  // Slit reptilian pupils
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.ellipse(-r * 0.34 + lx, -r * 0.07 + ly, 2.3, 5.2, 0.15, 0, Math.PI * 2);
  ctx.ellipse(r * 0.34 + lx, -r * 0.07 + ly, 2.3, 5.2, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Glowing nostrils
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.arc(-5, r * 0.08, 2.2, 0, Math.PI * 2);
  ctx.arc(5, r * 0.08, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Ferocious rocky maw with glowing magma throat
  ctx.fillStyle = '#1c0a03';
  ctx.beginPath();
  ctx.moveTo(-r * 0.48, r * 0.22);
  ctx.quadraticCurveTo(0, r * 0.36, r * 0.48, r * 0.22);
  ctx.lineTo(r * 0.38, r * 0.58);
  ctx.quadraticCurveTo(0, r * 0.68, -r * 0.38, r * 0.58);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(234, 88, 12, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.45, r * 0.25, r * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Upper & lower overlapping bone fangs
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1;
  for (let i = -3; i <= 3; i++) {
    const fx = i * 8.5;
    const fy = r * 0.26 + Math.abs(i) * -1.2;
    ctx.beginPath();
    ctx.moveTo(fx - 3.6, fy);
    ctx.lineTo(fx, fy + 11);
    ctx.lineTo(fx + 3.6, fy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  for (let i = -2; i <= 2; i++) {
    const fx = i * 10;
    const fy = r * 0.57;
    ctx.beginPath();
    ctx.moveTo(fx - 3.2, fy);
    ctx.lineTo(fx, fy - 9);
    ctx.lineTo(fx + 3.2, fy);
    ctx.closePath();
    ctx.fill();
  }
}

function drawMiniVolcano(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Cone with rocky ridges
  const coneGrad = ctx.createLinearGradient(-14, 0, 14, 0);
  coneGrad.addColorStop(0, '#5c2d12');
  coneGrad.addColorStop(1, '#331708');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(-15, 12);
  ctx.lineTo(-6, -12);
  ctx.lineTo(6, -12);
  ctx.lineTo(15, 12);
  ctx.closePath();
  ctx.fill();

  // Lava stream dripping down the cone
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-1, -11);
  ctx.quadraticCurveTo(-4, -2, -2, 8);
  ctx.moveTo(2, -11);
  ctx.quadraticCurveTo(5, -3, 4, 6);
  ctx.stroke();

  // Glowing crater mouth
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-5, -13.5, 10, 3.5);

  // Rising volcanic smoke & ember sparks
  for (let i = 0; i < 3; i++) {
    const cycle = ((time * 1.1 + i * 0.33) % 1);
    const puffY = -16 - cycle * 22;
    const puffX = Math.sin(time * 5 + i * 2) * (3 + cycle * 4);
    const alpha = (1 - cycle) * 0.75;
    ctx.fillStyle =
      i === 0
        ? `rgba(251, 146, 60, ${alpha.toFixed(2)})`
        : `rgba(148, 163, 184, ${(alpha * 0.65).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(puffX, puffY, 3.2 + cycle * 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPalmTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  time: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(rot + Math.sin(time * 2.8) * 0.08);

  // Segmented curved trunk
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.quadraticCurveTo(5, -6, 1, -21);
  ctx.stroke();

  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(3, 3);
  ctx.moveTo(2, -3);
  ctx.lineTo(4.5, -4);
  ctx.moveTo(1.5, -11);
  ctx.lineTo(3.5, -12);
  ctx.stroke();

  // Coconuts cluster
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.arc(-1, -19, 2.2, 0, Math.PI * 2);
  ctx.arc(2.5, -19, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Multi-layered tropical palm fronds
  for (let i = -3; i <= 3; i++) {
    ctx.save();
    ctx.translate(1, -21);
    ctx.rotate(i * 0.44 + Math.sin(time * 3.5 + i) * 0.05);
    ctx.fillStyle = i % 2 === 0 ? '#16a34a' : '#22c55e';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(7, -4.5, 14, 1.5);
    ctx.quadraticCurveTo(7, 2.5, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawGhostSauropod(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save();
  const stride = Math.sin(time * 8.5) * 3;
  ctx.fillStyle = 'rgba(110, 231, 183, 0.72)';
  ctx.strokeStyle = 'rgba(167, 243, 208, 0.9)';
  ctx.lineWidth = 1.1;

  // Spectral aura under feet
  ctx.fillStyle = 'rgba(52, 211, 153, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, -4, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(110, 231, 183, 0.78)';
  // 4 Articulated walking legs
  ctx.fillRect(-6 + stride * 0.7, -5, 2.5, 6);
  ctx.fillRect(-2 - stride * 0.7, -5, 2.5, 6);
  ctx.fillRect(3 - stride * 0.7, -5, 2.5, 6);
  ctx.fillRect(6 + stride * 0.7, -5, 2.5, 6);

  // Arched body
  ctx.beginPath();
  ctx.ellipse(0, -7, 8.5, 4.8, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Long graceful S-curved neck & crested head
  ctx.beginPath();
  ctx.moveTo(5, -9);
  ctx.bezierCurveTo(9, -14, 9, -20, 12.5, -22);
  ctx.lineTo(16.5, -21);
  ctx.lineTo(15.5, -18.5);
  ctx.lineTo(12.5, -18.5);
  ctx.bezierCurveTo(10.5, -16, 10, -11, 7, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Long counterbalancing tail
  ctx.beginPath();
  ctx.moveTo(-7, -8);
  ctx.quadraticCurveTo(-14, -7, -19, -4 + Math.sin(time * 5) * 1.2);
  ctx.quadraticCurveTo(-13, -4.5, -7, -5);
  ctx.closePath();
  ctx.fill();

  // Tiny glowing spirit eye
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(14, -20.5, 1.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawProjectile(
  ctx: CanvasRenderingContext2D,
  proj: Projectile,
  time: number
): void {
  ctx.save();

  if (proj.kind === 'player_laser') {
    // Laser beam glow + core
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);
    const color = proj.isCrit ? '#facc15' : '#38bdf8';
    const glow = proj.isCrit
      ? 'rgba(250, 204, 21, 0.45)'
      : 'rgba(56, 189, 248, 0.45)';

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.roundRect(-14, -5, 28, 10, 5);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-11, -2.6, 22, 5.2, 2.6);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-8, -1.2, 16, 2.4, 1.2);
    ctx.fill();
  } else if (proj.kind === 'shrapnel') {
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-5, -3.8);
    ctx.lineTo(-5, 3.8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-3, -1.8);
    ctx.lineTo(-3, 1.8);
    ctx.closePath();
    ctx.fill();
  } else if (proj.kind === 'drone_laser') {
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);
    ctx.fillStyle = 'rgba(192, 132, 252, 0.5)';
    ctx.fillRect(-9, -3.5, 18, 7);
    ctx.fillStyle = '#e9d5ff';
    ctx.fillRect(-7, -1.5, 14, 3);
  } else if (proj.kind === 'olivine_crystal') {
    // Glowing green olivine shard from Pallasito
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle + time * 6);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#34d399';
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(5, 0);
    ctx.lineTo(0, 9);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'comet_ice') {
    // Larger frost crystal projectile from Cometa (applies 3s slow)
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);

    // Frosty cyan aura
    ctx.fillStyle = 'rgba(56, 189, 248, 0.38)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Faceted ice spearhead/diamond
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(proj.radius * 1.25, 0);
    ctx.lineTo(0, -proj.radius * 0.85);
    ctx.lineTo(-proj.radius * 1.05, 0);
    ctx.lineTo(0, proj.radius * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner white-frost glint
    ctx.fillStyle = '#f0f9ff';
    ctx.beginPath();
    ctx.moveTo(proj.radius * 0.65, 0);
    ctx.lineTo(0, -proj.radius * 0.38);
    ctx.lineTo(-proj.radius * 0.45, 0);
    ctx.lineTo(0, proj.radius * 0.38);
    ctx.closePath();
    ctx.fill();
  } else if (proj.kind === 'hoba_shockwave') {
    // Ground-skimming metallic-cyan seismic shockwave from Hoba's slam
    const dir = proj.vx >= 0 ? 1 : -1;
    ctx.translate(proj.x, proj.y);
    ctx.scale(dir, 1);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-2, 4, proj.radius * 1.4, proj.radius * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-16, 14);
    ctx.quadraticCurveTo(-4, -18, 16, 14);
    ctx.lineTo(8, 16);
    ctx.quadraticCurveTo(-2, -4, -10, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(13, 12);
    ctx.lineTo(3, 12);
    ctx.closePath();
    ctx.fill();
  } else if (proj.kind === 'tunguska_orb') {
    // Purple spectral orb from Tunguska
    ctx.translate(proj.x, proj.y);
    const pulse = 1 + 0.15 * Math.sin(time * 16);
    ctx.fillStyle = 'rgba(168, 85, 247, 0.42)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.6 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fae8ff';
    ctx.beginPath();
    ctx.arc(-2, -2, proj.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'tunguska_wave') {
    // Sweeping horizontal purple rock/phantom wave at ground height
    ctx.translate(proj.x, proj.y);
    ctx.fillStyle = 'rgba(147, 51, 234, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(time * 8 * (proj.vx >= 0 ? 1 : -1));
    ctx.fillStyle = '#7e22ce';
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 2;
    drawPolygonMeteor(ctx, proj.radius, 7, 0.18);
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'chicxulub_trex') {
    // Detailed Ghost T-Rex Skull Soul with chomping teeth & trailing spirit wisps
    ctx.translate(proj.x, proj.y);
    const chomp = Math.abs(Math.sin(time * 11)) * 0.42;
    ctx.rotate(proj.angle);

    // Spectral flame trail behind skull
    ctx.fillStyle = 'rgba(52, 211, 153, 0.32)';
    ctx.beginPath();
    ctx.moveTo(-10, -9);
    ctx.quadraticCurveTo(-26, -4 + Math.sin(time * 18) * 3, -32, 0);
    ctx.quadraticCurveTo(-25, 5 - Math.sin(time * 18) * 3, -10, 9);
    ctx.closePath();
    ctx.fill();

    // Outer ethereal glow
    ctx.fillStyle = 'rgba(110, 231, 183, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted Upper T-Rex Cranium
    ctx.fillStyle = 'rgba(167, 243, 208, 0.92)';
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, -10);
    ctx.lineTo(-2, -12);
    ctx.lineTo(14, -7);
    ctx.lineTo(17, -2);
    ctx.lineTo(15, 2);
    ctx.lineTo(-10, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark skull fenestrae (eye & temporal openings)
    ctx.fillStyle = '#064e3b';
    ctx.beginPath();
    ctx.ellipse(-5, -5.5, 3.2, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(2.5, -5, 3.5, 2.8, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Blazing amber T-Rex eye
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(2.5, -5, 2, 0, Math.PI * 2);
    ctx.fill();

    // Upper teeth row
    ctx.fillStyle = '#ecfdf5';
    for (let t = -4; t <= 12; t += 4) {
      ctx.beginPath();
      ctx.moveTo(t - 1.4, 2);
      ctx.lineTo(t, 5.2);
      ctx.lineTo(t + 1.4, 2);
      ctx.closePath();
      ctx.fill();
    }

    // Articulated Lower Chomping Jaw
    ctx.save();
    ctx.translate(-8, 3);
    ctx.rotate(chomp);
    ctx.fillStyle = 'rgba(167, 243, 208, 0.92)';
    ctx.strokeStyle = '#059669';
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(22, -0.5);
    ctx.lineTo(20, 4.5);
    ctx.lineTo(2, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lower teeth
    ctx.fillStyle = '#ecfdf5';
    for (let t = 4; t <= 18; t += 4.5) {
      ctx.beginPath();
      ctx.moveTo(t - 1.2, -0.5);
      ctx.lineTo(t, -3.3);
      ctx.lineTo(t + 1.2, -0.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (proj.kind === 'chicxulub_raptor') {
    // Detailed Leaping Spirit of Velociraptor along ground
    ctx.translate(proj.x, proj.y);
    const dir = proj.vx >= 0 ? 1 : -1;
    ctx.scale(dir, 1);
    const legKick = Math.sin(time * 16) * 0.28;

    // Spectral motion aura
    ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
    ctx.beginPath();
    ctx.ellipse(-2, -1, 22, 13, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(110, 231, 183, 0.85)';
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 1.6;

    // Stiff balancing tail with feather fan
    ctx.beginPath();
    ctx.moveTo(-9, 1);
    ctx.quadraticCurveTo(-22, -3, -32, -8);
    ctx.lineTo(-29, -11);
    ctx.lineTo(-34, -9);
    ctx.lineTo(-28, -5);
    ctx.quadraticCurveTo(-18, 1, -8, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Back leg
    ctx.save();
    ctx.translate(-3, 4);
    ctx.rotate(-0.4 + legKick);
    ctx.beginPath();
    ctx.roundRect(-2, 0, 4.5, 9, 2);
    ctx.roundRect(0, 7, 6, 2.5, 1);
    ctx.fill();
    ctx.restore();

    // Sleek arched body
    ctx.beginPath();
    ctx.ellipse(0, 0, 12.5, 6.2, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Clawed forelimb
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(7, 1);
    ctx.lineTo(12, 6);
    ctx.lineTo(15, 5);
    ctx.moveTo(12, 6);
    ctx.lineTo(14, 8);
    ctx.stroke();

    // S-curved neck & crested raptor skull
    ctx.fillStyle = 'rgba(167, 243, 208, 0.9)';
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(7, -3);
    ctx.quadraticCurveTo(10, -10, 13, -12);
    ctx.lineTo(24, -10);
    ctx.lineTo(23, -6.5);
    ctx.lineTo(14, -6.5);
    ctx.quadraticCurveTo(12, -3, 10, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Feathered head crest
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(12, -12);
    ctx.lineTo(7, -16);
    ctx.lineTo(11, -13);
    ctx.lineTo(8, -14);
    ctx.closePath();
    ctx.fill();

    // Glowing predator eye
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(15.5, -9.5, 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Front kicking hind leg with iconic raised sickle claw!
    ctx.save();
    ctx.translate(2, 4);
    ctx.rotate(0.35 - legKick);
    ctx.fillStyle = 'rgba(167, 243, 208, 0.9)';
    ctx.beginPath();
    ctx.roundRect(-2, 0, 4.5, 9, 2);
    ctx.fill();
    // Sickle claw
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(2, 8);
    ctx.quadraticCurveTo(7, 5, 7, 1);
    ctx.stroke();
    ctx.restore();
  } else if (proj.kind === 'chicxulub_triceratops') {
    // Detailed Charging Ghost Triceratops (runs straight on ground without jumping!)
    ctx.translate(proj.x, proj.y);
    const dir = proj.vx >= 0 ? 1 : -1;
    ctx.scale(dir, 1);
    const legA = Math.sin(time * 22) * 5;
    const legB = Math.cos(time * 22) * 5;

    // Spectral ground wake behind hooves
    ctx.fillStyle = 'rgba(167, 139, 250, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-10, 10, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Far-side galloping legs
    ctx.fillStyle = 'rgba(139, 92, 246, 0.72)';
    ctx.fillRect(-13 + legB, 5, 5, 11);
    ctx.fillRect(5 - legB, 5, 5, 11);

    // Muscular tail
    ctx.fillStyle = 'rgba(196, 181, 253, 0.84)';
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-16, -4);
    ctx.quadraticCurveTo(-26, -3, -30, 3);
    ctx.quadraticCurveTo(-22, 4, -15, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heavy armored torso
    ctx.beginPath();
    ctx.ellipse(-2, -1, 18, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Near-side galloping legs
    ctx.fillStyle = 'rgba(221, 214, 254, 0.9)';
    ctx.beginPath();
    ctx.roundRect(-11 + legA, 6, 5.5, 11, 2);
    ctx.roundRect(7 - legA, 6, 5.5, 11, 2);
    ctx.fill();

    // Ornate scalloped bone frill shield with rim spikes
    ctx.fillStyle = 'rgba(196, 181, 253, 0.9)';
    ctx.strokeStyle = '#6d28d9';
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.lineTo(4, -17);
    ctx.lineTo(9, -15);
    ctx.lineTo(11, -19);
    ctx.lineTo(15, -14);
    ctx.lineTo(18, -17);
    ctx.lineTo(19, -7);
    ctx.lineTo(15, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted head & parrot beak
    ctx.beginPath();
    ctx.moveTo(13, -7);
    ctx.lineTo(25, -4);
    ctx.lineTo(28, 1);
    ctx.lineTo(24, 4);
    ctx.lineTo(13, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Massive curved brow horns + nasal horn
    ctx.fillStyle = '#f5f3ff';
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 1.2;
    // Upper brow horn 1
    ctx.beginPath();
    ctx.moveTo(15, -7);
    ctx.quadraticCurveTo(24, -13, 31, -14);
    ctx.quadraticCurveTo(24, -8, 18, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Nasal horn
    ctx.beginPath();
    ctx.moveTo(23, -3);
    ctx.lineTo(29, -7);
    ctx.lineTo(26, -1);
    ctx.closePath();
    ctx.fill();

    // Glowing charging eye
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(19, -2.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function renderBestiarySpecimen(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  specimenId: EnemyType | BossType,
  time: number
): void {
  ctx.clearRect(0, 0, width, height);

  // CRT Purple radar grid background
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    12,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72
  );
  bg.addColorStop(0, '#1c0a38');
  bg.addColorStop(0.65, '#0d041d');
  bg.addColorStop(1, '#06020e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle CRT purple grid lines
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.14)';
  ctx.lineWidth = 1;
  const step = 28;
  for (let x = step; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = step; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Radar targeting rings
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.18)';
  ctx.beginPath();
  ctx.arc(width * 0.5, height * 0.5, Math.min(width, height) * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width * 0.5, height * 0.5, Math.min(width, height) * 0.2, 0, Math.PI * 2);
  ctx.stroke();

  const cx = width * 0.5;
  const cy = height * 0.52 + Math.sin(time * 2.2) * 5;

  // Dummy player target gently swaying below so specimen eyes look alive
  const dummyPlayer: PlayerState = {
    x: cx + Math.sin(time * 1.4) * 55,
    y: cy + 95,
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

  if (
    specimenId === 'hoba' ||
    specimenId === 'tunguska' ||
    specimenId === 'chicxulub'
  ) {
    const bossRadius =
      specimenId === 'hoba' ? 56 : specimenId === 'tunguska' ? 54 : 60;
    const scale = Math.min(1.05, Math.min(width, height) / 215);
    const dummyBoss: Boss = {
      id: 999,
      type: specimenId,
      name: specimenId,
      subtitle: '',
      x: 0,
      y: 0,
      anchorX: 0,
      anchorY: 0,
      radius: bossRadius,
      hp: 140,
      maxHp: 140,
      phaseTimer: time,
      attackTimer: 1,
      specialTimer: 1,
      teleportState: 'active',
      teleportTimer: 5,
      alpha: specimenId === 'tunguska' ? 0.85 + 0.15 * Math.sin(time * 2.5) : 1,
      patrolDir: 1,
      hitFlash: 0,
      burnTimer: 0,
      burnTickAccum: 0,
      burnDps: 0,
      hitIds: new Set<number>(),
      sauropodPhase: time * 0.9,
      dying: false,
      deathTimer: 0,
      deathDuration: 1.5,
      deathSparkAccum: 0,
      shortName:
        specimenId === 'hoba'
          ? 'Hoba'
          : specimenId === 'tunguska'
            ? 'Tunguska'
            : 'Chicxulub',
      epithet:
        specimenId === 'hoba'
          ? 'A Muralha Plana'
          : specimenId === 'tunguska'
            ? 'O Impacto Fantasma'
            : 'O Exterminador',
      introState: 'active',
      introTimer: 0,
      hobaState: 'hover',
      hobaTimer: 1.5,
      hobaVy: 0,
    };

    const relativePlayer: PlayerState = {
      ...dummyPlayer,
      x: Math.sin(time * 1.3) * 45,
      y: 80,
    };

    ctx.save();
    ctx.translate(cx, cy + (specimenId === 'chicxulub' ? 8 : 0));
    ctx.scale(scale, scale);
    drawBoss(ctx, dummyBoss, relativePlayer, time);
    ctx.restore();
    return;
  }

  // Normal meteor enemy scaled up neatly for clear inspection
  const baseRadiusMap: Record<EnemyType, number> = {
    condrito: 22,
    carbonaceo: 15,
    siderito: 30,
    pallasito: 24,
    acondrito: 27,
    cometa: 25,
    mesossiderito: 29,
  };
  const r = baseRadiusMap[specimenId];
  const scale = Math.min(2.75, (Math.min(width, height) * 0.28) / r);

  const dummyEnemy: Enemy = {
    id: 1,
    type: specimenId,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    radius: r,
    hp: 10,
    maxHp: 10,
    baseDamage: 20,
    contactDamage: 20,
    xpValue: 10,
    scoreValue: 100,
    rotation:
      specimenId === 'mesossiderito'
        ? Math.sin(time * 1.15) * 0.14
        : Math.sin(time * 1.15) * 0.35,
    spinSpeed: 0,
    hitFlash: 0,
    burnTimer: 0,
    burnTickAccum: 0,
    burnDps: 0,
    shootTimer: 1,
    wobblePhase: time * 2,
    expressionSeed: 0.5,
    hitIds: new Set<number>(),
  };

  const relativePlayer: PlayerState = {
    ...dummyPlayer,
    x: Math.sin(time * 1.4) * 38,
    y: 72,
  };

  ctx.save();
  ctx.translate(cx, cy + 10);
  ctx.scale(scale, scale);
  drawEnemy(ctx, dummyEnemy, relativePlayer, time);
  ctx.restore();
}

