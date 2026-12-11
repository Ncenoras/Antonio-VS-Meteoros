import type { CodexEventId } from './bestiary';
import {
  Boss,
  BossType,
  Drone,
  Enemy,
  EnemyType,
  FloatingText,
  LightningArc,
  Particle,
  PlayerState,
  Projectile,
  ShootingStar,
  ShootingStarVariant,
  XpOrb,
} from './types';

export interface Star {
  x: number;
  y: number;
  size: number;
  twinkleOffset: number;
  speed: number;
  alpha: number;
  layer: 0 | 1 | 2;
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
  wave: number;
  bgProgress: number;
  shakeX: number;
  shakeY: number;
  camera: CameraRenderState;
  baseFlashTimer: number;
  screenFlashAlpha?: number;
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
  lightningArcs?: LightningArc[];
  mouseX: number;
  controlsInverted?: boolean;
  gravityTint?: number;
  solarStormActive?: boolean;
  isPlaying: boolean;
}

type RgbTuple = [number, number, number];

interface SkyBiomePalette {
  skyTop: RgbTuple;
  skyMid: RgbTuple;
  skyBot: RgbTuple;
  glow: RgbTuple;
  nebulaA: RgbTuple;
  nebulaB: RgbTuple;
  hillsFar: RgbTuple;
  hillsNear: RgbTuple;
  starTint: RgbTuple;
}

const SKY_BIOMES: SkyBiomePalette[] = [
  // 0: Waves 1+ — Noite Sideral (Deep Indigo / Cobalt)
  {
    skyTop: [7, 11, 23],
    skyMid: [15, 24, 48],
    skyBot: [26, 39, 73],
    glow: [56, 189, 248],
    nebulaA: [56, 189, 248],
    nebulaB: [99, 102, 241],
    hillsFar: [10, 18, 38],
    hillsNear: [14, 24, 48],
    starTint: [226, 232, 240],
  },
  // 1: Waves 5+ — Nebulosa Violeta (Amethyst)
  {
    skyTop: [10, 6, 24],
    skyMid: [25, 14, 54],
    skyBot: [48, 22, 86],
    glow: [168, 85, 247],
    nebulaA: [168, 85, 247],
    nebulaB: [217, 70, 239],
    hillsFar: [17, 10, 38],
    hillsNear: [26, 15, 54],
    starTint: [243, 232, 255],
  },
  // 2: Waves 9+ — Aurora Esmeralda (Teal / Aurora)
  {
    skyTop: [4, 15, 19],
    skyMid: [9, 35, 41],
    skyBot: [16, 59, 66],
    glow: [45, 212, 191],
    nebulaA: [20, 184, 166],
    nebulaB: [56, 189, 248],
    hillsFar: [7, 25, 30],
    hillsNear: [11, 38, 44],
    starTint: [204, 251, 241],
  },
  // 3: Waves 13+ — Crepúsculo Carmesim (Solar Crimson)
  {
    skyTop: [18, 6, 14],
    skyMid: [40, 13, 30],
    skyBot: [70, 20, 42],
    glow: [244, 63, 94],
    nebulaA: [244, 63, 94],
    nebulaB: [249, 115, 22],
    hillsFar: [27, 10, 21],
    hillsNear: [41, 15, 32],
    starTint: [255, 228, 230],
  },
  // 4: Waves 17+ — Tempestade Dourada (Supernova Amber)
  {
    skyTop: [17, 11, 5],
    skyMid: [38, 25, 10],
    skyBot: [66, 42, 15],
    glow: [251, 191, 36],
    nebulaA: [245, 158, 11],
    nebulaB: [234, 88, 12],
    hillsFar: [26, 17, 7],
    hillsNear: [39, 26, 11],
    starTint: [254, 243, 199],
  },
  // 5: Waves 21+ — Vácuo Safira (Electric Deep Blue)
  {
    skyTop: [5, 10, 26],
    skyMid: [12, 28, 62],
    skyBot: [22, 50, 102],
    glow: [96, 165, 250],
    nebulaA: [59, 130, 246],
    nebulaB: [129, 140, 248],
    hillsFar: [9, 20, 44],
    hillsNear: [14, 31, 66],
    starTint: [224, 242, 254],
  },
];

