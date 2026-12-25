import { INTRO_CONFIG } from '../../config/introConfig';

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export interface BulletMetrics {
  x: number;
  y: number;
  progress: number;
  visible: boolean;
  sinceImpact: number;
  impactTime: number;
  trailLength: number;
}

export function computeBulletMetrics(time: number, width: number, height: number): BulletMetrics {
  const { timings, bullet: cfg } = INTRO_CONFIG;
  const duration = timings.bulletEnd - timings.bulletStart;
  const trailLength = Math.max(cfg.trailWidthMin, width * cfg.trailWidthRatio);
  const startX = -cfg.coreLength - 44;
  const endX = width + trailLength + 120;
  const cx = width * 0.5;
  const cy = height * 0.5;

  const crossFraction = clamp((cx - startX) / (endX - startX), 0.01, 0.99);
  const impactU = Math.pow(crossFraction, 1 / cfg.accelPower);
  const impactTime = timings.bulletStart + impactU * duration;

  const raw = (time - timings.bulletStart) / duration;
  const progress = clamp(raw, 0, 1);
  const x = startX + (endX - startX) * Math.pow(progress, cfg.accelPower);

  return {
    x,
    y: cy,
    progress,
    visible: raw >= 0 && raw <= 1,
    sinceImpact: time - impactTime,
    impactTime,
    trailLength,
  };
}

export function computeShakeOffset(sinceImpact: number): { dx: number; dy: number } {
  const { shakeDuration, shakeAmplitude } = INTRO_CONFIG.timings;
  if (sinceImpact < 0 || sinceImpact >= shakeDuration) return { dx: 0, dy: 0 };
  const decay = 1 - sinceImpact / shakeDuration;
  const amp = shakeAmplitude * decay;
  return {
    dx: Math.sin(sinceImpact * 210) * amp,
    dy: Math.cos(sinceImpact * 255 + 0.8) * amp * 0.9,
  };
}

export function renderBullet(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  metrics: BulletMetrics
): void {
  const { colors, bullet: cfg, timings } = INTRO_CONFIG;
  const { x, y, trailLength, sinceImpact, visible } = metrics;

  if (visible) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const tailX = x - trailLength;

    // 1. Wide ember outer wake
    const wake = ctx.createLinearGradient(tailX, y, x, y);
    wake.addColorStop(0.0, 'rgba(229, 72, 47, 0)');
    wake.addColorStop(0.55, 'rgba(229, 72, 47, 0.22)');
    wake.addColorStop(0.88, 'rgba(255, 138, 31, 0.52)');
    wake.addColorStop(1.0, 'rgba(243, 235, 221, 0.65)');
    ctx.fillStyle = wake;
    ctx.beginPath();
    ctx.moveTo(x + 10, y);
    ctx.lineTo(tailX, y - 24);
    ctx.lineTo(tailX, y + 24);
    ctx.closePath();
    ctx.fill();

    // 2. Crisp saffron-ember tapering trail
    const trail = ctx.createLinearGradient(tailX, y, x, y);
    trail.addColorStop(0.0, 'rgba(229, 72, 47, 0)');
    trail.addColorStop(0.35, 'rgba(229, 72, 47, 0.45)');
    trail.addColorStop(0.76, 'rgba(255, 138, 31, 0.88)');
    trail.addColorStop(0.95, 'rgba(243, 235, 221, 0.98)');
    trail.addColorStop(1.0, '#FFFFFF');
    ctx.fillStyle = trail;
    ctx.beginPath();
    ctx.moveTo(x + 14, y);
    ctx.lineTo(x - 16, y - cfg.coreThickness * 0.95);
    ctx.lineTo(tailX, y);
    ctx.lineTo(x - 16, y + cfg.coreThickness * 0.95);
    ctx.closePath();
    ctx.fill();

    // 3. Mach shockwave lines
    const rad = (cfg.shockwaveAngleDeg * Math.PI) / 180;
    const swX = x + 16 - Math.cos(rad) * cfg.shockwaveLength;
    const swY = Math.sin(rad) * cfg.shockwaveLength;
    for (const sign of [-1, 1] as const) {
      const grad = ctx.createLinearGradient(x + 16, y, swX, y + sign * swY);
      grad.addColorStop(0.0, 'rgba(243, 235, 221, 0.82)');
      grad.addColorStop(0.38, 'rgba(255, 138, 31, 0.40)');
      grad.addColorStop(1.0, 'rgba(229, 72, 47, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + 16, y);
      ctx.lineTo(swX, y + sign * swY);
      ctx.stroke();
    }

    // 4. Saffron-ivory nose flare
    const flare = ctx.createRadialGradient(x, y, 2, x, y, 58);
    flare.addColorStop(0.0, 'rgba(243, 235, 221, 0.98)');
    flare.addColorStop(0.3, 'rgba(255, 138, 31, 0.72)');
    flare.addColorStop(0.65, 'rgba(229, 72, 47, 0.25)');
    flare.addColorStop(1.0, 'rgba(229, 72, 47, 0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(x, y, 58, 0, Math.PI * 2);
    ctx.fill();

    // 5. Elongated projectile core
    const halfL = cfg.coreLength * 0.5;
    const halfT = cfg.coreThickness * 0.5;
    ctx.fillStyle = colors.ivory;
    ctx.beginPath();
    ctx.moveTo(x + halfL * 0.65, y);
    ctx.quadraticCurveTo(x + halfL * 0.14, y - halfT, x - halfL, y);
    ctx.quadraticCurveTo(x + halfL * 0.14, y + halfT, x + halfL * 0.65, y);
    ctx.closePath();
    ctx.fill();

    // 6. Ember sparks behind the tail
    for (let i = 0; i < 8; i++) {
      const dist = 36 + i * 34 + Math.sin(metrics.progress * 36 + i * 1.9) * 16;
      const oy = Math.sin(i * 4.1 + metrics.progress * 48) * (4 + i * 2.5);
      ctx.fillStyle = i % 2 === 0 ? colors.saffron : colors.ember;
      ctx.globalAlpha = (1 - i / 8) * 0.72;
      ctx.fillRect(x - dist, y + oy - 1, 9 + (8 - i) * 1.8, 2);
    }

    ctx.restore();
  }

  // Impact shockwave & warm flash (full viewport so shake never leaves a dark edge)
  if (sinceImpact >= 0 && sinceImpact < 0.36) {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const rt = clamp(sinceImpact / 0.36, 0, 1);
    const re = 1 - (1 - rt) * (1 - rt);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    ctx.arc(cx, cy, 18 + re * Math.min(width, height) * 0.36, 0, Math.PI * 2);
    ctx.strokeStyle = colors.ivory;
    ctx.lineWidth = Math.max(1.2, (1 - re) * 4.5);
    ctx.globalAlpha = (1 - re) * 0.85;
    ctx.stroke();

    if (sinceImpact < timings.flashDuration) {
      const fa = 1 - sinceImpact / timings.flashDuration;
      ctx.fillStyle = colors.ivory;
      ctx.globalAlpha = fa * 0.32;
      ctx.fillRect(0, 0, width, height);

      const burst = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(width, height) * 0.46);
      burst.addColorStop(0.0, 'rgba(243, 235, 221, 0.96)');
      burst.addColorStop(0.26, 'rgba(255, 138, 31, 0.72)');
      burst.addColorStop(0.58, 'rgba(229, 72, 47, 0.25)');
      burst.addColorStop(1.0, 'rgba(12, 10, 9, 0)');
      ctx.fillStyle = burst;
      ctx.globalAlpha = fa;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }
}
