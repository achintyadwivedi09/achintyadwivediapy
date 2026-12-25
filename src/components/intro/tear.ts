import { INTRO_CONFIG } from '../../config/introConfig';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function easePower3InOut(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

interface TearPoint {
  t: number;
  dy: number;
}

interface TearFibre {
  t: number;
  baseDy: number;
  side: -1 | 1;
  len: number;
  angle: number;
}

interface TearScrap {
  t: number;
  baseDy: number;
  isDigit: boolean;
  glyph: '0' | '1';
  size: number;
  vx: number;
  vy: number;
  rot: number;
  omega: number;
  verts: Array<{ x: number; y: number }>;
}

export class PaperTearRenderer {
  private points: TearPoint[] = [];
  private fibres: TearFibre[] = [];
  private scraps: TearScrap[] = [];
  private isMobile: boolean;

  constructor(width: number, isMobile: boolean) {
    this.isMobile = isMobile;
    this.generate(Math.max(320, width), isMobile);
  }

  updateViewport(isMobile: boolean): void {
    if (this.isMobile !== isMobile) {
      this.isMobile = isMobile;
      this.generateScraps(isMobile);
    }
  }

  private generate(refW: number, isMobile: boolean): void {
    const cfg = INTRO_CONFIG.tear;
    const rng = createRng(771243);
    const pts: TearPoint[] = [];
    let x = 0;
    let lastDy = 0;
    pts.push({ t: 0, dy: (rng() - 0.5) * cfg.jitterY });

    while (x < refW) {
      const step = cfg.stepMinPx + rng() * (cfg.stepMaxPx - cfg.stepMinPx);
      x = Math.min(refW, x + step);
      const raw = (rng() * 2 - 1) * cfg.jitterY;
      const dy = clamp(lastDy * -0.25 + raw * 0.92, -cfg.jitterY, cfg.jitterY);
      lastDy = dy;
      pts.push({ t: x / refW, dy });
    }
    this.points = pts;

    const fCount = Math.round((refW / 100) * cfg.fibresPer100Px);
    this.fibres = [];
    for (let i = 0; i < fCount; i++) {
      const p = pts[1 + Math.floor(rng() * (pts.length - 2))];
      const side: -1 | 1 = rng() > 0.5 ? 1 : -1;
      const baseAng = side === 1 ? Math.PI * 0.5 : -Math.PI * 0.5;
      this.fibres.push({
        t: p.t,
        baseDy: p.dy,
        side,
        len: 4 + rng() * 11,
        angle: baseAng + (rng() - 0.5) * 1.25,
      });
    }

    this.generateScraps(isMobile);
  }

  private generateScraps(isMobile: boolean): void {
    const rng = createRng(isMobile ? 22101 : 22993);
    const count = isMobile ? INTRO_CONFIG.storm.mobile.scraps : INTRO_CONFIG.storm.desktop.scraps;
    this.scraps = [];
    for (let i = 0; i < count; i++) {
      const t = clamp(0.05 + (i / count) * 0.9 + (rng() - 0.5) * 0.05, 0.03, 0.97);
      const idx = clamp(Math.round(t * (this.points.length - 1)), 0, this.points.length - 1);
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      const size = 8 + rng() * 13;
      const vCount = 4 + Math.floor(rng() * 3);
      const verts: Array<{ x: number; y: number }> = [];
      for (let v = 0; v < vCount; v++) {
        const a = (v / vCount) * Math.PI * 2 + (rng() - 0.5) * 0.4;
        const r = size * (0.45 + rng() * 0.55);
        verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.65 });
      }
      this.scraps.push({
        t,
        baseDy: this.points[idx].dy,
        isDigit: rng() > 0.62,
        glyph: rng() > 0.5 ? '1' : '0',
        size,
        vx: (rng() - 0.3) * 120,
        vy: side * (70 + rng() * 180),
        rot: rng() * Math.PI * 2,
        omega: (rng() - 0.5) * 5.2,
        verts,
      });
    }
  }

  private traceEdge(
    ctx: CanvasRenderingContext2D,
    width: number,
    midY: number,
    side: -1 | 1,
    ripProgress: number,
    peelProgress: number,
    reverse: boolean,
    connectToPrev: boolean
  ): void {
    const ripX = ripProgress * width;
    const wedge =
      ripProgress > 0 && peelProgress < 0.35
        ? INTRO_CONFIG.tear.initialWedgePx * (1 - peelProgress / 0.35)
        : 0;
    const pts = this.points;
    const start = reverse ? pts.length - 1 : 0;
    const end = reverse ? -1 : pts.length;
    const step = reverse ? -1 : 1;

    for (let i = start; i !== end; i += step) {
      const px = pts[i].t * width;
      let py = midY + pts[i].dy;
      if (wedge > 0 && px < ripX) {
        const behind = clamp((ripX - px) / Math.max(120, width * 0.42), 0, 1);
        py += side * wedge * smoothstep(0, 1, behind);
      }
      if (i === start && !connectToPrev) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  }

  private traceRipped(
    ctx: CanvasRenderingContext2D,
    width: number,
    midY: number,
    side: -1 | 1,
    ripProgress: number,
    peelProgress: number
  ): void {
    const ripX = ripProgress * width;
    if (ripX <= 1) return;
    const wedge =
      ripProgress > 0 && peelProgress < 0.35
        ? INTRO_CONFIG.tear.initialWedgePx * (1 - peelProgress / 0.35)
        : 0;
    let started = false;
    for (const p of this.points) {
      const px = p.t * width;
      if (px > ripX) break;
      let py = midY + p.dy;
      if (wedge > 0) {
        const behind = clamp((ripX - px) / Math.max(120, width * 0.42), 0, 1);
        py += side * wedge * smoothstep(0, 1, behind);
      }
      if (!started) {
        ctx.moveTo(px, py);
        started = true;
      } else {
        ctx.lineTo(px, py);
      }
    }
  }

  render(
    ctx: CanvasRenderingContext2D,
    source: HTMLCanvasElement,
    width: number,
    height: number,
    ripProgress: number,
    peelProgress: number,
    time: number
  ): void {
    const { tear: cfg, colors } = INTRO_CONFIG;
    const midY = height * 0.5;
    const rip = clamp(ripProgress, 0, 1);
    const peelEased = easePower3InOut(peelProgress);

    if (rip <= 0) {
      ctx.drawImage(source, 0, 0, width, height);
      return;
    }

    ctx.clearRect(0, 0, width, height);

    const maxTravel = height * (0.5 + cfg.exitMarginRatio);
    const drawHalf = (side: -1 | 1, shiftY: number, rotRad: number) => {
      ctx.save();
      ctx.translate(width * 0.5, midY + shiftY);
      ctx.rotate(rotRad);
      ctx.translate(-width * 0.5, -midY);

      // Soft dark drop shadow beneath torn half edge
      if (peelEased > 0.01) {
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        this.traceRipped(ctx, width, midY, side, rip, peelProgress);
        ctx.translate(0, side * -5);
        ctx.strokeStyle = colors.edgeShadow;
        ctx.lineWidth = 28;
        ctx.globalAlpha = peelEased * 0.65;
        ctx.stroke();
        ctx.restore();
      }

      // Clip to half using exact shared polyline points
      ctx.save();
      ctx.beginPath();
      if (side === -1) {
        ctx.moveTo(0, -height * 0.16);
        ctx.lineTo(width, -height * 0.16);
      } else {
        ctx.moveTo(0, height * 1.16);
        ctx.lineTo(width, height * 1.16);
      }
      this.traceEdge(ctx, width, midY, side, rip, peelProgress, true, true);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(source, 0, 0, width, height);
      ctx.restore();

      // Fibrous ivory paper edge with warm saffron glow
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      this.traceRipped(ctx, width, midY, side, rip, peelProgress);

      ctx.strokeStyle = colors.saffron;
      ctx.lineWidth = cfg.edgeGlowWidth;
      ctx.globalAlpha = 0.18 + (1 - peelEased) * 0.18;
      ctx.stroke();

      ctx.strokeStyle = colors.ivory;
      ctx.lineWidth = cfg.edgeCoreWidth * 2.2;
      ctx.globalAlpha = 0.48;
      ctx.stroke();

      ctx.strokeStyle = colors.ivory;
      ctx.lineWidth = cfg.edgeCoreWidth;
      ctx.globalAlpha = 0.96;
      ctx.stroke();

      // Fine wispy ivory paper fibres along the jagged rip
      const ripX = rip * width;
      ctx.strokeStyle = colors.ivory;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (const f of this.fibres) {
        if (f.side !== side) continue;
        const fx = f.t * width;
        if (fx > ripX) continue;
        let fy = midY + f.baseDy;
        if (peelEased < 0.35) {
          const behind = clamp((ripX - fx) / Math.max(120, width * 0.42), 0, 1);
          fy += side * cfg.initialWedgePx * (1 - peelEased / 0.35) * smoothstep(0, 1, behind);
        }
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + Math.cos(f.angle) * f.len, fy + Math.sin(f.angle) * f.len);
      }
      ctx.globalAlpha = 0.56;
      ctx.stroke();

      ctx.restore();
      ctx.restore();
    };

    drawHalf(-1, -peelEased * maxTravel, ((cfg.topRotationDeg * Math.PI) / 180) * peelEased);
    drawHalf(1, peelEased * maxTravel, ((cfg.bottomRotationDeg * Math.PI) / 180) * peelEased);

    // Seal un-ripped right portion against AA hairline crack
    if (rip < 0.995 && peelEased < 0.01) {
      const rx = Math.floor(rip * width);
      if (rx < width) {
        const sRatio = source.width / width;
        ctx.drawImage(source, rx * sRatio, 0, source.width - rx * sRatio, source.height, rx, 0, width - rx, height);
      }
      if (rip > 0.01) {
        const tx = rip * width;
        const grad = ctx.createRadialGradient(tx, midY, 1, tx, midY, 38);
        grad.addColorStop(0.0, 'rgba(243, 235, 221, 0.96)');
        grad.addColorStop(0.35, 'rgba(255, 138, 31, 0.60)');
        grad.addColorStop(1.0, 'rgba(229, 72, 47, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(tx, midY, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Drifting ivory paper scraps & stray digits
    const ripDur = INTRO_CONFIG.timings.tearRipEnd - INTRO_CONFIG.timings.tearStart;
    ctx.save();
    for (const s of this.scraps) {
      const spawn = INTRO_CONFIG.timings.tearStart + s.t * ripDur;
      const elapsed = time - spawn;
      if (elapsed <= 0 || elapsed > 1.7) continue;
      const life = clamp(elapsed / 1.7, 0, 1);
      const fade = (1 - life) * (1 - life);
      const drag = 1 - Math.exp(-1.6 * elapsed);
      ctx.save();
      ctx.translate(s.t * width + s.vx * drag * 0.85, midY + s.baseDy + s.vy * elapsed * 0.9);
      ctx.rotate(s.rot + s.omega * elapsed);
      ctx.globalAlpha = 0.85 * fade;
      if (s.isDigit) {
        ctx.font = `800 ${Math.round(s.size)}px ${INTRO_CONFIG.monoFont}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = colors.saffron;
        ctx.fillText(s.glyph, 0, 0);
      } else {
        ctx.beginPath();
        s.verts.forEach((v, idx) => (idx === 0 ? ctx.moveTo(v.x, v.y) : ctx.lineTo(v.x, v.y)));
        ctx.closePath();
        ctx.fillStyle = '#191512';
        ctx.fill();
        ctx.strokeStyle = colors.ivory;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}