function lerpRgb(a: RgbTuple, b: RgbTuple, t: number): RgbTuple {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function rgbStr(c: RgbTuple, alpha = 1): string {
  return alpha >= 0.999
    ? `rgb(${c[0]}, ${c[1]}, ${c[2]})`
    : `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha.toFixed(3)})`;
}

function getInterpolatedSkyBiome(bgProgress: number): SkyBiomePalette {
  const stageFloat = Math.max(0, bgProgress) / 4;
  const idxA = Math.floor(stageFloat) % SKY_BIOMES.length;
  const idxB = (idxA + 1) % SKY_BIOMES.length;
  const frac = stageFloat - Math.floor(stageFloat);
  // Smoothstep curve for graceful transitions between biomes
  const t = frac * frac * (3 - 2 * frac);
  const a = SKY_BIOMES[idxA];
  const b = SKY_BIOMES[idxB];
  return {
    skyTop: lerpRgb(a.skyTop, b.skyTop, t),
    skyMid: lerpRgb(a.skyMid, b.skyMid, t),
    skyBot: lerpRgb(a.skyBot, b.skyBot, t),
    glow: lerpRgb(a.glow, b.glow, t),
    nebulaA: lerpRgb(a.nebulaA, b.nebulaA, t),
    nebulaB: lerpRgb(a.nebulaB, b.nebulaB, t),
    hillsFar: lerpRgb(a.hillsFar, b.hillsFar, t),
    hillsNear: lerpRgb(a.hillsNear, b.hillsNear, t),
    starTint: lerpRgb(a.starTint, b.starTint, t),
  };
}

const LOW_GRAVITY_PALETTE: SkyBiomePalette = {
  skyTop: [5, 22, 68],
  skyMid: [12, 54, 134],
  skyBot: [26, 98, 212],
  glow: [56, 189, 248],
  nebulaA: [37, 99, 235],
  nebulaB: [14, 165, 233],
  hillsFar: [14, 42, 94],
  hillsNear: [10, 30, 72],
  starTint: [191, 219, 254],
};

const HIGH_GRAVITY_PALETTE: SkyBiomePalette = {
  skyTop: [46, 6, 16],
  skyMid: [108, 16, 28],
  skyBot: [176, 30, 38],
  glow: [248, 113, 113],
  nebulaA: [220, 38, 38],
  nebulaB: [239, 68, 68],
  hillsFar: [64, 14, 22],
  hillsNear: [44, 10, 16],
  starTint: [254, 202, 202],
};

function lerpSkyBiome(
  a: SkyBiomePalette,
  b: SkyBiomePalette,
  t: number
): SkyBiomePalette {
  return {
    skyTop: lerpRgb(a.skyTop, b.skyTop, t),
    skyMid: lerpRgb(a.skyMid, b.skyMid, t),
    skyBot: lerpRgb(a.skyBot, b.skyBot, t),
    glow: lerpRgb(a.glow, b.glow, t),
    nebulaA: lerpRgb(a.nebulaA, b.nebulaA, t),
    nebulaB: lerpRgb(a.nebulaB, b.nebulaB, t),
    hillsFar: lerpRgb(a.hillsFar, b.hillsFar, t),
    hillsNear: lerpRgb(a.hillsNear, b.hillsNear, t),
    starTint: lerpRgb(a.starTint, b.starTint, t),
  };
}

export function createStarfield(width: number, height: number): Star[] {
  const stars: Star[] = [];
  const count = 115;
  for (let i = 0; i < count; i++) {
    const layer: 0 | 1 | 2 = i < 55 ? 0 : i < 95 ? 1 : 2;
    const sizeBase = layer === 0 ? 0.7 : layer === 1 ? 1.15 : 1.75;
    const sizeRange = layer === 0 ? 0.75 : layer === 1 ? 0.85 : 1.0;
    const alphaBase = layer === 0 ? 0.24 : layer === 1 ? 0.42 : 0.65;
    const alphaRange = layer === 0 ? 0.32 : layer === 1 ? 0.36 : 0.32;
    stars.push({
      x: Math.random() * width,
      y: Math.random() * (height * 0.85),
      size: sizeBase + Math.random() * sizeRange,
      twinkleOffset: Math.random() * Math.PI * 2,
      speed: (layer + 1) * (3 + Math.random() * 6),
      alpha: alphaBase + Math.random() * alphaRange,
      layer,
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

  // 3. Twinkling stars across the sky (skip off-screen)
  for (const s of stars) {
    if (
      s.y > groundY - 6 ||
      s.y < -s.size ||
      s.x < -s.size ||
      s.x > width + s.size
    ) {
      continue;
    }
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

  // Conservative visible world-space bounding box for off-screen culling
  const safeZoom = Math.max(0.25, camera.zoom || 1);
  const shakePad = Math.hypot(shakeX, shakeY) / safeZoom + 4;
  const halfW =
    camera.angle === 0
      ? (width * 0.5) / safeZoom + shakePad
      : Math.hypot(width * 0.5, height * 0.5) / safeZoom + shakePad;
  const halfH =
    camera.angle === 0
      ? (height * 0.5) / safeZoom + shakePad
      : Math.hypot(width * 0.5, height * 0.5) / safeZoom + shakePad;
  const viewMinX = camera.focusX - halfW;
  const viewMaxX = camera.focusX + halfW;
  const viewMinY = camera.focusY - halfH;
  const viewMaxY = camera.focusY + halfH;
  const isInView = (x: number, y: number, padX: number, padY = padX): boolean =>
    x + padX >= viewMinX &&
    x - padX <= viewMaxX &&
    y + padY >= viewMinY &&
    y - padY <= viewMaxY;

  const baseBiome = getInterpolatedSkyBiome(data.bgProgress);
  const gTint = data.gravityTint ?? 0;
  const biome =
    gTint < -0.005
      ? lerpSkyBiome(
          baseBiome,
          LOW_GRAVITY_PALETTE,
          Math.min(0.84, Math.abs(gTint) * 0.8)
        )
      : gTint > 0.005
        ? lerpSkyBiome(
            baseBiome,
            HIGH_GRAVITY_PALETTE,
            Math.min(0.84, gTint * 0.8)
          )
        : baseBiome;
  const camShift = data.player.x - width * 0.5;

  // 1. Progressive sky gradient backdrop (extended wide so camera tilt never clips corners)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, rgbStr(biome.skyTop));
  skyGrad.addColorStop(0.55, rgbStr(biome.skyMid));
  skyGrad.addColorStop(1, rgbStr(biome.skyBot));
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-width, -height, width * 3, height * 3);

  // Subtle solar aurora glow when Tempestade Solar wave event is active
  if (data.solarStormActive) {
    const solarPulse = 0.14 + 0.05 * Math.sin(time * 2.8);
    const solarGrad = ctx.createRadialGradient(
      width * 0.5,
      -40,
      20,
      width * 0.5,
      height * 0.25,
      width * 0.85
    );
    solarGrad.addColorStop(0, `rgba(250, 204, 21, ${solarPulse.toFixed(3)})`);
    solarGrad.addColorStop(0.5, `rgba(245, 158, 11, ${(solarPulse * 0.55).toFixed(3)})`);
    solarGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = solarGrad;
    ctx.fillRect(-width, -height, width * 3, height * 2);
  }

  // 1.2 Far cosmic nebula clouds (slow parallax)
  const nebulaSpots = [
    {
      x: width * 0.22 - camShift * 0.05 + Math.sin(time * 0.14) * 22,
      y: height * 0.34,
      r: Math.max(220, width * 0.28),
      color: biome.nebulaA,
      alpha: 0.13,
    },
    {
      x: width * 0.72 - camShift * 0.07 + Math.cos(time * 0.11) * 26,
      y: height * 0.44,
      r: Math.max(250, width * 0.32),
      color: biome.nebulaB,
      alpha: 0.11,
    },
    {
      x: width * 0.48 - camShift * 0.06,
      y: groundY - 40,
      r: Math.max(280, width * 0.42),
      color: biome.glow,
      alpha: 0.12,
    },
  ];
  for (const spot of nebulaSpots) {
    if (!isInView(spot.x, spot.y, spot.r)) continue;
    const nebGrad = ctx.createRadialGradient(
      spot.x,
      spot.y,
      spot.r * 0.06,
      spot.x,
      spot.y,
      spot.r
    );
    nebGrad.addColorStop(0, rgbStr(spot.color, spot.alpha));
    nebGrad.addColorStop(1, rgbStr(spot.color, 0));
    ctx.fillStyle = nebGrad;
    ctx.fillRect(spot.x - spot.r, spot.y - spot.r, spot.r * 2, spot.r * 2);
  }

  // Subtle cosmic horizon glow
  const horizonGlow = ctx.createRadialGradient(
    width * 0.5 - camShift * 0.1,
    groundY,
    40,
    width * 0.5 - camShift * 0.1,
    groundY,
    width * 0.72
  );
  horizonGlow.addColorStop(0, rgbStr(biome.glow, 0.16));
  horizonGlow.addColorStop(1, rgbStr(biome.skyMid, 0));
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(viewMinX, viewMinY, viewMaxX - viewMinX, Math.min(viewMaxY, groundY) - viewMinY);

  // 2. Subtle deep-space parallax twinkling stars (culled outside viewport)
  const starSpan = width * 1.5;
  const starStart = -width * 0.25;
  const parallaxFactors: [number, number, number] = [0.008, 0.014, 0.022];
  for (const s of data.stars) {
    const factor = parallaxFactors[s.layer];
    const rawX = s.x - camShift * factor - time * (s.speed * 0.14);
    const wrappedX =
      starStart + ((((rawX - starStart) % starSpan) + starSpan) % starSpan);
    if (!isInView(wrappedX, s.y, s.size + 2)) continue;
    const twinkle = 0.55 + 0.45 * Math.sin(time * 2.4 + s.twinkleOffset);
    const alpha = s.alpha * twinkle;
    ctx.fillStyle = rgbStr(biome.starTint, alpha);
    ctx.beginPath();
    ctx.arc(wrappedX, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant parallax silhouettes (far & near observatory hills)
  drawDistantHills(
    ctx,
    width,
    groundY,
    camShift,
    biome,
    viewMinX,
    viewMaxX,
    viewMinY,
    viewMaxY
  );

  // 3. XP Orbs (culled outside viewport)
  for (const orb of data.xpOrbs) {
    if (!isInView(orb.x, orb.y, 14)) continue;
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
  if (viewMaxY >= groundY - 8) {
    drawBaseGround(
      ctx,
      width,
      height,
      groundY,
      time,
      data.baseFlashTimer,
      viewMinX,
      viewMaxX,
      viewMaxY
    );
  }

  // 5. Mouse target guide on ground (flips to opposite side during Sandstorm)
  if (data.isPlaying) {
    const guideX = data.controlsInverted ? width - data.mouseX : data.mouseX;
    if (isInView(guideX, groundY + 4, 14)) {
      ctx.save();
      ctx.strokeStyle = data.controlsInverted
        ? 'rgba(251, 191, 36, 0.5)'
        : 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(guideX - 8, groundY + 4);
      ctx.lineTo(guideX + 8, groundY + 4);
      ctx.stroke();
      ctx.fillStyle = data.controlsInverted
        ? 'rgba(251, 191, 36, 0.85)'
        : 'rgba(56, 189, 248, 0.7)';
      ctx.beginPath();
      ctx.arc(guideX, groundY + 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 6. Boss (behind player projectiles, with rich animations, culled outside viewport)
  const isAllendeSplit =
    data.boss?.type === 'allende' &&
    data.boss.allendeState !== 'patrol' &&
    data.boss.allendeState !== 'boomerang_burst';
  if (
    data.boss &&
    (isAllendeSplit ||
      isInView(data.boss.x, data.boss.y, data.boss.radius * 3.8 + 48))
  ) {
    if (camera.isRoaring) {
      // Echoing sonic roar shockwave rings radiating from the frozen boss
      const ringColor =
        data.boss.type === 'hoba'
          ? '148, 163, 184'
          : data.boss.type === 'tunguska'
            ? '192, 132, 252'
            : data.boss.type === 'chelyabinsk'
              ? '254, 240, 138'
              : data.boss.type === 'ensisheim'
                ? '250, 204, 21'
                : data.boss.type === 'willamette'
                  ? '234, 88, 12'
                  : data.boss.type === 'barringer'
                    ? '234, 179, 8'
                    : data.boss.type === 'allende'
                      ? '129, 140, 248'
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

  // 6.5 Shooting Star (bonus golden passive reward, culled only if both head & trail off-screen)
  if (data.shootingStar) {
    const sStar = data.shootingStar;
    let starVisible = isInView(sStar.x, sStar.y, sStar.radius * 2.6 + 22);
    if (!starVisible && sStar.trail.length > 0) {
      for (let i = 0; i < sStar.trail.length; i++) {
        if (isInView(sStar.trail[i].x, sStar.trail[i].y, 20)) {
          starVisible = true;
          break;
        }
      }
    }
    if (starVisible) {
      drawShootingStar(ctx, sStar, time);
    }
  }

  // 7. Meteor Enemies (culled outside viewport with generous margin for reentry trail)
  for (const enemy of data.enemies) {
    if (!isInView(enemy.x, enemy.y, enemy.radius * 3.8 + 20)) continue;
    drawEnemy(ctx, enemy, data.player, time);
  }

  // 7.5 Ground warning indicators for Willamette smoke drops & Chuva de Meteoros event
  for (const proj of data.projectiles) {
    if (
      (proj.kind !== 'willamette_smoke_drop' &&
        proj.kind !== 'event_meteor_rain') ||
      proj.y >= groundY
    ) {
      continue;
    }
    if (
      proj.x + proj.radius * 1.3 < viewMinX ||
      proj.x - proj.radius * 1.3 > viewMaxX ||
      viewMaxY < 0 ||
      viewMinY > groundY + 14
    ) {
      continue;
    }
    const isTelegraphing = (proj.telegraphTimer ?? 0) > 0;
    const dur = Math.max(0.01, proj.telegraphDuration ?? 0.9);
    const prog = isTelegraphing
      ? 1 - Math.min(1, (proj.telegraphTimer ?? 0) / dur)
      : 1;
    const pulse = 0.55 + 0.45 * Math.sin(time * 24 + proj.id);

    ctx.save();
    // Vertical danger lane column
    const laneAlpha = isTelegraphing ? 0.14 + prog * 0.22 : 0.28;
    const colGrad = ctx.createLinearGradient(proj.x, 0, proj.x, groundY);
    colGrad.addColorStop(0, `rgba(239, 68, 68, ${(laneAlpha * 0.45).toFixed(2)})`);
    colGrad.addColorStop(1, `rgba(249, 115, 22, ${laneAlpha.toFixed(2)})`);
    ctx.fillStyle = colGrad;
    ctx.fillRect(proj.x - proj.radius * 0.82, 0, proj.radius * 1.64, groundY);

    ctx.strokeStyle = `rgba(251, 146, 60, ${(0.28 + pulse * 0.35).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(proj.x, 0);
    ctx.lineTo(proj.x, groundY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ground landing zone ellipse + filling inner countdown disk
    ctx.fillStyle = `rgba(239, 68, 68, ${(0.22 + prog * 0.28).toFixed(2)})`;
    ctx.strokeStyle = `rgba(251, 146, 60, ${(0.7 + pulse * 0.3).toFixed(2)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(proj.x, groundY + 2, proj.radius * 1.1, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(254, 215, 170, 0.5)';
    ctx.beginPath();
    ctx.ellipse(
      proj.x,
      groundY + 2,
      Math.max(3, proj.radius * 1.05 * prog),
      Math.max(2, 6.2 * prog),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Hovering warning chevron icon above impact point
    const bob = Math.sin(time * 18 + proj.id) * 3;
    ctx.fillStyle = '#fca5a5';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(proj.x, groundY - 12 + bob);
    ctx.lineTo(proj.x - 8, groundY - 24 + bob);
    ctx.lineTo(proj.x + 8, groundY - 24 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 8. Projectiles (culled outside viewport)
  for (const proj of data.projectiles) {
    const projPad = Math.max(44, proj.radius * 3.8 + 24 * (proj.sizeScale ?? 1));
    if (!isInView(proj.x, proj.y, projPad)) continue;
    drawProjectile(ctx, proj, time);
  }

  // 9. Drones ("Robôzinhos", culled outside viewport)
  for (const drone of data.drones) {
    if (!isInView(drone.x, drone.y, 32)) continue;
    drawDrone(ctx, drone, time);
  }

  // 10. Player (Antonio, culled outside viewport)
  {
    const pScale = data.player.scale ?? 1;
    if (isInView(data.player.x, data.player.y - 30 * pScale, 84 * pScale)) {
      drawAntonio(ctx, data.player, time, Boolean(data.controlsInverted));
    }
  }

  // 11. Particles (culled outside viewport)
  for (const p of data.particles) {
    const pad = p.ring
      ? p.size + (p.ringWidth ?? 3) + 4
      : p.shape === 'spark'
        ? p.size + Math.max(Math.abs(p.vx), Math.abs(p.vy)) * 0.03 + 4
        : p.size + 4;
    if (!isInView(p.x, p.y, pad)) continue;

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    if (p.ring) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.ringWidth ?? 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.shape === 'rock') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation ?? 0);
      const r = p.size;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.outlineColor ?? '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, -r * 0.35);
      ctx.lineTo(-r * 0.25, -r * 0.95);
      ctx.lineTo(r * 0.75, -r * 0.55);
      ctx.lineTo(r * 0.95, r * 0.35);
      ctx.lineTo(r * 0.15, r * 0.9);
      ctx.lineTo(-r * 0.7, r * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.shape === 'spark') {
      ctx.strokeStyle = p.color;
      ctx.lineCap = 'round';
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 0.028, p.y - p.vy * 0.028);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1, p.size * 0.45), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 11.5 Lightning Arcs (Núcleo Sobrecarregado Ficha, culled outside viewport)
  if (data.lightningArcs && data.lightningArcs.length > 0) {
    for (const arc of data.lightningArcs) {
      if (
        Math.max(arc.x1, arc.x2) + 16 < viewMinX ||
        Math.min(arc.x1, arc.x2) - 16 > viewMaxX ||
        Math.max(arc.y1, arc.y2) + 16 < viewMinY ||
        Math.min(arc.y1, arc.y2) - 16 > viewMaxY
      ) {
        continue;
      }
      const alpha = Math.max(0, arc.life / arc.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      const dx = arc.x2 - arc.x1;
      const dy = arc.y2 - arc.y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const segments = 5;

      const buildBolt = () => {
        ctx.beginPath();
        ctx.moveTo(arc.x1, arc.y1);
        for (let s = 1; s < segments; s++) {
          const t = s / segments;
          const jitter = Math.sin(time * 90 + s * 2.7 + arc.x1) * 11;
          ctx.lineTo(
            arc.x1 + dx * t + nx * jitter,
            arc.y1 + dy * t + ny * jitter
          );
        }
        ctx.lineTo(arc.x2, arc.y2);
      };

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 6;
      buildBolt();
      ctx.stroke();

      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.2;
      buildBolt();
      ctx.stroke();
      ctx.restore();
    }
  }

  // 12. Floating Damage / XP Numbers (culled outside viewport)
  for (const ft of data.floatingTexts) {
    const padX = Math.max(44, ft.text.length * ft.size * 0.45);
    const padY = ft.size + 12;
    if (!isInView(ft.x, ft.y, padX, padY)) continue;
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

  // Barringer Desert Sandstorm sweeping overlay while controls are inverted
  if (data.isPlaying && data.controlsInverted) {
    ctx.save();
    const sandWash = ctx.createLinearGradient(0, 0, width, height);
    sandWash.addColorStop(0, 'rgba(217, 119, 6, 0.14)');
    sandWash.addColorStop(0.5, 'rgba(234, 179, 8, 0.11)');
    sandWash.addColorStop(1, 'rgba(180, 83, 9, 0.16)');
    ctx.fillStyle = sandWash;
    ctx.fillRect(0, 0, width, height);

    // Sweeping horizontal desert wind streaks & sand grains
    ctx.lineCap = 'round';
    for (let s = 0; s < 14; s++) {
      const speed = 420 + (s % 4) * 140;
      const sx = (((s * 211 - time * speed) % (width + 260)) + (width + 260)) % (width + 260) - 130;
      const sy = ((s * 97 + Math.sin(time * 2.2 + s) * 24) % Math.max(120, height - 30));
      const len = 70 + (s % 3) * 45;
      ctx.strokeStyle =
        s % 2 === 0
          ? 'rgba(253, 224, 71, 0.22)'
          : 'rgba(245, 158, 11, 0.24)';
      ctx.lineWidth = 2 + (s % 2);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy + 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Chelyabinsk Flashbang full-screen whiteout fading back to normal
  if (data.screenFlashAlpha && data.screenFlashAlpha > 0.004) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, data.screenFlashAlpha).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

function drawDistantHills(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  camShift: number,
  biome: SkyBiomePalette,
  viewMinX: number,
  viewMaxX: number,
  viewMinY: number,
  viewMaxY: number
): void {
  if (viewMaxY < groundY - 120 || viewMinY > groundY + 12) return;

  const step = 36;
  const minX = Math.floor(Math.max(-width * 0.5, viewMinX - step) / step) * step;
  const maxX = Math.ceil(Math.min(width * 1.5, viewMaxX + step) / step) * step;
  if (minX >= maxX) return;

  // Far mountain ridge (0.14x parallax)
  ctx.save();
  ctx.fillStyle = rgbStr(biome.hillsFar);
  ctx.beginPath();
  ctx.moveTo(minX, groundY);
  for (let sx = minX; sx <= maxX; sx += step) {
    const wx = sx + camShift * 0.14;
    const h =
      52 +
      Math.sin(wx * 0.0045) * 26 +
      Math.cos(wx * 0.011 + 1.2) * 14;
    ctx.lineTo(sx, groundY - h);
  }
  ctx.lineTo(maxX, groundY);
  ctx.closePath();
  ctx.fill();

  // Near crater hills & distant observatory ridge (0.26x parallax)
  ctx.fillStyle = rgbStr(biome.hillsNear);
  ctx.beginPath();
  ctx.moveTo(minX, groundY);
  for (let sx = minX; sx <= maxX; sx += step) {
    const wx = sx + camShift * 0.26;
    const h =
      28 +
      Math.sin(wx * 0.0072 + 2.1) * 18 +
      Math.cos(wx * 0.017) * 9;
    ctx.lineTo(sx, groundY - h);
  }
  ctx.lineTo(maxX, groundY);
  ctx.closePath();
  ctx.fill();

  // Subtle rim highlight along near ridge
  ctx.strokeStyle = rgbStr(biome.glow, 0.16);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let sx = minX; sx <= maxX; sx += step) {
    const wx = sx + camShift * 0.26;
    const h =
      28 +
      Math.sin(wx * 0.0072 + 2.1) * 18 +
      Math.cos(wx * 0.017) * 9;
    if (sx === minX) {
      ctx.moveTo(sx, groundY - h);
    } else {
      ctx.lineTo(sx, groundY - h);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function drawBaseGround(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number,
  time: number,
  baseFlashTimer: number,
  viewMinX: number,
  viewMaxX: number,
  viewMaxY: number
): void {
  const spanMinX = Math.max(-width, Math.floor(viewMinX) - 4);
  const spanMaxX = Math.min(width * 2, Math.ceil(viewMaxX) + 4);
  const spanW = Math.max(0, spanMaxX - spanMinX);
  const spanH = Math.max(0, Math.min(height * 2, Math.ceil(viewMaxY) - groundY + 4));

  ctx.save();
  // Planetary crust
  const groundGrad = ctx.createLinearGradient(0, groundY, 0, height);
  groundGrad.addColorStop(0, '#1e293b');
  groundGrad.addColorStop(0.25, '#0f172a');
  groundGrad.addColorStop(1, '#060a14');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(spanMinX, groundY, spanW, spanH);

  // Energy barrier line across the base
  const isDamaged = baseFlashTimer > 0;
  const barrierColor = isDamaged
    ? `rgba(239, 68, 68, ${0.5 + 0.5 * Math.sin(time * 40)})`
    : 'rgba(56, 189, 248, 0.65)';

  ctx.strokeStyle = barrierColor;
  ctx.lineWidth = isDamaged ? 4 : 2.5;
  ctx.beginPath();
  ctx.moveTo(spanMinX, groundY);
  ctx.lineTo(spanMaxX, groundY);
  ctx.stroke();

  // Subtle base tech segments (culled outside horizontal view)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 24; x < width; x += 64) {
    if (x + 28 < viewMinX || x > viewMaxX) continue;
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
  time: number,
  controlsInverted = false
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
  const pScale = player.scale ?? 1;
  ctx.translate(x, y);
  ctx.scale(squashX * pScale, squashY * pScale);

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

  // Burning flames aura around Antonio when scorched by Eucrito
  if (player.burnTimer > 0) {
    ctx.save();
    const fireAlpha = 0.24 + 0.12 * Math.sin(time * 16);
    ctx.fillStyle = `rgba(249, 115, 22, ${fireAlpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(0, -22, 20, 29, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 4; i++) {
      const cycle = (time * 2.8 + i * 0.25) % 1;
      const fx = Math.sin(time * 7 + i * 1.9) * 14;
      const fy = -6 - cycle * 42;
      const fSize = (1 - cycle) * 4.5 + 1.5;
      ctx.fillStyle =
        i % 2 === 0
          ? `rgba(251, 146, 60, ${(1 - cycle) * 0.85})`
          : `rgba(253, 224, 71, ${(1 - cycle) * 0.8})`;
      ctx.beginPath();
      ctx.arc(fx, fy, fSize, 0, Math.PI * 2);
      ctx.fill();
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

  // Energy core on laser gun (bright amber-cyan pulse when Gatilho Relâmpago Ficha surge is active)
  const fireSurgeActive = (player.fichaFireRateTimer ?? 0) > 0;
  ctx.fillStyle = fireSurgeActive ? '#facc15' : '#38bdf8';
  ctx.fillRect(gunX - 2, gunY - 14, 4, 9);

  if (fireSurgeActive) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(gunX, gunY - 12, 9 + Math.sin(time * 36) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Barrel tip
  ctx.fillStyle = fireSurgeActive ? '#f59e0b' : '#0284c7';
  ctx.fillRect(gunX - 3, gunY - 22, 6, 5);

  // Muzzle flash
  if (recoilTimer > 0.04) {
    ctx.fillStyle = fireSurgeActive
      ? 'rgba(253, 224, 71, 0.9)'
      : 'rgba(125, 211, 252, 0.85)';
    ctx.beginPath();
    ctx.arc(gunX, gunY - 24, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Swapping arrows indicator above Antonio while Barringer's Sandstorm inverts controls
  if (controlsInverted) {
    const bobY = -74 + Math.sin(time * 9) * 3;
    ctx.save();
    ctx.translate(0, bobY);
    ctx.fillStyle = 'rgba(120, 53, 15, 0.85)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-17, -9, 34, 16, 6);
    ctx.fill();
    ctx.stroke();

    // <-> swap arrows
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -3);
    ctx.lineTo(10, -3);
    ctx.moveTo(6, -6);
    ctx.lineTo(10, -3);
    ctx.lineTo(6, 0);

    ctx.moveTo(10, 2);
    ctx.lineTo(-10, 2);
    ctx.moveTo(-6, -1);
    ctx.lineTo(-10, 2);
    ctx.lineTo(-6, 5);
    ctx.stroke();
    ctx.restore();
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

  const cloakVis = enemy.type === 'enstatito' ? (enemy.cloakAlpha ?? 1) : 1;

  // Dynamic multi-layered atmospheric reentry trail
  if (cloakVis > 0.04) {
    ctx.save();
    ctx.globalAlpha = cloakVis;

    const trailAngle = Math.atan2(-enemy.vx, enemy.vy);
    ctx.rotate(trailAngle);

    let outerStop0 = 'rgba(249, 115, 22, 0.56)';
    let outerStop1 = 'rgba(234, 88, 12, 0.22)';
    let coreStop0 = 'rgba(254, 240, 138, 0.85)';
    let sparkColor = 'rgba(253, 224, 71, 0.85)';
    let baseLenMult = 2.45;
    let widthMult = 0.84;

    if (enemy.type === 'carbonaceo') {
      outerStop0 = 'rgba(249, 115, 22, 0.68)';
      outerStop1 = 'rgba(220, 38, 38, 0.28)';
      coreStop0 = 'rgba(254, 249, 195, 0.9)';
      sparkColor = 'rgba(251, 146, 60, 0.9)';
      baseLenMult = 2.95;
      widthMult = 0.78;
    } else if (enemy.type === 'acondrito') {
      outerStop0 = 'rgba(239, 68, 68, 0.65)';
      outerStop1 = 'rgba(249, 115, 22, 0.25)';
      coreStop0 = 'rgba(254, 240, 138, 0.88)';
      sparkColor = 'rgba(251, 146, 60, 0.9)';
      baseLenMult = 2.7;
      widthMult = 0.88;
    } else if (enemy.type === 'siderito') {
      outerStop0 = 'rgba(245, 158, 11, 0.52)';
      outerStop1 = 'rgba(148, 163, 184, 0.22)';
      coreStop0 = 'rgba(254, 243, 199, 0.78)';
      sparkColor = 'rgba(251, 191, 36, 0.82)';
      baseLenMult = 2.35;
      widthMult = 0.9;
    } else if (enemy.type === 'pallasito') {
      outerStop0 = 'rgba(16, 185, 129, 0.58)';
      outerStop1 = 'rgba(5, 150, 105, 0.22)';
      coreStop0 = 'rgba(167, 243, 208, 0.88)';
      sparkColor = 'rgba(110, 231, 183, 0.9)';
      baseLenMult = 2.55;
      widthMult = 0.86;
    } else if (enemy.type === 'cometa') {
      outerStop0 = 'rgba(34, 211, 238, 0.62)';
      outerStop1 = 'rgba(56, 189, 248, 0.24)';
      coreStop0 = 'rgba(224, 242, 254, 0.92)';
      sparkColor = 'rgba(186, 230, 253, 0.95)';
      baseLenMult = 3.35;
      widthMult = 0.92;
    } else if (enemy.type === 'mesossiderito') {
      if (enemy.splitVariant === 'basalt') {
        outerStop0 = 'rgba(120, 113, 108, 0.54)';
        outerStop1 = 'rgba(87, 83, 78, 0.2)';
        coreStop0 = 'rgba(253, 186, 116, 0.72)';
        sparkColor = 'rgba(251, 146, 60, 0.75)';
      } else if (enemy.splitVariant === 'iron') {
        outerStop0 = 'rgba(148, 163, 184, 0.56)';
        outerStop1 = 'rgba(100, 116, 139, 0.22)';
        coreStop0 = 'rgba(254, 240, 138, 0.8)';
        sparkColor = 'rgba(253, 224, 71, 0.82)';
      } else {
        outerStop0 = 'rgba(245, 158, 11, 0.54)';
        outerStop1 = 'rgba(120, 113, 108, 0.22)';
        coreStop0 = 'rgba(254, 240, 138, 0.82)';
        sparkColor = 'rgba(251, 191, 36, 0.85)';
      }
      baseLenMult = 2.5;
      widthMult = 0.88;
    } else if (enemy.type === 'enstatito') {
      outerStop0 = 'rgba(132, 204, 22, 0.52)';
      outerStop1 = 'rgba(101, 163, 13, 0.2)';
      coreStop0 = 'rgba(217, 249, 157, 0.84)';
      sparkColor = 'rgba(190, 242, 100, 0.88)';
      baseLenMult = 2.45;
      widthMult = 0.8;
    } else if (enemy.type === 'eucrito') {
      outerStop0 = 'rgba(234, 88, 12, 0.72)';
      outerStop1 = 'rgba(185, 28, 28, 0.28)';
      coreStop0 = 'rgba(254, 240, 138, 0.94)';
      sparkColor = 'rgba(251, 146, 60, 0.95)';
      baseLenMult = 2.85;
      widthMult = 0.92;
    } else if (enemy.type === 'diogenito') {
      outerStop0 = 'rgba(153, 27, 27, 0.65)';
      outerStop1 = 'rgba(69, 10, 10, 0.26)';
      coreStop0 = 'rgba(248, 113, 113, 0.8)';
      sparkColor = 'rgba(239, 68, 68, 0.82)';
      baseLenMult = 2.45;
      widthMult = 0.94;
    } else if (enemy.type === 'bolido') {
      outerStop0 = 'rgba(250, 204, 21, 0.92)';
      outerStop1 = 'rgba(254, 240, 138, 0.44)';
      coreStop0 = 'rgba(255, 255, 255, 0.98)';
      sparkColor = 'rgba(254, 249, 195, 0.98)';
      baseLenMult = 3.55;
      widthMult = 1.04;
    }

    const rTrail = enemy.radius;
    const flickerA = Math.sin(time * 22 + enemy.id * 1.7);
    const flickerB = Math.cos(time * 31 + enemy.id * 2.3);
    const trailLen = rTrail * baseLenMult + flickerA * rTrail * 0.22;
    const halfW = rTrail * widthMult * (1 + flickerB * 0.06);
    const swayTipX = flickerB * rTrail * 0.14;

    // 1. Outer billowing plume with smooth gradient fade
    const outerGrad = ctx.createLinearGradient(0, rTrail * 0.15, 0, -trailLen);
    outerGrad.addColorStop(0, outerStop0);
    outerGrad.addColorStop(0.48, outerStop1);
    outerGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.moveTo(-halfW, rTrail * 0.08);
    ctx.bezierCurveTo(
      -halfW * 0.95,
      -trailLen * 0.34,
      -halfW * 0.28 + swayTipX * 0.5,
      -trailLen * 0.72,
      swayTipX,
      -trailLen
    );
    ctx.bezierCurveTo(
      halfW * 0.28 + swayTipX * 0.5,
      -trailLen * 0.72,
      halfW * 0.95,
      -trailLen * 0.34,
      halfW,
      rTrail * 0.08
    );
    ctx.closePath();
    ctx.fill();

    // 2. Side atmospheric wisps curling off the edges
    const wispLen = trailLen * 0.68;
    ctx.fillStyle = outerStop1;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.98, 0);
    ctx.quadraticCurveTo(
      -halfW * 1.18,
      -wispLen * 0.45,
      -halfW * 0.45 + flickerA * rTrail * 0.1,
      -wispLen
    );
    ctx.quadraticCurveTo(-halfW * 0.65, -wispLen * 0.4, -halfW * 0.42, 0);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(halfW * 0.98, 0);
    ctx.quadraticCurveTo(
      halfW * 1.18,
      -wispLen * 0.45,
      halfW * 0.45 - flickerA * rTrail * 0.1,
      -wispLen
    );
    ctx.quadraticCurveTo(halfW * 0.65, -wispLen * 0.4, halfW * 0.42, 0);
    ctx.closePath();
    ctx.fill();

    // 3. Hot luminous inner core
    const coreLen = trailLen * 0.58;
    const coreHalfW = halfW * 0.48;
    const coreGrad = ctx.createLinearGradient(0, rTrail * 0.1, 0, -coreLen);
    coreGrad.addColorStop(0, coreStop0);
    coreGrad.addColorStop(0.55, outerStop0);
    coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.moveTo(-coreHalfW, rTrail * 0.05);
    ctx.bezierCurveTo(
      -coreHalfW * 0.8,
      -coreLen * 0.4,
      swayTipX * 0.35 - coreHalfW * 0.2,
      -coreLen * 0.78,
      swayTipX * 0.55,
      -coreLen
    );
    ctx.bezierCurveTo(
      swayTipX * 0.35 + coreHalfW * 0.2,
      -coreLen * 0.78,
      coreHalfW * 0.8,
      -coreLen * 0.4,
      coreHalfW,
      rTrail * 0.05
    );
    ctx.closePath();
    ctx.fill();

    // 4. Trailing embers / ionized motes streaming up the wake
    ctx.fillStyle = sparkColor;
    for (let s = 0; s < 4; s++) {
      const progress = (time * 2.3 + s * 0.26 + (enemy.id % 11) * 0.09) % 1;
      const py = -rTrail * 0.35 - progress * trailLen * 0.92;
      const spread = halfW * 0.68 * (1 - progress * 0.55);
      const px =
        Math.sin(progress * 9 + s * 2.1 + enemy.id) * spread +
        swayTipX * progress;
      const sparkR = Math.max(0.8, rTrail * 0.11 * (1 - progress * 0.78));
      ctx.globalAlpha = cloakVis * (1 - progress) * 0.85;
      ctx.beginPath();
      ctx.arc(px, py, sparkR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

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
    if (enemy.splitVariant === 'basalt') {
      // Split Child 1: Dark volcanic basalt meteor (sad)
      ctx.fillStyle = flash ? '#ffffff' : '#292524';
      ctx.strokeStyle = flash ? '#ffffff' : '#57534e';
      ctx.lineWidth = 2.4;
      drawPolygonMeteor(ctx, r, 9, 0.16);
      ctx.fill();
      ctx.stroke();

      if (!flash) {
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.arc(-r * 0.35, -r * 0.32, r * 0.22, 0, Math.PI * 2);
        ctx.arc(r * 0.36, r * 0.34, r * 0.17, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#44403c';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.6, r * 0.1);
        ctx.lineTo(-r * 0.18, r * 0.26);
        ctx.lineTo(r * 0.2, r * 0.05);
        ctx.stroke();
      }
    } else if (enemy.splitVariant === 'iron') {
      // Split Child 2: Bright metallic iron meteor (happy)
      const ironGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.28, 2, 0, 0, r * 1.1);
      if (flash) {
        ironGrad.addColorStop(0, '#ffffff');
        ironGrad.addColorStop(1, '#ffffff');
      } else {
        ironGrad.addColorStop(0, '#e2e8f0');
        ironGrad.addColorStop(0.55, '#94a3b8');
        ironGrad.addColorStop(1, '#475569');
      }
      ctx.fillStyle = ironGrad;
      ctx.strokeStyle = flash ? '#ffffff' : '#cbd5e1';
      ctx.lineWidth = 2.4;
      drawPolygonMeteor(ctx, r, 8, 0.09);
      ctx.fill();
      ctx.stroke();

      if (!flash) {
        ctx.fillStyle = '#f1f5f9';
        ctx.beginPath();
        ctx.arc(-r * 0.32, -r * 0.38, r * 0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#334155';
        for (const [rx, ry] of [
          [-r * 0.62, r * 0.2],
          [r * 0.62, -r * 0.18],
          [r * 0.18, r * 0.66],
        ]) {
          ctx.beginPath();
          ctx.arc(rx, ry, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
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
  } else if (enemy.type === 'enstatito') {
    const cloakStrength = 1 - cloakVis;

    // 1. Subtle optical glass camouflage refraction layer (very low opacity when cloaked)
    if (cloakStrength > 0.02 && !flash) {
      ctx.save();
      drawPolygonMeteor(ctx, r, 9, 0.14);
      ctx.clip();

      // Un-rotate before sampling background canvas so lens magnification bends naturally
      ctx.rotate(-enemy.rotation);
      const tm = ctx.getTransform();
      if (Math.abs(tm.b) < 0.08 && Math.abs(tm.c) < 0.08) {
        const scaleX = Math.hypot(tm.a, tm.b) || 1;
        const scaleY = Math.hypot(tm.c, tm.d) || 1;
        const halfW = r * 1.15 * scaleX;
        const halfH = r * 1.15 * scaleY;
        const srcHalfW = halfW * 0.72;
        const srcHalfH = halfH * 0.72;
        const wobbleX = Math.sin(time * 4.5 + enemy.id) * 4;
        const wobbleY = Math.cos(time * 3.7 + enemy.id) * 4;
        const sx = tm.e - srcHalfW + wobbleX;
        const sy = tm.f - srcHalfH + wobbleY;

        if (
          sx >= 2 &&
          sy >= 2 &&
          sx + srcHalfW * 2 <= ctx.canvas.width - 2 &&
          sy + srcHalfH * 2 <= ctx.canvas.height - 2
        ) {
          ctx.globalAlpha = cloakStrength * 0.22;
          ctx.drawImage(
            ctx.canvas,
            sx,
            sy,
            srcHalfW * 2,
            srcHalfH * 2,
            -r * 1.16,
            -r * 1.16,
            r * 2.32,
            r * 2.32
          );
        }
      }

      // Faint wavy glass caustics & specular refraction lines
      ctx.globalAlpha = cloakStrength * 0.26;
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.08)';
      ctx.lineWidth = 1.4;
      const waveShift = Math.sin(time * 5 + enemy.id) * r * 0.18;
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, -r * 0.35 + waveShift);
      ctx.quadraticCurveTo(0, -r * 0.05 - waveShift, r * 0.85, -r * 0.32 + waveShift);
      ctx.moveTo(-r * 0.75, r * 0.32 - waveShift);
      ctx.quadraticCurveTo(0, r * 0.55 + waveShift, r * 0.75, r * 0.28 - waveShift);
      ctx.stroke();

      // Very faint diagonal glass highlight glare
      ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.beginPath();
      ctx.moveTo(-r * 0.75, -r * 0.9);
      ctx.lineTo(-r * 0.25, -r * 0.9);
      ctx.lineTo(r * 0.55, r * 0.9);
      ctx.lineTo(r * 0.1, r * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Subtle prismatic glass rim silhouette
      ctx.save();
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.06 * cloakStrength).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      drawPolygonMeteor(ctx, r, 9, 0.14);
      ctx.stroke();

      ctx.strokeStyle = `rgba(163, 230, 53, ${(0.025 * cloakStrength).toFixed(2)})`;
      ctx.lineWidth = 1;
      drawPolygonMeteor(ctx, r * 0.94, 9, 0.14);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Visible reptilian silicate meteor shell (fades out on cloak, snaps back on hit)
    if (cloakVis > 0.02 || flash) {
      ctx.save();
      ctx.globalAlpha = flash ? 1 : cloakVis;
      ctx.fillStyle = flash ? '#ffffff' : '#3f4f3c';
      ctx.strokeStyle = flash ? '#ffffff' : '#1a2e1a';
      ctx.lineWidth = 2.5;
      drawPolygonMeteor(ctx, r, 9, 0.14);
      ctx.fill();
      ctx.stroke();

      if (!flash) {
        // Reptilian scale plates & translucent silicate veins
        ctx.fillStyle = '#556b4d';
        ctx.beginPath();
        ctx.arc(-r * 0.42, -r * 0.36, r * 0.19, 0, Math.PI * 2);
        ctx.arc(r * 0.44, -r * 0.32, r * 0.15, 0, Math.PI * 2);
        ctx.arc(-r * 0.36, r * 0.4, r * 0.14, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#a3e635';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, -r * 0.12);
        ctx.lineTo(-r * 0.48, -r * 0.25);
        ctx.moveTo(r * 0.72, -r * 0.1);
        ctx.lineTo(r * 0.5, -r * 0.24);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (enemy.type === 'eucrito') {
    // Volcanic basalt shell cracked with glowing molten magma rivers
    if (!flash) {
      const heatPulse = 0.28 + 0.14 * Math.sin(time * 7 + enemy.id);
      const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.48);
      aura.addColorStop(0, `rgba(249, 115, 22, ${heatPulse.toFixed(2)})`);
      aura.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.48, 0, Math.PI * 2);
      ctx.fill();
    }

    const shellGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.15, 0, 0, r);
    if (flash) {
      shellGrad.addColorStop(0, '#ffffff');
      shellGrad.addColorStop(1, '#ffffff');
    } else {
      shellGrad.addColorStop(0, '#44403c');
      shellGrad.addColorStop(0.65, '#292524');
      shellGrad.addColorStop(1, '#1c1917');
    }
    ctx.fillStyle = shellGrad;
    ctx.strokeStyle = flash ? '#ffffff' : '#ea580c';
    ctx.lineWidth = 2.6;
    drawPolygonMeteor(ctx, r, 10, 0.14);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      // Glowing molten magma veins across volcanic basalt shell
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, -r * 0.42);
      ctx.lineTo(-r * 0.28, -r * 0.18);
      ctx.lineTo(-r * 0.48, r * 0.42);
      ctx.moveTo(r * 0.68, -r * 0.34);
      ctx.lineTo(r * 0.3, -r * 0.08);
      ctx.lineTo(r * 0.52, r * 0.48);
      ctx.moveTo(-r * 0.12, -r * 0.78);
      ctx.lineTo(r * 0.06, -r * 0.42);
      ctx.stroke();

      // Bright incandescent inner magma core along the fissures
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, -r * 0.4);
      ctx.lineTo(-r * 0.28, -r * 0.18);
      ctx.lineTo(-r * 0.45, r * 0.38);
      ctx.moveTo(r * 0.64, -r * 0.32);
      ctx.lineTo(r * 0.3, -r * 0.08);
      ctx.lineTo(r * 0.49, r * 0.44);
      ctx.stroke();

      // Volcanic crater vents glowing amber
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(-r * 0.48, -r * 0.46, r * 0.1, 0, Math.PI * 2);
      ctx.arc(r * 0.48, r * 0.42, r * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (enemy.type === 'diogenito') {
    // Huge dense dark stone monolith with reflective crimson-mirror facets
    if (!flash) {
      const sheenPulse = 0.16 + 0.1 * Math.sin(time * 4.5 + enemy.id);
      const aura = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r * 1.38);
      aura.addColorStop(0, `rgba(239, 68, 68, ${sheenPulse.toFixed(2)})`);
      aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.38, 0, Math.PI * 2);
      ctx.fill();
    }

    const darkRockGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
    if (flash) {
      darkRockGrad.addColorStop(0, '#ffffff');
      darkRockGrad.addColorStop(1, '#ffffff');
    } else {
      darkRockGrad.addColorStop(0, '#3f3f46');
      darkRockGrad.addColorStop(0.55, '#27272a');
      darkRockGrad.addColorStop(1, '#09090b');
    }
    ctx.fillStyle = darkRockGrad;
    ctx.strokeStyle = flash ? '#ffffff' : '#52525b';
    ctx.lineWidth = 3.2;
    drawPolygonMeteor(ctx, r, 11, 0.15);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      // Heavy chiseled dark rock plates & deep shadow craters
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(-r * 0.48, -r * 0.34, r * 0.18, 0, Math.PI * 2);
      ctx.arc(r * 0.45, -r * 0.42, r * 0.14, 0, Math.PI * 2);
      ctx.arc(-r * 0.38, r * 0.46, r * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Mirror-like dark crystal facets & subtle crimson reflection rim
      ctx.strokeStyle = 'rgba(228, 228, 231, 0.38)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, -r * 0.48);
      ctx.lineTo(-r * 0.26, -r * 0.72);
      ctx.moveTo(r * 0.28, -r * 0.66);
      ctx.lineTo(r * 0.68, -r * 0.32);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
      ctx.lineWidth = 1.6;
      drawPolygonMeteor(ctx, r * 0.88, 11, 0.12);
      ctx.stroke();
    }
  } else if (enemy.type === 'bolido') {
    const pulse = 1 + 0.16 * Math.sin(time * 22 + enemy.id);
    if (!flash) {
      // Intense radiant white-gold flare halo
      const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.95 * pulse);
      halo.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      halo.addColorStop(0.42, 'rgba(254, 240, 138, 0.65)');
      halo.addColorStop(0.75, 'rgba(250, 204, 21, 0.24)');
      halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.95 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    const bolidoGrad = ctx.createRadialGradient(-r * 0.18, -r * 0.18, r * 0.08, 0, 0, r);
    if (flash) {
      bolidoGrad.addColorStop(0, '#ffffff');
      bolidoGrad.addColorStop(1, '#ffffff');
    } else {
      bolidoGrad.addColorStop(0, '#ffffff');
      bolidoGrad.addColorStop(0.45, '#fef08a');
      bolidoGrad.addColorStop(0.82, '#facc15');
      bolidoGrad.addColorStop(1, '#ea580c');
    }
    ctx.fillStyle = bolidoGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    drawPolygonMeteor(ctx, r, 10, 0.2);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      // Crosshair flare beams + bright internal energy cracks
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 1.38 * pulse, 0);
      ctx.lineTo(r * 1.38 * pulse, 0);
      ctx.moveTo(0, -r * 1.38 * pulse);
      ctx.lineTo(0, r * 1.38 * pulse);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();

  // Expressive Face (upright, eyes track Antonio slightly!)
  if (enemy.hitFlash <= 0 && (enemy.type !== 'enstatito' || cloakVis > 0.06)) {
    ctx.save();
    if (enemy.type === 'enstatito') {
      ctx.globalAlpha = cloakVis;
    }
    drawMeteorFace(ctx, enemy, player, time);
    ctx.restore();
  }

  // Crackling electric cage when paralyzed by Arco Paralisante
  if ((enemy.paralyzeTimer ?? 0) > 0 && (enemy.type !== 'enstatito' || cloakVis > 0.12)) {
    ctx.save();
    const pr = enemy.radius * 1.15;
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.9)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let arc = 0; arc < 3; arc++) {
      const baseAng = time * 16 + enemy.id * 1.3 + arc * ((Math.PI * 2) / 3);
      const midAng = baseAng + 0.55;
      const endAng = baseAng + 1.1;
      const x1 = Math.cos(baseAng) * (pr * 0.88);
      const y1 = Math.sin(baseAng) * (pr * 0.88);
      const mx = Math.cos(midAng) * (pr * 1.18);
      const my = Math.sin(midAng) * (pr * 1.18);
      const x2 = Math.cos(endAng) * (pr * 0.92);
      const y2 = Math.sin(endAng) * (pr * 0.92);
      ctx.moveTo(x1, y1);
      ctx.lineTo(mx, my);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(192, 132, 252, 0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, pr * 0.98, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Mini HP bar when damaged (hidden while cloaked so invisibility stays authentic)
  if (enemy.hp < enemy.maxHp && (enemy.type !== 'enstatito' || cloakVis > 0.2)) {
    const barW = enemy.radius * 1.6;
    const barH = 4;
    const pct = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(-barW / 2, -enemy.radius - 11, barW, barH);
    ctx.fillStyle =
      enemy.type === 'acondrito'
        ? '#f97316'
        : enemy.type === 'eucrito'
          ? '#fb923c'
          : enemy.type === 'diogenito'
            ? '#ef4444'
            : enemy.type === 'enstatito'
              ? '#a3e635'
              : enemy.type === 'bolido'
                ? '#fde047'
                : '#38bdf8';
    ctx.fillRect(-barW / 2, -enemy.radius - 11, barW * pct, barH);
  }

  // Target Mark indicator (Marca Vital / Ressonância Crítica Fichas)
  if ((enemy.markedTimer ?? 0) > 0) {
    drawTargetMarkReticle(ctx, enemy.radius + 9, time);
  }

  // Brief spawn immunity shimmer (Mesossiderito split children for 0.5s)
  if ((enemy.spawnInvulnTimer ?? 0) > 0) {
    const pulse = 0.55 + 0.4 * Math.sin(time * 36);
    ctx.save();
    ctx.strokeStyle = `rgba(226, 232, 240, ${pulse.toFixed(2)})`;
    ctx.fillStyle = `rgba(226, 232, 240, ${(pulse * 0.2).toFixed(2)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius + 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawTargetMarkReticle(
  ctx: CanvasRenderingContext2D,
  radius: number,
  time: number
): void {
  const pulse = 1 + 0.08 * Math.sin(time * 9);
  const r = radius * pulse;
  ctx.save();
  ctx.rotate(time * 1.4);
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 4 cardinal crosshair ticks
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r - 5), Math.sin(a) * (r - 5));
    ctx.lineTo(Math.cos(a) * (r + 4), Math.sin(a) * (r + 4));
    ctx.stroke();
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
    if (enemy.splitVariant === 'basalt') {
      // Split Sad Basalt Meteor
      ctx.fillStyle = '#e7e5e4';
      ctx.beginPath();
      ctx.arc(-eyeSpread, eyeY, r * 0.18, 0, Math.PI * 2);
      ctx.arc(eyeSpread, eyeY, r * 0.18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-eyeSpread + lookX * 0.4, eyeY + 1 + lookY * 0.4, r * 0.085, 0, Math.PI * 2);
      ctx.arc(eyeSpread + lookX * 0.4, eyeY + 1 + lookY * 0.4, r * 0.085, 0, Math.PI * 2);
      ctx.fill();

      // Drooping sad brows
      ctx.strokeStyle = '#a8a29e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-eyeSpread - 4, eyeY - 2.5);
      ctx.lineTo(-eyeSpread + 3.5, eyeY - 6);
      ctx.moveTo(eyeSpread + 4, eyeY - 2.5);
      ctx.lineTo(eyeSpread - 3.5, eyeY - 6);
      ctx.stroke();

      // Small tear glint under left eye
      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.beginPath();
      ctx.arc(-eyeSpread - 1.5, eyeY + r * 0.24, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Downturned sad frown
      ctx.strokeStyle = '#a8a29e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, r * 0.46, r * 0.26, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    } else if (enemy.splitVariant === 'iron') {
      // Split Happy Iron Meteor
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-eyeSpread, eyeY, r * 0.18, 0, Math.PI * 2);
      ctx.arc(eyeSpread, eyeY, r * 0.18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-eyeSpread + lookX * 0.4, eyeY - 0.5 + lookY * 0.4, r * 0.085, 0, Math.PI * 2);
      ctx.arc(eyeSpread + lookX * 0.4, eyeY - 0.5 + lookY * 0.4, r * 0.085, 0, Math.PI * 2);
      ctx.fill();

      // Cheerful raised brows
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-eyeSpread - 4, eyeY - 4.5);
      ctx.lineTo(-eyeSpread + 3.5, eyeY - 6.5);
      ctx.moveTo(eyeSpread - 3.5, eyeY - 6.5);
      ctx.lineTo(eyeSpread + 4, eyeY - 4.5);
      ctx.stroke();

      // Big cheerful smile
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, r * 0.18, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else {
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
  } else if (enemy.type === 'enstatito') {
    // Reptilian face: heavy scaled brow, vertical-slit amber-lime eyes, nostrils, fanged snout
    ctx.fillStyle = '#d9f99d';
    ctx.beginPath();
    ctx.ellipse(-eyeSpread, eyeY, r * 0.19, r * 0.15, -0.18, 0, Math.PI * 2);
    ctx.ellipse(eyeSpread, eyeY, r * 0.19, r * 0.15, 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Sharp vertical reptilian slit pupils
    ctx.fillStyle = '#052e16';
    ctx.beginPath();
    ctx.ellipse(
      -eyeSpread + lookX * 0.45,
      eyeY + lookY * 0.45,
      r * 0.045,
      r * 0.13,
      0,
      0,
      Math.PI * 2
    );
    ctx.ellipse(
      eyeSpread + lookX * 0.45,
      eyeY + lookY * 0.45,
      r * 0.045,
      r * 0.13,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Heavy scaly brow ridges
    ctx.strokeStyle = '#1a2e1a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 6, eyeY - 6);
    ctx.lineTo(-eyeSpread + 5, eyeY - 2.5);
    ctx.moveTo(eyeSpread + 6, eyeY - 6);
    ctx.lineTo(eyeSpread - 5, eyeY - 2.5);
    ctx.stroke();

    // Reptilian nostrils
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.arc(-r * 0.09, r * 0.11, 1.4, 0, Math.PI * 2);
    ctx.arc(r * 0.09, r * 0.11, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Predatory snout mouth with small fangs
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, r * 0.3);
    ctx.lineTo(-r * 0.18, r * 0.37);
    ctx.lineTo(0, r * 0.31);
    ctx.lineTo(r * 0.18, r * 0.37);
    ctx.lineTo(r * 0.38, r * 0.3);
    ctx.stroke();

    ctx.fillStyle = '#f7fee7';
    ctx.beginPath();
    ctx.moveTo(-r * 0.25, r * 0.35);
    ctx.lineTo(-r * 0.2, r * 0.47);
    ctx.lineTo(-r * 0.14, r * 0.36);
    ctx.moveTo(r * 0.14, r * 0.36);
    ctx.lineTo(r * 0.2, r * 0.47);
    ctx.lineTo(r * 0.25, r * 0.35);
    ctx.fill();
  } else if (enemy.type === 'eucrito') {
    // Smoldering magma eyes + fierce volcanic grin
    ctx.fillStyle = '#431407';
    ctx.beginPath();
    ctx.ellipse(-eyeSpread, eyeY, r * 0.2, r * 0.16, 0.15, 0, Math.PI * 2);
    ctx.ellipse(eyeSpread, eyeY, r * 0.2, r * 0.16, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(-eyeSpread, eyeY, r * 0.16, r * 0.12, 0.15, 0, Math.PI * 2);
    ctx.ellipse(eyeSpread, eyeY, r * 0.16, r * 0.12, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-eyeSpread + lookX * 0.55, eyeY + lookY * 0.55, r * 0.08, 0, Math.PI * 2);
    ctx.arc(eyeSpread + lookX * 0.55, eyeY + lookY * 0.55, r * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Angry basalt brow ridges
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 7, eyeY - 6);
    ctx.lineTo(-eyeSpread + 5, eyeY - 1.5);
    ctx.moveTo(eyeSpread + 7, eyeY - 6);
    ctx.lineTo(eyeSpread - 5, eyeY - 1.5);
    ctx.stroke();

    // Glowing molten furnace mouth
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.roundRect(-r * 0.34, r * 0.22, r * 0.68, r * 0.2, r * 0.09);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.roundRect(-r * 0.24, r * 0.26, r * 0.48, r * 0.1, r * 0.05);
    ctx.fill();
  } else if (enemy.type === 'diogenito') {
    // Heavy stoic dark stone face with crimson reflective eyes
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.roundRect(-eyeSpread - r * 0.2, eyeY - r * 0.11, r * 0.4, r * 0.22, 4);
    ctx.roundRect(eyeSpread - r * 0.2, eyeY - r * 0.11, r * 0.4, r * 0.22, 4);
    ctx.fill();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-eyeSpread + lookX * 0.5, eyeY + lookY * 0.4, r * 0.1, 0, Math.PI * 2);
    ctx.arc(eyeSpread + lookX * 0.5, eyeY + lookY * 0.4, r * 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fecaca';
    ctx.beginPath();
    ctx.arc(-eyeSpread + lookX * 0.65, eyeY + lookY * 0.45, r * 0.045, 0, Math.PI * 2);
    ctx.arc(eyeSpread + lookX * 0.65, eyeY + lookY * 0.45, r * 0.045, 0, Math.PI * 2);
    ctx.fill();

    // Thick heavy stone brow
    ctx.strokeStyle = '#52525b';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - r * 0.22, eyeY - r * 0.14);
    ctx.lineTo(-eyeSpread + r * 0.2, eyeY - r * 0.08);
    ctx.moveTo(eyeSpread + r * 0.22, eyeY - r * 0.14);
    ctx.lineTo(eyeSpread - r * 0.2, eyeY - r * 0.08);
    ctx.stroke();

    // Heavy clenched monolith mouth
    ctx.strokeStyle = '#71717a';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-r * 0.34, r * 0.3);
    ctx.lineTo(r * 0.34, r * 0.3);
    ctx.stroke();
  } else if (enemy.type === 'bolido') {
    // Super bright ecstatic face ready to burst into radiant light
    ctx.fillStyle = '#713f12';
    ctx.beginPath();
    ctx.arc(-eyeSpread, eyeY, r * 0.16, 0, Math.PI * 2);
    ctx.arc(eyeSpread, eyeY, r * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-eyeSpread + lookX * 0.4, eyeY + lookY * 0.4, r * 0.085, 0, Math.PI * 2);
    ctx.arc(eyeSpread + lookX * 0.4, eyeY + lookY * 0.4, r * 0.085, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#713f12';
    ctx.beginPath();
    ctx.arc(0, r * 0.25, r * 0.19, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(0, r * 0.28, r * 0.09, 0, Math.PI);
    ctx.fill();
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
          : boss.type === 'chelyabinsk'
            ? '#fef08a'
            : boss.type === 'ensisheim'
              ? '#cbd5e1'
              : boss.type === 'willamette'
                ? '#ea580c'
                : boss.type === 'barringer'
                  ? '#eab308'
                  : boss.type === 'allende'
                    ? '#818cf8'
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
  } else if (boss.type === 'chelyabinsk') {
    drawChelyabinskBoss(ctx, boss, time);
  } else if (boss.type === 'ensisheim') {
    drawEnsisheimBoss(ctx, boss, player, time);
  } else if (boss.type === 'willamette') {
    drawWillametteBoss(ctx, boss, player, time);
  } else if (boss.type === 'barringer') {
    drawBarringerBoss(ctx, boss, player, time);
  } else if (boss.type === 'allende') {
    drawAllendeBoss(ctx, boss, player, time);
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

  if ((boss.markedTimer ?? 0) > 0 && !boss.dying) {
    drawTargetMarkReticle(ctx, boss.radius + 14, time);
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

const SHOOTING_STAR_PALETTES = {
  red: {
    trailRgb: '248, 113, 113',
    auraInner: 'rgba(254, 226, 226, 0.96)',
    auraMid: 'rgba(239, 68, 68, 0.6)',
    auraOuter: 'rgba(220, 38, 38, 0)',
    fill: '#ef4444',
    stroke: '#fecaca',
  },
  blue: {
    trailRgb: '56, 189, 248',
    auraInner: 'rgba(224, 242, 254, 0.96)',
    auraMid: 'rgba(56, 189, 248, 0.6)',
    auraOuter: 'rgba(37, 99, 235, 0)',
    fill: '#38bdf8',
    stroke: '#e0f2fe',
  },
  green: {
    trailRgb: '74, 222, 128',
    auraInner: 'rgba(220, 252, 231, 0.96)',
    auraMid: 'rgba(34, 197, 94, 0.6)',
    auraOuter: 'rgba(22, 163, 74, 0)',
    fill: '#22c55e',
    stroke: '#dcfce7',
  },
  yellow: {
    trailRgb: '250, 204, 21',
    auraInner: 'rgba(254, 249, 195, 0.95)',
    auraMid: 'rgba(250, 204, 21, 0.55)',
    auraOuter: 'rgba(234, 179, 8, 0)',
    fill: '#facc15',
    stroke: '#fef08a',
  },
} as const;

function drawShootingStar(
  ctx: CanvasRenderingContext2D,
  star: ShootingStar,
  time: number
): void {
  const palette = SHOOTING_STAR_PALETTES[star.variant ?? 'yellow'];
  ctx.save();

  // Luminous colored comet trail
  if (star.trail.length > 1) {
    for (let i = 0; i < star.trail.length - 1; i++) {
      const p1 = star.trail[i];
      const p2 = star.trail[i + 1];
      const t = 1 - i / star.trail.length;
      ctx.strokeStyle = `rgba(${palette.trailRgb}, ${(t * 0.72).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.5, t * 14);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  }

  ctx.translate(star.x, star.y);

  // Outer aura pulse
  const pulse = 1 + 0.14 * Math.sin(time * 12);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, star.radius * 1.9 * pulse);
  glow.addColorStop(0, palette.auraInner);
  glow.addColorStop(0.4, palette.auraMid);
  glow.addColorStop(1, palette.auraOuter);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, star.radius * 1.9 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Spinning 5-point shooting star body
  ctx.rotate(star.rotation);
  const outerR = 17;
  const innerR = 7.5;
  ctx.fillStyle = palette.fill;
  ctx.strokeStyle = palette.stroke;
  ctx.lineWidth = 2.2;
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

function drawChelyabinskBoss(
  ctx: CanvasRenderingContext2D,
  boss: Boss,
  time: number
): void {
  const r = boss.radius;
  const flash = boss.hitFlash > 0;
  const isCharging = boss.chelyabinskState === 'charging_flash';
  const chargePulse = isCharging ? 0.5 + 0.5 * Math.sin(time * 36) : 0;
  const spin = boss.spinAngle ?? time * 2.2;

  // Blinding white-gold outer stellar halo
  const haloRadius = r * (isCharging ? 2.4 + chargePulse * 0.45 : 1.95);
  const halo = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, haloRadius);
  halo.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  halo.addColorStop(0.38, 'rgba(254, 249, 195, 0.65)');
  halo.addColorStop(0.7, 'rgba(253, 224, 71, 0.22)');
  halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
  ctx.fill();

  // Converging warning rings when charging Flashbang
  if (isCharging && !boss.dying) {
    const prog = 1 - Math.max(0, (boss.chelyabinskTimer ?? 0) / 1.05);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 + prog * 0.45).toFixed(2)})`;
    ctx.lineWidth = 2.5 + prog * 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * (2.2 - prog * 1.15), 0, Math.PI * 2);
    ctx.stroke();

    // Crosshair lens-flare spikes
    const flareLen = r * (1.8 + prog * 1.4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.moveTo(-flareLen, 0);
    ctx.lineTo(0, -6);
    ctx.lineTo(flareLen, 0);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -flareLen);
    ctx.lineTo(6, 0);
    ctx.lineTo(0, flareLen);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
  }

  // Spinning white light rays bursting all around Chelyabinsk
  ctx.save();
  ctx.rotate(spin);

  const rayCount = 12;
  for (let i = 0; i < rayCount; i++) {
    const a = (i * Math.PI * 2) / rayCount;
    const isMajor = i % 3 === 0;
    const reach =
      r *
      (isMajor ? 1.85 : 1.45) *
      (isCharging ? 1.25 : 1 + 0.1 * Math.sin(time * 9 + i));
    ctx.save();
    ctx.rotate(a);
    const beamGrad = ctx.createLinearGradient(r * 0.4, 0, reach, 0);
    beamGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    beamGrad.addColorStop(0.55, 'rgba(254, 249, 195, 0.55)');
    beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(r * 0.35, isMajor ? -7 : -4.5);
    ctx.lineTo(reach, 0);
    ctx.lineTo(r * 0.35, isMajor ? 7 : 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Radiant incandescent crystalline meteor silhouette
  const bodyGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 6, 0, 0, r * 1.05);
  if (flash || (isCharging && chargePulse > 0.65)) {
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(1, '#ffffff');
  } else {
    bodyGrad.addColorStop(0, '#fef9c3');
    bodyGrad.addColorStop(0.55, '#fde68a');
    bodyGrad.addColorStop(0.88, '#fbbf24');
    bodyGrad.addColorStop(1, '#d97706');
  }
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  drawPolygonMeteor(ctx, r, 13, 0.08);
  ctx.fill();
  ctx.stroke();

  // Subtle translucent crystalline facets inside (almost blank/smooth surface)
  if (!flash) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.25);
    ctx.lineTo(-r * 0.15, -r * 0.65);
    ctx.moveTo(r * 0.52, r * 0.2);
    ctx.lineTo(r * 0.2, r * 0.62);
    ctx.stroke();
  }

  // Nearly expressionless face: ONLY blinding white light rays pouring out of narrow eyes & mouth
  const eyeY = -r * 0.14;
  const eyeX = r * 0.32;
  const mouthY = r * 0.26;

  // Warm amber shadow rim around the eye & mouth slits so the white beams pop vividly
  ctx.fillStyle = 'rgba(180, 83, 9, 0.52)';
  ctx.beginPath();
  ctx.ellipse(-eyeX, eyeY, 11, 5.2, 0, 0, Math.PI * 2);
  ctx.ellipse(eyeX, eyeY, 11, 5.2, 0, 0, Math.PI * 2);
  ctx.ellipse(0, mouthY, 13, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // White light beams shooting out from both eyes and mouth
  const beamBurst = (bx: number, by: number, w: number, len: number) => {
    const g = ctx.createRadialGradient(bx, by, 1, bx, by, len);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    g.addColorStop(0.45, 'rgba(254, 249, 195, 0.6)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(bx, by, len, w, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  beamBurst(-eyeX, eyeY, 11, 26);
  beamBurst(eyeX, eyeY, 11, 26);
  beamBurst(0, mouthY, 13, 28);

  // Pure white glowing eyes & mouth slits
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-eyeX, eyeY, 8.5, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(eyeX, eyeY, 8.5, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(0, mouthY, 9.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawChainLinks(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  linkSpacing = 12,
  glowColor?: string
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 2) return;
  const angle = Math.atan2(dy, dx);
  const count = Math.max(2, Math.floor(dist / linkSpacing));

  if (glowColor) {
    ctx.save();
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const lx = x1 + dx * t;
    const ly = y1 + dy * t;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(angle + (i % 2 === 0 ? 0.12 : -0.12));
    ctx.fillStyle = i % 2 === 0 ? '#334155' : '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner hollow ring & specular steel gleam
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.5, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, -1, 4.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  }
}

function drawEnsisheimBoss(
  ctx: CanvasRenderingContext2D,
  boss: Boss,
  player: PlayerState,
  time: number
): void {
  const r = boss.radius;
  const flash = boss.hitFlash > 0;
  const state = boss.ensisheimState ?? 'patrol';

  // 1. World-space attack chains (rendered behind/extending from Ensisheim)
  if (!boss.dying) {
    if (state === 'whip_windup' && boss.ensisheimWhipTargets?.length) {
      // Warning aim lines before whipping chains
      const pulse = 0.35 + 0.25 * Math.sin(time * 28);
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 7]);
      for (const tip of boss.ensisheimWhipTargets) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(tip.x - boss.x, tip.y - boss.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    } else if (state === 'whipping' && boss.ensisheimWhipTargets?.length) {
      // Snapping animated articulated chain whips toward targets
      const elapsed = Math.max(0, 0.42 - (boss.ensisheimTimer ?? 0));
      const ext =
        elapsed < 0.1
          ? elapsed / 0.1
          : elapsed < 0.24
            ? 1
            : Math.max(0, 1 - (elapsed - 0.24) / 0.18);
      for (const tip of boss.ensisheimWhipTargets) {
        const tx = (tip.x - boss.x) * ext;
        const ty = (tip.y - boss.y) * ext;
        drawChainLinks(ctx, 0, 10, tx, ty, 13, 'rgba(250, 204, 21, 0.28)');
        // Heavy spiked iron whip tip
        ctx.save();
        ctx.translate(tx, ty);
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (
      (state === 'anchor_windup' || state === 'pull_slam' || state === 'grounded') &&
      boss.ensisheimAnchorPoints?.length
    ) {
      // Heavy chains anchored into the ground yanking Ensisheim downward!
      const jitter = state === 'anchor_windup' ? Math.sin(time * 48) * 2.5 : 0;
      for (let idx = 0; idx < boss.ensisheimAnchorPoints.length; idx++) {
        const ap = boss.ensisheimAnchorPoints[idx];
        const startX = (idx === 0 ? -1 : 1) * (r * 0.72);
        const startY = r * 0.25;
        const endX = ap.x - boss.x + jitter;
        const endY = ap.y - boss.y;
        drawChainLinks(
          ctx,
          startX,
          startY,
          endX,
          endY,
          12,
          state === 'pull_slam' ? 'rgba(250, 204, 21, 0.35)' : 'rgba(148, 163, 184, 0.22)'
        );
        // Iron anchor spike buried in the floor
        ctx.save();
        ctx.translate(endX, endY);
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-10, -8);
        ctx.lineTo(10, -8);
        ctx.lineTo(0, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // 2. Subtle cold steel-prison aura
  const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.6);
  aura.addColorStop(0, 'rgba(148, 163, 184, 0.26)');
  aura.addColorStop(0.65, 'rgba(51, 65, 85, 0.14)');
  aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Dangling broken chains hanging below Ensisheim
  if (!flash) {
    const sway = Math.sin(time * 2.8) * 6;
    drawChainLinks(ctx, -r * 0.56, r * 0.65, -r * 0.68 + sway, r * 1.32, 11);
    drawChainLinks(ctx, r * 0.54, r * 0.65, r * 0.66 - sway, r * 1.28, 11);
  }

  // 3. Grayish weathered stone-iron meteor body
  const rockGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.28, 6, 0, 0, r * 1.08);
  if (flash) {
    rockGrad.addColorStop(0, '#ffffff');
    rockGrad.addColorStop(1, '#f1f5f9');
  } else {
    rockGrad.addColorStop(0, '#94a3b8');
    rockGrad.addColorStop(0.55, '#64748b');
    rockGrad.addColorStop(1, '#334155');
  }
  ctx.fillStyle = rockGrad;
  ctx.strokeStyle = flash ? '#ffffff' : '#0f172a';
  ctx.lineWidth = 3.2;
  drawPolygonMeteor(ctx, r, 14, 0.085);
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Weathered gray craters on upper forehead
    ctx.fillStyle = 'rgba(30, 41, 59, 0.42)';
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 0.56, 8, 0, Math.PI * 2);
    ctx.arc(r * 0.28, -r * 0.62, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // 4. Fierce glowing YELLOW eyes (only visible feature above the chains!)
    const dx = player.x - boss.x;
    const dy = player.y - boss.y;
    const d = Math.hypot(dx, dy) || 1;
    const lx = (dx / d) * 3;
    const ly = (dy / d) * 2.2;

    const eyeY = -r * 0.22;
    const eyeSpread = r * 0.32;

    // Dark recessed eye sockets
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(-eyeSpread, eyeY, 13.5, 8.5, 0.22, 0, Math.PI * 2);
    ctx.ellipse(eyeSpread, eyeY, 13.5, 8.5, -0.22, 0, Math.PI * 2);
    ctx.fill();

    // Yellow outer eye glow
    ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
    ctx.beginPath();
    ctx.arc(-eyeSpread, eyeY, 16, 0, Math.PI * 2);
    ctx.arc(eyeSpread, eyeY, 16, 0, Math.PI * 2);
    ctx.fill();

    // Piercing yellow eyes
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(-eyeSpread, eyeY, 10.5, 6.2, 0.22, 0, Math.PI * 2);
    ctx.ellipse(eyeSpread, eyeY, 10.5, 6.2, -0.22, 0, Math.PI * 2);
    ctx.fill();

    // Intense pale-yellow pupils tracking Antonio
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(-eyeSpread + lx, eyeY + ly, 3.3, 0, Math.PI * 2);
    ctx.arc(eyeSpread + lx, eyeY + ly, 3.3, 0, Math.PI * 2);
    ctx.fill();

    // 5. Heavy metal chains tightly wrapped around Ensisheim, COVERING UP TO ITS MOUTH!
    // Dark shadow behind the chained muzzle band
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.beginPath();
    ctx.roundRect(-r * 0.92, -r * 0.04, r * 1.84, r * 0.88, 18);
    ctx.fill();

    // Criss-crossing wrapped chains over the lower body and mouth
    drawChainLinks(ctx, -r * 0.92, r * 0.02, r * 0.92, r * 0.16, 11);
    drawChainLinks(ctx, -r * 0.95, r * 0.24, r * 0.95, r * 0.08, 11);
    drawChainLinks(ctx, -r * 0.9, r * 0.42, r * 0.9, r * 0.52, 11);
    drawChainLinks(ctx, -r * 0.82, r * 0.64, r * 0.82, r * 0.36, 11);
    drawChainLinks(ctx, -r * 0.65, r * 0.78, r * 0.65, r * 0.72, 11);

    // Heavy iron side shackles / padlocks holding the bindings tight
    for (const side of [-1, 1] as const) {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(side * r * 0.78 - 7, r * 0.12, 14, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(side * r * 0.78 - 2, r * 0.18, 4, 8);
    }
  }
}

function drawWillametteBoss(
  ctx: CanvasRenderingContext2D,
  boss: Boss,
  player: PlayerState,
  time: number
): void {
  const r = boss.radius;
  const flash = boss.hitFlash > 0;
  const isVenting = boss.willametteState === 'smoke_vent';

  // 1. Industrial soot & furnace heat aura behind chassis
  const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.65);
  aura.addColorStop(0, 'rgba(234, 88, 12, 0.22)');
  aura.addColorStop(0.55, 'rgba(71, 85, 105, 0.16)');
  aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // 2. Four industrial smokestack pipes sticking out from behind Willamette
  const pipes = [
    { x: -r * 0.54, tilt: -0.22, h: r * 1.18, w: 12, rusty: true },
    { x: -r * 0.2, tilt: -0.07, h: r * 1.28, w: 13, rusty: false },
    { x: r * 0.2, tilt: 0.07, h: r * 1.28, w: 13, rusty: true },
    { x: r * 0.54, tilt: 0.22, h: r * 1.18, w: 12, rusty: false },
  ];
  for (let i = 0; i < pipes.length; i++) {
    const p = pipes[i];
    const chug = Math.sin(time * (isVenting ? 26 : 11) + i * 1.4) * (isVenting ? 2.5 : 1);
    ctx.save();
    ctx.translate(p.x, -r * 0.38 + chug);
    ctx.rotate(p.tilt);

    if (flash) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ffffff';
    } else {
      const pipeGrad = ctx.createLinearGradient(-p.w * 0.5, 0, p.w * 0.5, 0);
      if (p.rusty) {
        pipeGrad.addColorStop(0, '#7c2d12');
        pipeGrad.addColorStop(0.5, '#9a3412');
        pipeGrad.addColorStop(1, '#431407');
      } else {
        pipeGrad.addColorStop(0, '#475569');
        pipeGrad.addColorStop(0.5, '#94a3b8');
        pipeGrad.addColorStop(1, '#1e293b');
      }
      ctx.fillStyle = pipeGrad;
      ctx.strokeStyle = '#0f172a';
    }
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-p.w * 0.5, -p.h * 0.72, p.w, p.h * 0.72, 2);
    ctx.fill();
    ctx.stroke();

    // Flanged soot rim at top of pipe
    if (!flash) {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-p.w * 0.66, -p.h * 0.72 - 5, p.w * 1.32, 7, 2);
      ctx.fill();
      ctx.stroke();

      // Subtle glowing coal heat inside chimney top when venting
      if (isVenting) {
        ctx.fillStyle = 'rgba(249, 115, 22, 0.8)';
        ctx.fillRect(-p.w * 0.4, -p.h * 0.72 - 4, p.w * 0.8, 3);
      }
    }
    ctx.restore();
  }

  // 3. Heavy Industrial Steel Chassis Body (rounded heavy iron silhouette)
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.74, -r * 0.76);
    ctx.lineTo(0, -r * 0.92);
    ctx.lineTo(r * 0.74, -r * 0.76);
    ctx.lineTo(r * 0.98, -r * 0.22);
    ctx.lineTo(r * 0.88, r * 0.54);
    ctx.lineTo(r * 0.42, r * 0.88);
    ctx.lineTo(-r * 0.42, r * 0.88);
    ctx.lineTo(-r * 0.88, r * 0.54);
    ctx.lineTo(-r * 0.98, -r * 0.22);
    ctx.closePath();
  };

  if (flash) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    bodyPath();
    ctx.fill();
    ctx.stroke();
    return;
  }

  ctx.save();
  bodyPath();
  ctx.clip();

  // Base brushed iron background
  const steelBase = ctx.createLinearGradient(-r, -r, r, r);
  steelBase.addColorStop(0, '#94a3b8');
  steelBase.addColorStop(0.5, '#64748b');
  steelBase.addColorStop(1, '#334155');
  ctx.fillStyle = steelBase;
  ctx.fillRect(-r * 1.1, -r * 1.1, r * 2.2, r * 2.2);

  // Patchwork welded steel & rusted plates (some clean steel, some heavily corroded)
  const plates = [
    // Top-left heavily rusted plate
    { x: -r * 1.02, y: -r * 0.95, w: r * 0.98, h: r * 0.65, c1: '#9a3412', c2: '#5a1e0a' },
    // Top-right cleaner brushed steel plate
    { x: -r * 0.04, y: -r * 0.95, w: r * 1.06, h: r * 0.62, c1: '#cbd5e1', c2: '#64748b' },
    // Mid-left weathered steel with mild rust tint
    { x: -r * 1.02, y: -r * 0.3, w: r * 0.9, h: r * 0.75, c1: '#78716c', c2: '#44403c' },
    // Mid-right oxidized rusty slab
    { x: r * 0.14, y: -r * 0.33, w: r * 0.9, h: r * 0.78, c1: '#b45309', c2: '#7c2d12' },
    // Bottom-left steel plate
    { x: -r * 0.95, y: r * 0.45, w: r * 1.02, h: r * 0.55, c1: '#64748b', c2: '#334155' },
    // Bottom-right rusted plate
    { x: r * 0.07, y: r * 0.45, w: r * 0.95, h: r * 0.55, c1: '#9a3412', c2: '#431407' },
  ];
  for (const pl of plates) {
    const pg = ctx.createLinearGradient(pl.x, pl.y, pl.x + pl.w, pl.y + pl.h);
    pg.addColorStop(0, pl.c1);
    pg.addColorStop(1, pl.c2);
    ctx.fillStyle = pg;
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);
  }

  // Extra corroded rust blotches across joints
  ctx.fillStyle = 'rgba(124, 45, 18, 0.48)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.42, -r * 0.48, 16, 9, 0.3, 0, Math.PI * 2);
  ctx.ellipse(r * 0.48, -r * 0.1, 14, 11, -0.4, 0, Math.PI * 2);
  ctx.ellipse(-r * 0.25, r * 0.62, 18, 8, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Industrial metal rivets along armor seams
  const rivets: Array<[number, number]> = [
    [-r * 0.65, -r * 0.68],
    [-r * 0.22, -r * 0.75],
    [r * 0.2, -r * 0.75],
    [r * 0.64, -r * 0.68],
    [-r * 0.78, -r * 0.16],
    [r * 0.78, -r * 0.16],
    [-r * 0.68, r * 0.48],
    [-r * 0.15, r * 0.74],
    [r * 0.15, r * 0.74],
    [r * 0.68, r * 0.48],
  ];
  for (const [rx, ry] of rivets) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(rx - 0.6, ry - 0.6, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Outer heavy chassis outline
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.5;
  bodyPath();
  ctx.stroke();

  // 4. Exhausted, Tired Industrial Face with Rusted Under-Eye Bags ("olheiras")
  const dx = player.x - boss.x;
  const dy = player.y - boss.y;
  const d = Math.hypot(dx, dy) || 1;
  const lx = (dx / d) * 2.2;
  const ly = (dy / d) * 1.8;

  const eyeY = -r * 0.08;
  const eyeX = r * 0.34;

  // Rusted under-eye bags ("olheiras" represented by rusty corroded plates below each eye)
  for (const side of [-1, 1] as const) {
    const ex = side * eyeX;
    ctx.fillStyle = '#7c2d12';
    ctx.strokeStyle = '#431407';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(ex, eyeY + 8.5, 14.5, 8.5, side * -0.08, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    // Inner darker rust crease line under the eye
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ex, eyeY + 4, 11.5, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
  }

  // Tired eye sockets
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(-eyeX, eyeY, 13, 8.5, 0, 0, Math.PI * 2);
  ctx.ellipse(eyeX, eyeY, 13, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dim weary amber-cream sclera
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.ellipse(-eyeX, eyeY + 1, 10.5, 6.2, 0, 0, Math.PI * 2);
  ctx.ellipse(eyeX, eyeY + 1, 10.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lazy drooping pupils looking toward Antonio
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-eyeX + lx, eyeY + 1.8 + ly, 3.6, 0, Math.PI * 2);
  ctx.arc(eyeX + lx, eyeY + 1.8 + ly, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // Heavy half-shut tired steel eyelids covering top half of eyes
  for (const side of [-1, 1] as const) {
    const ex = side * eyeX;
    ctx.fillStyle = side === -1 ? '#7c2d12' : '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ex, eyeY - 2, 13.5, 7.5, side * -0.14, Math.PI, 0);
    ctx.lineTo(ex + 13.5, eyeY - 0.5);
    ctx.lineTo(ex - 13.5, eyeY - 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Tired flat/sagging iron furnace-vent mouth
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-r * 0.34, r * 0.3, r * 0.68, r * 0.2, 6);
  ctx.fill();
  ctx.stroke();

  // Vertical furnace grate bars & faint ember glow
  ctx.fillStyle = 'rgba(234, 88, 12, 0.38)';
  ctx.fillRect(-r * 0.28, r * 0.34, r * 0.56, r * 0.12);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.2;
  for (let gx = -2; gx <= 2; gx++) {
    const xPos = gx * (r * 0.11);
    ctx.beginPath();
    ctx.moveTo(xPos, r * 0.31);
    ctx.lineTo(xPos, r * 0.49);
    ctx.stroke();
  }
}

function drawDesertMountain(
  ctx: CanvasRenderingContext2D,
  angle: number,
  orbitRadius: number,
  scale = 1
): void {
  ctx.save();
  ctx.rotate(angle);
  ctx.translate(0, -orbitRadius);
  ctx.scale(scale, scale);

  // Back sandy-amber ridge
  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-18, 8);
  ctx.lineTo(-9, -14);
  ctx.lineTo(-1, -6);
  ctx.lineTo(7, -18);
  ctx.lineTo(18, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lit sunlit face on desert mesa/peak
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(7, -18);
  ctx.lineTo(18, 8);
  ctx.lineTo(4, 8);
  ctx.lineTo(1, -6);
  ctx.closePath();
  ctx.fill();

  // Terracotta mesa rock accent
  ctx.fillStyle = '#9a3412';
  ctx.beginPath();
  ctx.moveTo(-14, 8);
  ctx.lineTo(-9, -11);
  ctx.lineTo(-4, 8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawMiniCactus(
  ctx: CanvasRenderingContext2D,
  angle: number,
  orbitRadius: number,
  scale = 1
): void {
  ctx.save();
  ctx.rotate(angle);
  ctx.translate(0, -orbitRadius);
  ctx.scale(scale, scale);

  // Saguaro cactus silhouette
  ctx.fillStyle = '#16a34a';
  ctx.strokeStyle = '#052e16';
  ctx.lineWidth = 1.6;

  // Left arm
  ctx.beginPath();
  ctx.roundRect(-11, -13, 5, 11, 2.5);
  ctx.roundRect(-9, -6, 9, 4.5, 2);
  ctx.fill();
  ctx.stroke();

  // Right arm
  ctx.beginPath();
  ctx.roundRect(6, -16, 5, 13, 2.5);
  ctx.roundRect(0, -8, 9, 4.5, 2);
  ctx.fill();
  ctx.stroke();

  // Central trunk
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.roundRect(-4.5, -22, 9, 28, 4.5);
  ctx.fill();
  ctx.stroke();

  // Rib highlight + pale yellow desert spines
  ctx.strokeStyle = '#86efac';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-1, -18);
  ctx.lineTo(-1, 3);
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-5.5, -16, 1.5, 1.5);
  ctx.fillRect(4, -12, 1.5, 1.5);
  ctx.fillRect(-10.5, -10, 1.5, 1.5);
  ctx.fillRect(9.5, -13, 1.5, 1.5);

  ctx.restore();
}

function drawBarringerBoss(
  ctx: CanvasRenderingContext2D,
  boss: Boss,
  player: PlayerState,
  time: number
): void {
  const r = boss.radius;
  const flash = boss.hitFlash > 0;
  const bState = boss.barringerState ?? 'patrol';

  // 1. Subtle diagonal dive telegraph arrow when winding up
  if (!boss.dying && bState === 'dive_windup') {
    const dvx = boss.barringerDiveVx ?? 340;
    const dvy = boss.barringerDiveVy ?? 540;
    const len = Math.hypot(dvx, dvy) || 1;
    const ux = dvx / len;
    const uy = dvy / len;
    const pulse = 0.45 + 0.35 * Math.sin(time * 28);
    ctx.save();
    ctx.strokeStyle = `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(ux * 220, uy * 220);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 2. Warm desert heat / sand aura
  const aura = ctx.createRadialGradient(0, 0, r * 0.45, 0, 0, r * 1.65);
  aura.addColorStop(0, 'rgba(250, 204, 21, 0.32)');
  aura.addColorStop(0.65, 'rgba(217, 119, 6, 0.14)');
  aura.addColorStop(1, 'rgba(180, 83, 9, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // Swirling vortex ribbons when casting Tempestade de Areia
  if (!boss.dying && bState === 'sandstorm') {
    ctx.save();
    ctx.rotate(time * 7.5);
    for (let ring = 0; ring < 3; ring++) {
      ctx.strokeStyle =
        ring % 2 === 0
          ? 'rgba(253, 224, 71, 0.72)'
          : 'rgba(217, 119, 6, 0.65)';
      ctx.lineWidth = 4 - ring * 0.8;
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        r * (1.28 + ring * 0.24),
        ring * 1.2,
        ring * 1.2 + Math.PI * 1.35
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Desert Mountains & Cacti anchored around Barringer's rounded perimeter
  if (!flash) {
    // Mountains ringing the circular desert world-rock
    drawDesertMountain(ctx, -0.58, r * 0.92, 1.05);
    drawDesertMountain(ctx, 0.62, r * 0.92, 1.0);
    drawDesertMountain(ctx, 2.35, r * 0.9, 0.92);
    drawDesertMountain(ctx, -2.35, r * 0.9, 0.92);

    // Saguaro cacti sprouting around the body
    drawMiniCactus(ctx, 0.02, r * 0.93, 1.02);
    drawMiniCactus(ctx, -1.28, r * 0.94, 0.95);
    drawMiniCactus(ctx, 1.28, r * 0.94, 0.95);
    drawMiniCactus(ctx, Math.PI, r * 0.91, 0.84);
  }

  // 4. Noticeably Rounder Sandy-Yellow Desert Meteor Body
  const drawRoundBody = () => {
    ctx.beginPath();
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const wobble = 1 + 0.028 * Math.cos(a * 5 + 0.4) + 0.018 * Math.sin(a * 3);
      const px = Math.cos(a) * r * wobble;
      const py = Math.sin(a) * r * wobble;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  if (flash) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    drawRoundBody();
    ctx.fill();
    ctx.stroke();
    return;
  }

  ctx.save();
  drawRoundBody();
  ctx.clip();

  // Warm sandy-yellow sandstone radial shading
  const sandGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.32, 6, 0, 0, r * 1.1);
  sandGrad.addColorStop(0, '#fef08a');
  sandGrad.addColorStop(0.38, '#f0c665');
  sandGrad.addColorStop(0.76, '#ca8a2e');
  sandGrad.addColorStop(1, '#854d0e');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(-r * 1.15, -r * 1.15, r * 2.3, r * 2.3);

  // Subtle layered desert dune strata bands & sandstone craters
  ctx.fillStyle = 'rgba(146, 64, 14, 0.22)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, -r * 0.44, 16, 8, -0.25, 0, Math.PI * 2);
  ctx.ellipse(r * 0.46, r * 0.22, 13, 9, 0.35, 0, Math.PI * 2);
  ctx.ellipse(-r * 0.48, r * 0.38, 11, 7, -0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(254, 240, 138, 0.32)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-r, -r * 0.28);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.42, r, -r * 0.24);
  ctx.moveTo(-r, r * 0.56);
  ctx.quadraticCurveTo(0, r * 0.42, r, r * 0.58);
  ctx.stroke();

  ctx.restore();

  // Crisp outer desert stone outline
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 3.4;
  drawRoundBody();
  ctx.stroke();

  // 5. Desert Titan Face
  const dx = player.x - boss.x;
  const dy = player.y - boss.y;
  const d = Math.hypot(dx, dy) || 1;
  const lx = (dx / d) * 3.0;
  const ly = (dy / d) * 2.4;

  const eyeX = r * 0.3;
  const eyeY = -r * 0.08;

  // Deep canyon eye sockets
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.ellipse(-eyeX, eyeY, 10.5, 8.5, -0.1, 0, Math.PI * 2);
  ctx.ellipse(eyeX, eyeY, 10.5, 8.5, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Sun-gold glowing irises + tracking pupils
  ctx.fillStyle = bState === 'sandstorm' ? '#fef08a' : '#fbbf24';
  ctx.beginPath();
  ctx.arc(-eyeX + lx * 0.6, eyeY + ly * 0.6, 5.5, 0, Math.PI * 2);
  ctx.arc(eyeX + lx * 0.6, eyeY + ly * 0.6, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.arc(-eyeX + lx, eyeY + ly, 2.4, 0, Math.PI * 2);
  ctx.arc(eyeX + lx, eyeY + ly, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Determined rocky sandstone brow ridges
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-eyeX - 11, eyeY - 10);
  ctx.lineTo(-eyeX + 8, eyeY - 5);
  ctx.moveTo(eyeX + 11, eyeY - 10);
  ctx.lineTo(eyeX - 8, eyeY - 5);
  ctx.stroke();

  // Stern desert canyon mouth
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.moveTo(-r * 0.28, r * 0.26);
  ctx.quadraticCurveTo(0, r * 0.19, r * 0.28, r * 0.26);
  ctx.quadraticCurveTo(0, r * 0.36, -r * 0.28, r * 0.26);
  ctx.closePath();
  ctx.fill();
}

function drawAllendeBoss(
  ctx: CanvasRenderingContext2D,
  boss: Boss,
  player: PlayerState,
  time: number
): void {
  const pieces = boss.allendePieces ?? [];
  const flash = boss.hitFlash > 0 || boss.dying;
  const isSplit =
    boss.allendeState !== 'patrol' && boss.allendeState !== 'boomerang_burst';

  // Faint dark-indigo energy core binding the united segments together
  if (!isSplit && !flash) {
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, boss.radius * 1.45);
    aura.addColorStop(0, 'rgba(129, 140, 248, 0.34)');
    aura.addColorStop(0.55, 'rgba(79, 70, 229, 0.14)');
    aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, boss.radius * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Glowing fracture filaments linking the united pieces
    ctx.save();
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.72)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      const fx = p.state === 'united' ? p.ox : p.x - boss.x;
      const fy = p.state === 'united' ? p.oy : p.y - boss.y;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(fx, fy);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i];
    const relX = p.state === 'united' ? p.ox : p.x - boss.x;
    const relY = p.state === 'united' ? p.oy : p.y - boss.y;
    const pr = p.radius;

    // Telegraph laser warning line straight toward impact zone when a piece is about to drop
    if (p.state === 'telegraph') {
      const pulse = 0.45 + 0.55 * Math.sin(time * 28 + p.seed);
      ctx.save();
      ctx.strokeStyle = `rgba(129, 140, 248, ${(0.45 + pulse * 0.45).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(relX, relY);
      ctx.lineTo(
        relX + (player.x - p.x) * 0.9,
        relY + 460
      );
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(relX, relY);

    // Grounded hazard aura so players know stepping on fallen fragments hurts
    if (p.state === 'grounded' && !flash) {
      const dangerPulse = 0.42 + 0.38 * Math.sin(time * 10 + p.seed);
      const groundGlow = ctx.createRadialGradient(0, 0, pr * 0.4, 0, 0, pr * 1.45);
      groundGlow.addColorStop(0, `rgba(192, 132, 252, ${(dangerPulse * 0.65).toFixed(2)})`);
      groundGlow.addColorStop(1, 'rgba(129, 140, 248, 0)');
      ctx.fillStyle = groundGlow;
      ctx.beginPath();
      ctx.arc(0, 0, pr * 1.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // Falling fiery indigo reentry flare
    if (p.state === 'falling' || p.state === 'rising') {
      const trailGrad = ctx.createRadialGradient(0, 0, pr * 0.3, 0, 0, pr * 1.55);
      trailGrad.addColorStop(0, 'rgba(165, 180, 252, 0.55)');
      trailGrad.addColorStop(1, 'rgba(79, 70, 229, 0)');
      ctx.fillStyle = trailGrad;
      ctx.beginPath();
      ctx.arc(0, 0, pr * 1.55, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.rotate(p.rotation);

    // Dark carbonaceous chondrite fragment polygon
    const sides = 7 + (p.seed % 3);
    const rockGrad = ctx.createRadialGradient(-pr * 0.25, -pr * 0.25, pr * 0.1, 0, 0, pr);
    if (flash) {
      rockGrad.addColorStop(0, '#ffffff');
      rockGrad.addColorStop(1, '#ffffff');
    } else {
      rockGrad.addColorStop(0, '#27272a');
      rockGrad.addColorStop(0.65, '#18181b');
      rockGrad.addColorStop(1, '#09090b');
    }
    ctx.fillStyle = rockGrad;
    ctx.strokeStyle = flash
      ? '#ffffff'
      : p.state === 'telegraph' || p.state === 'falling' || p.state === 'grounded'
        ? '#c084fc'
        : '#4f46e5';
    ctx.lineWidth = p.state === 'telegraph' || p.state === 'grounded' ? 3 : 2.2;

    ctx.beginPath();
    for (let s = 0; s < sides; s++) {
      const ang = (s * Math.PI * 2) / sides;
      const jag = 0.82 + 0.22 * Math.sin(s * 2.7 + p.seed * 1.9);
      const vx = Math.cos(ang) * pr * jag;
      const vy = Math.sin(ang) * pr * jag;
      if (s === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      // Characteristic pale calcium-aluminum inclusions & chondrules of the Allende meteorite
      ctx.fillStyle = 'rgba(203, 213, 225, 0.24)';
      ctx.beginPath();
      ctx.arc(-pr * 0.35, -pr * 0.28, pr * 0.12, 0, Math.PI * 2);
      ctx.arc(pr * 0.32, pr * 0.36, pr * 0.09, 0, Math.PI * 2);
      ctx.arc(pr * 0.42, -pr * 0.32, pr * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Multiple eerie eyes & mouths scattered across the fragments (tracking Antonio)
    if (!flash) {
      ctx.save();
      ctx.translate(relX, relY);
      const dx = player.x - p.x;
      const dy = player.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const lx = (dx / d) * 2.1;
      const ly = (dy / d) * 1.8;

      const drawAllendeEye = (ex: number, ey: number, er: number) => {
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.arc(ex, ey, er * 1.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = p.state === 'telegraph' ? '#fef08a' : '#c084fc';
        ctx.beginPath();
        ctx.arc(ex + lx * 0.35, ey + ly * 0.35, er, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(ex + lx * 0.75, ey + ly * 0.75, er * 0.42, 0, Math.PI * 2);
        ctx.fill();
      };

      const drawAllendeMouth = (
        mx: number,
        my: number,
        mw: number,
        mh: number,
        tilt: number
      ) => {
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(tilt);
        ctx.fillStyle = '#020617';
        ctx.strokeStyle = '#818cf8';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, mw, mh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Jagged pale teeth inside each scattered mouth
        ctx.fillStyle = '#e2e8f0';
        const toothCount = 3;
        for (let t = 0; t < toothCount; t++) {
          const tx = -mw * 0.55 + (t * mw * 1.1) / (toothCount - 1);
          ctx.beginPath();
          ctx.moveTo(tx - 2.1, -mh * 0.85);
          ctx.lineTo(tx, -mh * 0.15);
          ctx.lineTo(tx + 2.1, -mh * 0.85);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      };

      if (p.seed === 0) {
        drawAllendeEye(-pr * 0.32, -pr * 0.18, 4.4);
        drawAllendeEye(pr * 0.28, -pr * 0.3, 3.3);
        drawAllendeMouth(pr * 0.04, pr * 0.32, pr * 0.36, pr * 0.18, -0.15);
      } else if (p.seed === 1) {
        drawAllendeEye(pr * 0.25, -pr * 0.2, 4.5);
        drawAllendeEye(-pr * 0.22, pr * 0.28, 3.2);
        drawAllendeMouth(-pr * 0.05, -pr * 0.02, pr * 0.34, pr * 0.16, 0.2);
      } else if (p.seed === 2) {
        // Central cluster piece: three eyes and a wide grinning maw
        drawAllendeEye(-pr * 0.38, -pr * 0.22, 4.0);
        drawAllendeEye(pr * 0.38, -pr * 0.22, 4.0);
        drawAllendeEye(0, -pr * 0.44, 3.4);
        drawAllendeMouth(0, pr * 0.24, pr * 0.44, pr * 0.22, 0);
      } else if (p.seed === 3) {
        drawAllendeEye(-pr * 0.2, -pr * 0.24, 4.2);
        drawAllendeMouth(-pr * 0.08, pr * 0.26, pr * 0.35, pr * 0.17, 0.18);
        drawAllendeEye(pr * 0.36, pr * 0.05, 3.0);
      } else {
        drawAllendeEye(pr * 0.22, -pr * 0.25, 4.1);
        drawAllendeEye(-pr * 0.3, -pr * 0.02, 3.4);
        drawAllendeMouth(pr * 0.08, pr * 0.28, pr * 0.36, pr * 0.18, -0.2);
      }
      ctx.restore();
    }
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
    const s = proj.sizeScale ?? 1;
    if (s !== 1) ctx.scale(s, s);
    const color = proj.isOvercharged
      ? '#67e8f9'
      : proj.isCrit
        ? '#facc15'
        : '#38bdf8';
    const glow = proj.isOvercharged
      ? 'rgba(250, 204, 21, 0.6)'
      : proj.isCrit
        ? 'rgba(250, 204, 21, 0.45)'
        : 'rgba(56, 189, 248, 0.45)';

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.roundRect(-14, -5, 28, 10, 5);
    ctx.fill();

    if (proj.isOvercharged) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-15, -6, 30, 12, 6);
      ctx.stroke();
    }

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-11, -2.6, 22, 5.2, 2.6);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-8, -1.2, 16, 2.4, 1.2);
    ctx.fill();
  } else if (proj.kind === 'reactive_shot') {
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);
    const s = proj.sizeScale ?? 1;
    if (s !== 1) ctx.scale(s, s);

    ctx.fillStyle = 'rgba(249, 115, 22, 0.45)';
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-7, -4.8);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-7, 4.8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(2, 0, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'shrapnel') {
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);
    const s = proj.sizeScale ?? 1;
    if (s !== 1) ctx.scale(s, s);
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
    const s = proj.sizeScale ?? 1;
    if (s !== 1) ctx.scale(s, s);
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
  } else if (proj.kind === 'magma_ball') {
    // Blazing molten magma sphere fired by Eucrito (inflicts burn DoT)
    ctx.translate(proj.x, proj.y);
    const pulse = 1 + 0.12 * Math.sin(time * 20 + proj.id);

    // Fiery outer glow
    ctx.fillStyle = 'rgba(249, 115, 22, 0.42)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.65 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Molten orange-red body
    const magmaGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, proj.radius);
    magmaGrad.addColorStop(0, '#fef08a');
    magmaGrad.addColorStop(0.5, '#f97316');
    magmaGrad.addColorStop(1, '#9a3412');
    ctx.fillStyle = magmaGrad;
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting dark cooling crust flecks
    ctx.rotate(time * 6 + proj.id);
    ctx.fillStyle = '#431407';
    ctx.beginPath();
    ctx.arc(-proj.radius * 0.42, -proj.radius * 0.22, proj.radius * 0.22, 0, Math.PI * 2);
    ctx.arc(proj.radius * 0.36, proj.radius * 0.34, proj.radius * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'diogenito_reflected') {
    // Crimson/reddish reflected shot bounced back toward Antonio by Diogenito
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);

    ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
    ctx.beginPath();
    ctx.roundRect(-14, -5.5, 28, 11, 5.5);
    ctx.fill();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(-10, -4.2);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-10, 4.2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fecaca';
    ctx.beginPath();
    ctx.roundRect(-6, -1.6, 15, 3.2, 1.6);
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
  } else if (proj.kind === 'chicxulub_pterosaur') {
    // Low-flying Spectral Pterosaur (Antonio passes underneath; jumping hits it!)
    ctx.translate(proj.x, proj.y);
    const dir = proj.vx >= 0 ? 1 : -1;
    ctx.scale(dir, 1);
    const wingFlap = Math.sin(time * 16 + proj.id) * 11;

    // Spectral flight aura
    ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Far wing behind body
    ctx.fillStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.quadraticCurveTo(-12, -16 - wingFlap * 0.75, -24, -12 - wingFlap);
    ctx.lineTo(-9, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Streamlined Pterosaur torso & trailing legs
    ctx.fillStyle = 'rgba(110, 231, 183, 0.92)';
    ctx.strokeStyle = '#065f46';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 1, 11.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Trailing clawed feet
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.lineTo(-19, 4);
    ctx.moveTo(-10, 3);
    ctx.lineTo(-18, 7);
    ctx.stroke();

    // Crested Pteranodon skull & long pointed beak
    ctx.fillStyle = 'rgba(167, 243, 208, 0.94)';
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.lineTo(-3, -10); // Long swept-back head crest
    ctx.lineTo(13, -5);
    ctx.lineTo(27, -1); // Pointed beak tip
    ctx.lineTo(11, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing predator eye
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(13.5, -2.6, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Near sweeping leathery wing
    ctx.fillStyle = 'rgba(52, 211, 153, 0.85)';
    ctx.strokeStyle = '#065f46';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(-5, -14 + wingFlap, -22, -10 + wingFlap * 1.15);
    ctx.quadraticCurveTo(-11, 4 + wingFlap * 0.3, -4, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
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
  } else if (proj.kind === 'chelyabinsk_ray') {
    // Blinding white-gold steered light ray from Chelyabinsk
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);

    // Radiant light wake
    const wakeGrad = ctx.createLinearGradient(-22, 0, 12, 0);
    wakeGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    wakeGrad.addColorStop(0.55, 'rgba(254, 240, 138, 0.72)');
    wakeGrad.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
    ctx.fillStyle = wakeGrad;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(2, -7);
    ctx.lineTo(14, 0);
    ctx.lineTo(2, 7);
    ctx.closePath();
    ctx.fill();

    // Outer white bloom
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.55, 0, Math.PI * 2);
    ctx.fill();

    // Pure white core spear
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(-4, -3.5);
    ctx.lineTo(-9, 0);
    ctx.lineTo(-4, 3.5);
    ctx.closePath();
    ctx.fill();
  } else if (proj.kind === 'ensisheim_shockwave') {
    // Heavy chained iron ground shockwave from Ensisheim's anchor slam
    const dir = proj.vx >= 0 ? 1 : -1;
    ctx.translate(proj.x, proj.y);
    ctx.scale(dir, 1);

    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.ellipse(-2, 4, proj.radius * 1.4, proj.radius * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, 14);
    ctx.lineTo(-6, -12);
    ctx.lineTo(2, -2);
    ctx.lineTo(10, -14);
    ctx.lineTo(16, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (
    proj.kind === 'willamette_smoke_rise' ||
    proj.kind === 'willamette_smoke_drop'
  ) {
    // Skip rendering queued smoke drops while still parked off-screen during telegraph countdown
    if (
      proj.kind === 'willamette_smoke_drop' &&
      (proj.telegraphTimer ?? 0) > 0
    ) {
      ctx.restore();
      return;
    }

    const isDrop = proj.kind === 'willamette_smoke_drop';
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle * 0.35);

    const r = proj.radius;
    // Threatening red-orange smog aura on damaging falling smoke clouds
    if (isDrop) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Multi-lobed swirling coal soot cloud
    const puffs: Array<[number, number, number, string]> = [
      [-r * 0.45, r * 0.1, r * 0.62, '#334155'],
      [r * 0.45, r * 0.12, r * 0.58, '#1e293b'],
      [-r * 0.15, -r * 0.38, r * 0.64, '#475569'],
      [r * 0.25, -r * 0.26, r * 0.55, '#334155'],
      [0, r * 0.18, r * 0.7, '#1e293b'],
    ];
    for (const [px, py, pr, col] of puffs) {
      ctx.fillStyle = col;
      ctx.strokeStyle = isDrop ? '#f97316' : '#0f172a';
      ctx.lineWidth = isDrop ? 1.8 : 1.4;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Hot furnace soot embers glowing inside the cloud
    ctx.fillStyle = isDrop ? '#fb923c' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(-4, -3, 2.5, 0, Math.PI * 2);
    ctx.arc(6, 4, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'event_meteor_rain') {
    // Skip rendering queued meteor rain drops while parked off-screen during telegraph countdown
    if ((proj.telegraphTimer ?? 0) > 0) {
      ctx.restore();
      return;
    }

    const r = proj.radius;
    ctx.translate(proj.x, proj.y);

    // Blazing reentry tail straight behind the falling meteorite
    const tailGrad = ctx.createLinearGradient(0, 0, 0, -r * 3.1);
    tailGrad.addColorStop(0, 'rgba(249, 115, 22, 0.85)');
    tailGrad.addColorStop(0.5, 'rgba(239, 68, 68, 0.35)');
    tailGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, 0);
    ctx.quadraticCurveTo(0, -r * 3.3, r * 0.78, 0);
    ctx.closePath();
    ctx.fill();

    // Inner bright flame core
    ctx.fillStyle = 'rgba(254, 240, 138, 0.82)';
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, 0);
    ctx.quadraticCurveTo(0, -r * 1.8, r * 0.42, 0);
    ctx.closePath();
    ctx.fill();

    // Spinning molten-crusted meteoroid rock
    ctx.save();
    ctx.rotate(proj.angle);
    ctx.fillStyle = '#57534e';
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    drawPolygonMeteor(ctx, r, 7, 0.2);
    ctx.fill();
    ctx.stroke();

    // Subtle rim fissures tucked near edges so face stays super clear
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(-r * 0.56, -r * 0.35, r * 0.14, 0, Math.PI * 2);
    ctx.arc(r * 0.54, r * 0.36, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Upright expressive face (happy, sad, angry, or scared)
    drawRainMeteorFace(ctx, r, proj.meteorExpression ?? 'angry', time, proj.id);
  } else if (proj.kind === 'willamette_scrap') {
    // Heavy spinning industrial bolt, nail, or nut projectile
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);
    const variant = proj.scrapVariant ?? 'bolt';

    // Subtle warning metallic aura
    ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.28, 0, Math.PI * 2);
    ctx.fill();

    if (variant === 'bolt') {
      // Heavy steel hex-head bolt with threaded shaft & rust speck
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      // Threaded shaft
      ctx.beginPath();
      ctx.roundRect(-4, -2, 8, 16, 2);
      ctx.fill();
      ctx.stroke();
      // Thread ridges
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.6;
      for (let ty = 2; ty <= 11; ty += 3.2) {
        ctx.beginPath();
        ctx.moveTo(-4, ty);
        ctx.lineTo(4, ty + 1.5);
        ctx.stroke();
      }
      // Hex bolt head
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-9, -11, 18, 9, 2);
      ctx.fill();
      ctx.stroke();
      // Rust spot
      ctx.fillStyle = 'rgba(154, 52, 18, 0.78)';
      ctx.fillRect(1, -10, 6, 7);
    } else if (variant === 'nail') {
      // Giant hammered industrial iron nail
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3.2, -10);
      ctx.lineTo(3.2, -10);
      ctx.lineTo(2.4, 7);
      ctx.lineTo(0, 16);
      ctx.lineTo(-2.4, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Wide flat nail cap
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.roundRect(-9, -14, 18, 5, 2);
      ctx.fill();
      ctx.stroke();
      // Rust accent on shaft
      ctx.fillStyle = 'rgba(154, 52, 18, 0.75)';
      ctx.fillRect(-2, -3, 4, 6);
    } else {
      // Chunky hexagonal steel nut with hollow center & rust patina
      const nr = 13.5;
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const px = Math.cos(a) * nr;
        const py = Math.sin(a) * nr;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rust patch on one facet
      ctx.fillStyle = 'rgba(154, 52, 18, 0.65)';
      ctx.beginPath();
      ctx.arc(5, -4, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Inner hollow threaded hole
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 6.8, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (proj.kind === 'barringer_cactus') {
    // Dropped spiny desert cactus bomb that bursts into thorns on impact
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);

    ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 2;

    // Small cactus arms
    ctx.beginPath();
    ctx.roundRect(-12, -6, 5, 9, 2.5);
    ctx.roundRect(7, -8, 5, 10, 2.5);
    ctx.fill();
    ctx.stroke();

    // Main cactus bulb
    ctx.beginPath();
    ctx.roundRect(-6.5, -13, 13, 25, 6);
    ctx.fill();
    ctx.stroke();

    // Vertical ridge + sharp golden thorns
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 9);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.4;
    const spikes: Array<[number, number, number, number]> = [
      [-7, -7, -11, -9],
      [7, -5, 11, -7],
      [-7, 4, -11, 6],
      [7, 5, 11, 7],
      [0, -13, 0, -17],
    ];
    for (const [x1, y1, x2, y2] of spikes) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  } else if (proj.kind === 'barringer_thorn') {
    // Sharp flying cactus thorn needle oriented along travel direction
    const velAng = Math.atan2(proj.vy, proj.vx);
    ctx.translate(proj.x, proj.y);
    ctx.rotate(velAng);

    ctx.fillStyle = '#bef264';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-7, -3.8);
    ctx.lineTo(-4.5, 0);
    ctx.lineTo(-7, 3.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'bolido_light') {
    // Super bright blinding golden-white light flare shot released by Bólido explosion
    const velAng = Math.atan2(proj.vy, proj.vx);
    ctx.translate(proj.x, proj.y);
    ctx.rotate(velAng);

    const glow = ctx.createRadialGradient(0, 0, 1.5, 0, 0, proj.radius * 2.2);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    glow.addColorStop(0.5, 'rgba(254, 240, 138, 0.72)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(-10, -4.5);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, 4.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(1, 0, proj.radius * 0.58, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'allende_meteorite') {
    // Boomerang dark meteorite fragment launched by Allende
    const returning = !!proj.boomerangReturning;
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.angle);

    ctx.fillStyle = returning
      ? 'rgba(192, 132, 252, 0.45)'
      : 'rgba(129, 140, 248, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = returning ? '#c084fc' : '#818cf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let s = 0; s < 6; s++) {
      const ang = (s * Math.PI * 2) / 6;
      const rad = proj.radius * (s % 2 === 0 ? 1.05 : 0.78);
      const vx = Math.cos(ang) * rad;
      const vy = Math.sin(ang) * rad;
      if (s === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing eye speck inside each meteorite shard
    ctx.fillStyle = returning ? '#f5d0fe' : '#a5b4fc';
    ctx.beginPath();
    ctx.arc(2, -1, 2.2, 0, Math.PI * 2);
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

  if (
    specimenId === 'hoba' ||
    specimenId === 'tunguska' ||
    specimenId === 'chicxulub' ||
    specimenId === 'chelyabinsk' ||
    specimenId === 'ensisheim' ||
    specimenId === 'willamette' ||
    specimenId === 'barringer' ||
    specimenId === 'allende'
  ) {
    const bossRadius =
      specimenId === 'hoba'
        ? 56
        : specimenId === 'tunguska'
          ? 54
          : specimenId === 'chelyabinsk'
            ? 56
            : specimenId === 'ensisheim' || specimenId === 'barringer'
              ? 58
              : specimenId === 'allende'
                ? 62
                : 60;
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
      hp: 300,
      maxHp: 300,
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
            : specimenId === 'chelyabinsk'
              ? 'Chelyabinsk'
              : specimenId === 'ensisheim'
                ? 'Ensisheim'
                : specimenId === 'willamette'
                  ? 'Willamette'
                  : specimenId === 'barringer'
                    ? 'Barringer'
                    : specimenId === 'allende'
                      ? 'Allende'
                      : 'Chicxulub',
      epithet:
        specimenId === 'hoba'
          ? 'A Muralha Plana'
          : specimenId === 'tunguska'
            ? 'O Impacto Fantasma'
            : specimenId === 'chelyabinsk'
              ? 'O Flashbang Natural'
              : specimenId === 'ensisheim'
                ? 'O Prisioneiro'
                : specimenId === 'willamette'
                  ? 'O Colosso de Ferro'
                  : specimenId === 'barringer'
                    ? 'O Titã Desértico'
                    : specimenId === 'allende'
                      ? 'O Enxame Fragmentado'
                      : 'O Exterminador',
      introState: 'active',
      introTimer: 0,
      hobaState: 'hover',
      hobaTimer: 2,
      hobaVy: 0,
      spinAngle: time * 1.4,
      chelyabinskState: 'spinning',
      chelyabinskTimer: 4,
      ensisheimState: 'patrol',
      ensisheimTimer: 1.5,
      willametteState: 'patrol',
      willametteTimer: 1.5,
      barringerState: 'patrol',
      barringerTimer: 1.5,
      allendeState: 'patrol',
      allendeTimer: 1.5,
      allendePieces:
        specimenId === 'allende'
          ? [
              { id: 0, ox: -25, oy: -22, x: -25, y: -22, vx: 0, vy: 0, radius: 26, rotation: Math.sin(time * 1.4) * 0.08, seed: 0, state: 'united', timer: 0, hitPlayer: false },
              { id: 1, ox: 26, oy: -20, x: 26, y: -20, vx: 0, vy: 0, radius: 25, rotation: Math.sin(time * 1.4 + 1) * 0.08, seed: 1, state: 'united', timer: 0, hitPlayer: false },
              { id: 2, ox: 0, oy: 0, x: 0, y: 0, vx: 0, vy: 0, radius: 29, rotation: Math.sin(time * 1.4 + 2) * 0.08, seed: 2, state: 'united', timer: 0, hitPlayer: false },
              { id: 3, ox: -26, oy: 22, x: -26, y: 22, vx: 0, vy: 0, radius: 25, rotation: Math.sin(time * 1.4 + 3) * 0.08, seed: 3, state: 'united', timer: 0, hitPlayer: false },
              { id: 4, ox: 25, oy: 24, x: 25, y: 24, vx: 0, vy: 0, radius: 26, rotation: Math.sin(time * 1.4 + 4) * 0.08, seed: 4, state: 'united', timer: 0, hitPlayer: false },
            ]
          : undefined,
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
    enstatito: 25,
    eucrito: 27,
    diogenito: 36,
    bolido: 23,
  };
  const r = baseRadiusMap[specimenId];
  const scale = Math.min(2.75, (Math.min(width, height) * 0.28) / r);

  const cycle = (Math.sin(time * 1.15) + 1) * 0.5;
  const bestiaryCloakAlpha =
    specimenId === 'enstatito'
      ? Math.max(0, Math.min(1, (cycle - 0.38) / 0.24))
      : undefined;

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
    cloakAlpha: bestiaryCloakAlpha,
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

function drawRainMeteorFace(
  ctx: CanvasRenderingContext2D,
  r: number,
  expression: 'happy' | 'sad' | 'angry' | 'scared',
  time: number,
  seed: number
): void {
  const eyeSpread = r * 0.35;
  const eyeY = -r * 0.12;

  if (expression === 'happy') {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-eyeSpread, eyeY, r * 0.17, 0, Math.PI * 2);
    ctx.arc(eyeSpread, eyeY, r * 0.17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-eyeSpread, eyeY + 0.5, r * 0.085, 0, Math.PI * 2);
    ctx.arc(eyeSpread, eyeY + 0.5, r * 0.085, 0, Math.PI * 2);
    ctx.fill();

    // Raised cheerful eyebrows
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 4, eyeY - 4.5);
    ctx.lineTo(-eyeSpread + 3.5, eyeY - 6.5);
    ctx.moveTo(eyeSpread - 3.5, eyeY - 6.5);
    ctx.lineTo(eyeSpread + 4, eyeY - 4.5);
    ctx.stroke();

    // Big cheerful curved smile
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, r * 0.14, r * 0.33, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
  } else if (expression === 'sad') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-eyeSpread, eyeY, r * 0.17, r * 0.19, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeSpread, eyeY, r * 0.17, r * 0.19, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-eyeSpread, eyeY + 1.5, r * 0.085, 0, Math.PI * 2);
    ctx.arc(eyeSpread, eyeY + 1.5, r * 0.085, 0, Math.PI * 2);
    ctx.fill();

    // Glistening tear drop
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.arc(-eyeSpread - 1.5, eyeY + r * 0.23, r * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Drooping inner brows
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 4, eyeY - 3);
    ctx.lineTo(-eyeSpread + 3.5, eyeY - 6.2);
    ctx.moveTo(eyeSpread + 4, eyeY - 3);
    ctx.lineTo(eyeSpread - 3.5, eyeY - 6.2);
    ctx.stroke();

    // Downturned sad mouth
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(0, r * 0.45, r * 0.27, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  } else if (expression === 'angry') {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-eyeSpread, eyeY, r * 0.17, 0, Math.PI * 2);
    ctx.arc(eyeSpread, eyeY, r * 0.17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(-eyeSpread, eyeY + 0.6, r * 0.085, 0, Math.PI * 2);
    ctx.arc(eyeSpread, eyeY + 0.6, r * 0.085, 0, Math.PI * 2);
    ctx.fill();

    // Steep V-shaped angry eyebrows
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 5, eyeY - 5.5);
    ctx.lineTo(-eyeSpread + 4, eyeY - 1.8);
    ctx.moveTo(eyeSpread + 5, eyeY - 5.5);
    ctx.lineTo(eyeSpread - 4, eyeY - 1.8);
    ctx.stroke();

    // Jagged fierce mouth
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-r * 0.34, r * 0.34);
    ctx.lineTo(-r * 0.12, r * 0.24);
    ctx.lineTo(r * 0.12, r * 0.36);
    ctx.lineTo(r * 0.34, r * 0.26);
    ctx.stroke();
  } else {
    // Scared expression
    const jitter = Math.sin(time * 28 + seed) * 0.9;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-eyeSpread + jitter, eyeY, r * 0.21, 0, Math.PI * 2);
    ctx.arc(eyeSpread - jitter, eyeY, r * 0.21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(-eyeSpread + jitter, eyeY + 0.4, r * 0.065, 0, Math.PI * 2);
    ctx.arc(eyeSpread - jitter, eyeY + 0.4, r * 0.065, 0, Math.PI * 2);
    ctx.fill();

    // High worried brows
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 4, eyeY - 6.5);
    ctx.lineTo(-eyeSpread + 3.5, eyeY - 8);
    ctx.moveTo(eyeSpread - 3.5, eyeY - 8);
    ctx.lineTo(eyeSpread + 4, eyeY - 6.5);
    ctx.stroke();

    // Wide open "O" scared mouth
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.35, r * 0.18, r * 0.23, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function renderEventBestiaryPreview(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  eventId: CodexEventId,
  time: number
): void {
  ctx.clearRect(0, 0, width, height);

  // Base dark space canvas
  let bgTop = '#120627';
  let bgBottom = '#06020e';

  if (eventId === 'gravidade_alterada') {
    const osc = Math.sin(time * 1.45);
    const lowW = Math.max(0, -osc);
    const highW = Math.max(0, osc);
    let topRgb = lerpRgb([19, 10, 46], [10, 51, 107], lowW);
    topRgb = lerpRgb(topRgb, [104, 17, 34], highW);
    let botRgb = lerpRgb([7, 2, 16], [6, 25, 56], lowW);
    botRgb = lerpRgb(botRgb, [43, 6, 13], highW);
    bgTop = rgbStr(topRgb);
    bgBottom = rgbStr(botRgb);
  } else if (eventId === 'tempestade_solar') {
    bgTop = '#291505';
    bgBottom = '#0b0402';
  } else if (eventId === 'chuva_de_meteoros') {
    bgTop = '#1f0c08';
    bgBottom = '#07020a';
  } else if (eventId === 'tempestade_de_areia') {
    bgTop = '#3b2106';
    bgBottom = '#140902';
  }

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle CRT grid
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.12)';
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

  const cx = width * 0.5;
  const cy = height * 0.5;

  if (
    eventId === 'estrela_vermelha' ||
    eventId === 'estrela_azul' ||
    eventId === 'estrela_verde' ||
    eventId === 'estrela_amarela'
  ) {
    const variantMap: Record<
      'estrela_vermelha' | 'estrela_azul' | 'estrela_verde' | 'estrela_amarela',
      ShootingStarVariant
    > = {
      estrela_vermelha: 'red',
      estrela_azul: 'blue',
      estrela_verde: 'green',
      estrela_amarela: 'yellow',
    };
    const variant = variantMap[eventId];
    const starX = cx + Math.sin(time * 1.5) * 32;
    const starY = cy + Math.cos(time * 2.1) * 14;
    const trail: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < 16; i++) {
      const tBack = time - i * 0.045;
      trail.push({
        x: cx + Math.sin(tBack * 1.5) * 32 - i * 6.5,
        y: cy + Math.cos(tBack * 2.1) * 14 - i * 2.8,
      });
    }
    const previewStar: ShootingStar = {
      id: 1,
      variant,
      x: starX,
      y: starY,
      vx: 180,
      vy: 70,
      radius: 24,
      rotation: time * 2.8,
      life: 5,
      maxLife: 5,
      trail,
    };
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1.45, 1.45);
    ctx.translate(-cx, -cy);
    drawShootingStar(ctx, previewStar, time);
    ctx.restore();
    return;
  }

  if (eventId === 'gravidade_alterada') {
    const osc = Math.sin(time * 1.45);
    const isLight = osc < 0;
    const accent = isLight ? '#38bdf8' : '#f43f5e';

    // Floating directional gravity arrows
    for (let i = 0; i < 6; i++) {
      const colX = width * (0.16 + i * 0.135);
      const speed = isLight ? -36 : 56;
      const rawY = (height * 0.25 * i + time * speed) % height;
      const ay = rawY < 0 ? rawY + height : rawY;
      ctx.save();
      ctx.translate(colX, ay);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (isLight) {
        ctx.moveTo(0, 10);
        ctx.lineTo(0, -10);
        ctx.moveTo(-6, -4);
        ctx.lineTo(0, -10);
        ctx.lineTo(6, -4);
      } else {
        ctx.moveTo(0, -10);
        ctx.lineTo(0, 10);
        ctx.moveTo(-6, 4);
        ctx.lineTo(0, 10);
        ctx.lineTo(6, 4);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Center pulsing gravity core
    const bounceOffset = isLight
      ? -Math.abs(Math.sin(time * 2.6)) * 34
      : Math.abs(Math.sin(time * 4.4)) * 12;
    ctx.save();
    ctx.translate(cx, cy + 12 + bounceOffset);
    ctx.fillStyle = isLight ? 'rgba(56, 189, 248, 0.22)' : 'rgba(244, 63, 94, 0.24)';
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (eventId === 'tempestade_solar') {
    // Golden solar aurora waves & rising 2x XP orbs
    const aurora = ctx.createRadialGradient(cx, height * 0.15, 10, cx, height * 0.25, width * 0.65);
    aurora.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
    aurora.addColorStop(0.5, 'rgba(249, 115, 22, 0.22)');
    aurora.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = aurora;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(251, 191, 36, ${(0.28 + i * 0.1).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 12) {
        const y =
          cy - 12 + i * 24 + Math.sin(x * 0.025 + time * 2.5 + i * 1.4) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    for (let i = 0; i < 8; i++) {
      const ox = width * (0.14 + i * 0.105);
      const oy = height - ((time * 48 + i * 37) % (height + 20));
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.beginPath();
      ctx.arc(ox, oy, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 26px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2x XP', cx, cy + 4);
    return;
  }

  if (eventId === 'tempestade_de_areia') {
    const desertWash = ctx.createLinearGradient(0, 0, width, height);
    desertWash.addColorStop(0, 'rgba(217, 119, 6, 0.25)');
    desertWash.addColorStop(0.5, 'rgba(234, 179, 8, 0.18)');
    desertWash.addColorStop(1, 'rgba(180, 83, 9, 0.28)');
    ctx.fillStyle = desertWash;
    ctx.fillRect(0, 0, width, height);

    // Sweeping horizontal desert wind streaks & sand grains
    ctx.lineCap = 'round';
    for (let s = 0; s < 12; s++) {
      const speed = 210 + (s % 4) * 75;
      const sx =
        (((s * 97 - time * speed) % (width + 180)) + (width + 180)) %
          (width + 180) -
        90;
      const sy = 22 + ((s * 43 + Math.sin(time * 2.4 + s) * 14) % Math.max(80, height - 44));
      const len = 46 + (s % 3) * 28;
      ctx.strokeStyle =
        s % 2 === 0
          ? 'rgba(253, 224, 71, 0.42)'
          : 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 2.2 + (s % 2);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy + 6);
      ctx.stroke();
    }

    // Center inverted-controls emblem (opposing horizontal arrows in warm amber ring)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(120, 53, 15, 0.72)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Top arrow pointing left
    ctx.moveTo(16, -9);
    ctx.lineTo(-16, -9);
    ctx.moveTo(-9, -15);
    ctx.lineTo(-16, -9);
    ctx.lineTo(-9, -3);
    // Bottom arrow pointing right
    ctx.moveTo(-16, 9);
    ctx.lineTo(16, 9);
    ctx.moveTo(9, 3);
    ctx.lineTo(16, 9);
    ctx.lineTo(9, 15);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // chuva_de_meteoros: show danger lanes + 4 meteors with the 4 expressions
  const groundY = height - 24;
  ctx.fillStyle = 'rgba(249, 115, 22, 0.25)';
  ctx.fillRect(0, groundY, width, 24);
  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(width, groundY);
  ctx.stroke();

  const expressions: Array<'happy' | 'sad' | 'angry' | 'scared'> = [
    'happy',
    'sad',
    'angry',
    'scared',
  ];
  for (let i = 0; i < 4; i++) {
    const mx = width * (0.17 + i * 0.22);
    const fallCycle = (time * 0.65 + i * 0.25) % 1;
    const my = 34 + fallCycle * (groundY - 62);

    // Warning lane
    ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
    ctx.fillRect(mx - 15, 0, 30, groundY);
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, groundY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ground ellipse
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(mx, groundY, 18, 5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Falling meteor with expression
    const dummyDrop: Projectile = {
      id: i + 10,
      kind: 'event_meteor_rain',
      fromPlayer: false,
      x: mx,
      y: my,
      vx: 0,
      vy: 400,
      radius: 19,
      damage: 12,
      pierceLeft: 0,
      life: 2,
      maxLife: 2,
      angle: time * (i % 2 === 0 ? 2.4 : -2.4),
      meteorExpression: expressions[i],
      trail: [],
    };
    drawProjectile(ctx, dummyDrop, time);
  }
}

