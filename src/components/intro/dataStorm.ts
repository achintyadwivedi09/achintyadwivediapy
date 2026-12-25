import { INTRO_CODE_SNIPPETS, INTRO_GRAPH_EDGES, INTRO_GRAPH_NODES } from '../../config/content';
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

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * x;
}

interface GlyphBucket {
  zero: HTMLCanvasElement;
  one: HTMLCanvasElement;
}

interface RowData {
  v: number;
  speed: number;
  dir: 1 | -1;
  offsetSeed: number;
  digits: Array<{ init: 0 | 1; phase: number; period: number; brightness: number }>;
}

interface HeroShard {
  isDigit: boolean;
  glyph: '0' | '1';
  startX: number;
  startY: number;
  vx: number;
  vy: number;
  rot: number;
  omega: number;
  size: number;
  len: number;
  delay: number;
  drag: number;
  color: string;
}

interface CodeBlockPlacement {
  key: keyof typeof INTRO_CODE_SNIPPETS;
  title: string;
  rx: number; // relative to center X (-0.5..0.5)
  ry: number; // relative to center Y (-0.5..0.5)
  startAt: number; // seconds
  charsPerSec: number;
}

const CODE_BLOCKS: CodeBlockPlacement[] = [
  { key: 'fastapi', title: 'api.py', rx: -0.35, ry: -0.26, startAt: 0.15, charsPerSec: 36 },
  { key: 'react', title: 'Node.tsx', rx: 0.34, ry: -0.25, startAt: 0.42, charsPerSec: 34 },
  { key: 'cpp', title: 'bsearch.cpp', rx: -0.34, ry: 0.23, startAt: 0.65, charsPerSec: 52 },
  { key: 'cloud', title: 'cloud.sh', rx: 0.34, ry: 0.27, startAt: 0.92, charsPerSec: 34 },
];

export interface DataStormState {
  time: number;
  /** Normalized mouse parallax (-1..1). */
  px: number;
  py: number;
  /** 0..1 vortex pull-in progress during 2.8-3.5s. */
  pull: number;
  /** True after bullet strikes center "1". */
  impacted: boolean;
  /** Seconds since impact (<0 before). */
  sinceImpact: number;
}

function makeGlyphCanvas(char: '0' | '1', color: string, blur: number): HTMLCanvasElement {
  const size = 92;
  const fontPx = 54;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${fontPx}px ${INTRO_CONFIG.monoFont}`;
  ctx.fillStyle = color;
  if (blur > 0 && typeof ctx.filter === 'string') {
    ctx.filter = `blur(${blur}px)`;
    ctx.fillText(char, size / 2, size / 2 + 2);
    ctx.filter = 'none';
  } else {
    ctx.fillText(char, size / 2, size / 2 + 2);
  }
  return c;
}

function makeHeroSprites(): { core: HTMLCanvasElement; glow: HTMLCanvasElement; aura: HTMLCanvasElement } {
  const size = 256;
  const fontPx = 152;
  const cx = size / 2;
  const cy = size / 2;

  const core = document.createElement('canvas');
  core.width = size;
  core.height = size;
  const cctx = core.getContext('2d');
  if (cctx) {
    cctx.textAlign = 'center';
    cctx.textBaseline = 'middle';
    cctx.font = `800 ${fontPx}px ${INTRO_CONFIG.monoFont}`;
    cctx.fillStyle = INTRO_CONFIG.colors.ivory;
    cctx.fillText('1', cx, cy + 5);
  }

  const glow = document.createElement('canvas');
  glow.width = size;
  glow.height = size;
  const gctx = glow.getContext('2d');
  if (gctx) {
    gctx.textAlign = 'center';
    gctx.textBaseline = 'middle';
    gctx.font = `800 ${fontPx}px ${INTRO_CONFIG.monoFont}`;
    const passes: Array<[string, number, number]> = [
      [INTRO_CONFIG.colors.ember, 28, 0.55],
      [INTRO_CONFIG.colors.saffron, 15, 0.8],
      [INTRO_CONFIG.colors.saffron, 6, 0.9],
      [INTRO_CONFIG.colors.ivory, 2.5, 0.72],
    ];
    for (const [col, blur, alpha] of passes) {
      gctx.save();
      gctx.globalAlpha = alpha;
      if (typeof gctx.filter === 'string') gctx.filter = `blur(${blur}px)`;
      gctx.fillStyle = col;
      gctx.fillText('1', cx, cy + 5);
      gctx.restore();
    }
  }

  const auraSize = 340;
  const aura = document.createElement('canvas');
  aura.width = auraSize;
  aura.height = auraSize;
  const actx = aura.getContext('2d');
  if (actx) {
    const r = auraSize / 2;
    const grad = actx.createRadialGradient(r, r, 6, r, r, r);
    grad.addColorStop(0.0, 'rgba(243, 235, 221, 0.45)');
    grad.addColorStop(0.24, 'rgba(255, 138, 31, 0.36)');
    grad.addColorStop(0.55, 'rgba(229, 72, 47, 0.14)');
    grad.addColorStop(1.0, 'rgba(12, 10, 9, 0)');
    actx.fillStyle = grad;
    actx.fillRect(0, 0, auraSize, auraSize);
  }

  return { core, glow, aura };
}

/** Light syntax highlighter strictly using the warm editorial palette. */
function tokenizeCodeLine(line: string): Array<{ text: string; color: string }> {
  const { colors } = INTRO_CONFIG;
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#') || trimmed.startsWith('//')) {
    return [{ text: line, color: colors.grey }];
  }

  const out: Array<{ text: string; color: string }> = [];
  const regex = /("[^"]*"|'[^']*'|@[a-zA-Z_.]+|\b(?:async|def|return|export|function|const|int|while|if|from|import|useState|aws|oci|vector)\b)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(line)) !== null) {
    if (m.index > last) {
      out.push({ text: line.slice(last, m.index), color: colors.ivory });
    }
    const tok = m[0];
    let color: string = colors.saffron;
    if (tok.startsWith('"') || tok.startsWith("'")) color = colors.leaf;
    else if (tok.startsWith('@')) color = colors.ember;
    out.push({ text: tok, color });
    last = m.index + tok.length;
  }
  if (last < line.length) {
    out.push({ text: line.slice(last), color: colors.ivory });
  }
  return out;
}

export class DataStormRenderer {
  private buckets: GlyphBucket[] = [];
  private heroSprites = makeHeroSprites();
  private rows: RowData[] = [];
  private shards: HeroShard[] = [];
  private halfW = 0;
  private halfD = 0;
  private isMobile: boolean;

  private cosX: number;
  private sinX: number;
  private cosY: number;
  private sinY: number;
  private cosZ: number;
  private sinZ: number;
  private lastTypedCount = 0;

  constructor(isMobile: boolean) {
    this.isMobile = isMobile;
    const cfg = INTRO_CONFIG.storm;
    const rad = Math.PI / 180;
    this.cosX = Math.cos(cfg.pitchDeg * rad);
    this.sinX = Math.sin(cfg.pitchDeg * rad);
    this.cosY = Math.cos(cfg.yawDeg * rad);
    this.sinY = Math.sin(cfg.yawDeg * rad);
    this.cosZ = Math.cos(cfg.rollDeg * rad);
    this.sinZ = Math.sin(cfg.rollDeg * rad);

    this.buckets = [
      { zero: makeGlyphCanvas('0', '#4A453E', 2.6), one: makeGlyphCanvas('1', '#4A453E', 2.6) },
      { zero: makeGlyphCanvas('0', '#7D776C', 0.9), one: makeGlyphCanvas('1', '#7D776C', 0.9) },
      { zero: makeGlyphCanvas('0', '#B8A893', 0), one: makeGlyphCanvas('1', '#B8A893', 0) },
      { zero: makeGlyphCanvas('0', '#FF8A1F', 1.2), one: makeGlyphCanvas('1', '#FF8A1F', 1.2) },
    ];

    this.buildData(isMobile);
  }

  setMobile(isMobile: boolean): void {
    if (this.isMobile !== isMobile) {
      this.isMobile = isMobile;
      this.buildData(isMobile);
    }
  }

  private buildData(isMobile: boolean): void {
    const cfg = INTRO_CONFIG.storm;
    const tier = isMobile ? cfg.mobile : cfg.desktop;
    const rng = createRng(isMobile ? 551109 : 551199);
    this.halfW = tier.cols * cfg.colSpacing * 0.5;
    this.halfD = tier.rows * cfg.rowSpacing * 0.5;

    this.rows = [];
    for (let r = 0; r < tier.rows; r++) {
      const t = r / Math.max(1, tier.rows - 1);
      const v = -this.halfD + t * this.halfD * 2;
      const speed = (cfg.rowSpeedMin + rng() * (cfg.rowSpeedMax - cfg.rowSpeedMin)) * (1.2 - t * 0.5);
      const digits: RowData['digits'] = [];
      for (let c = 0; c < tier.cols; c++) {
        digits.push({
          init: rng() > 0.5 ? 1 : 0,
          phase: rng() * 10,
          period: 1.1 + rng() * 3.4,
          brightness: 0.55 + rng() * 0.45,
        });
      }
      this.rows.push({
        v,
        speed,
        dir: r % 2 === 0 ? 1 : -1,
        offsetSeed: rng() * this.halfW * 2,
        digits,
      });
    }

    this.shards = [];
    const shardColors = [INTRO_CONFIG.colors.ivory, INTRO_CONFIG.colors.saffron, INTRO_CONFIG.colors.ember];
    for (let i = 0; i < tier.shards; i++) {
      const ang = (i / tier.shards) * Math.PI * 2 + (rng() - 0.5) * 0.35;
      const spd = 160 + rng() * 540;
      this.shards.push({
        isDigit: rng() > 0.36,
        glyph: rng() > 0.4 ? '1' : '0',
        startX: (rng() - 0.5) * 28,
        startY: (rng() - 0.5) * 84,
        vx: Math.cos(ang) * spd + 190 + rng() * 310,
        vy: Math.sin(ang) * spd * 0.9,
        rot: rng() * Math.PI * 2,
        omega: (rng() - 0.5) * 12,
        size: 11 + rng() * 14,
        len: 12 + rng() * 26,
        delay: rng() * 0.018,
        drag: 1.8 + rng() * 1.4,
        color: shardColors[i % shardColors.length],
      });
    }
  }

  /** Returns number of newly typed characters this frame so audio engine can tick subtly. */
  render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: DataStormState
  ): number {
    const { colors, storm: cfg } = INTRO_CONFIG;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const minDim = Math.min(width, height);
    const pullEase = easeInCubic(state.pull);

    // 1. Warm black base + subtle radial ember/saffron atmosphere
    ctx.fillStyle = colors.background;
    ctx.fillRect(0, 0, width, height);

    const glowGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.65);
    glowGrad.addColorStop(0.0, `rgba(255, 138, 31, ${(0.12 + pullEase * 0.22).toFixed(3)})`);
    glowGrad.addColorStop(0.42, 'rgba(229, 72, 47, 0.05)');
    glowGrad.addColorStop(1.0, 'rgba(12, 10, 9, 0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, width, height);

    // --- LAYER 1 (BACK): perspective streaming & flipping binary rows ---
    const backOx = -state.px * cfg.parallaxBack;
    const backOy = -state.py * cfg.parallaxBack;
    const viewScale = clamp(minDim / 760, 0.68, 1.32);
    const focal = cfg.focalLength * viewScale;
    const totalW = this.halfW * 2;
    const clearRadius = minDim * 0.16;
    const spriteScale = (92 / 54) * 30;
    const fadeIn = smoothstep(0.0, 0.65, state.time);

    for (let r = this.rows.length - 1; r >= 0; r--) {
      const row = this.rows[r];
      const drift = (row.offsetSeed + state.time * row.speed * row.dir) % totalW;

      for (let c = 0; c < row.digits.length; c++) {
        const d = row.digits[c];
        let u = (c * cfg.colSpacing + drift) % totalW;
        if (u < 0) u += totalW;
        u -= this.halfW;

        const y1 = -row.v * this.sinX;
        const z1 = row.v * this.cosX;
        const x2 = u * this.cosY + z1 * this.sinY;
        const z2 = -u * this.sinY + z1 * this.cosY;
        const x3 = x2 * this.cosZ - y1 * this.sinZ;
        const y3 = x2 * this.sinZ + y1 * this.cosZ + 32;
        const zCam = cfg.cameraZ + z2;
        if (zCam <= cfg.nearClipZ) continue;

        const p = focal / zCam;
        let sx = cx + backOx + x3 * p;
        let sy = cy + backOy + y3 * p;

        // Pull into central "1" during 2.8-3.5s
        if (pullEase > 0) {
          sx = sx + (cx - sx) * pullEase * 0.96;
          sy = sy + (cy - sy) * pullEase * 0.96;
        }

        const ds = p * spriteScale * (1 - pullEase * 0.55);
        if (ds < 5 || sx < -ds || sx > width + ds || sy < -ds || sy > height + ds) continue;

        const depthNorm = clamp((zCam - 180) / 1050, 0, 1);
        const bucketIdx = depthNorm > 0.72 ? 0 : depthNorm > 0.42 ? 1 : depthNorm > 0.16 ? 2 : 3;
        const distC = Math.hypot(sx - cx, sy - cy);
        const heroMask = state.impacted ? 1 : 0.22 + 0.78 * smoothstep(clearRadius * 0.25, clearRadius * 1.15, distC);
        const pullFade = 1 - smoothstep(0.62, 1.0, pullEase) * 0.92;
        const alpha = clamp(
          (0.18 + (1 - depthNorm) * 0.56) * d.brightness * fadeIn * heroMask * pullFade,
          0,
          0.78
        );
        if (alpha <= 0.01) continue;

        const flips = Math.floor((state.time + d.phase) / d.period);
        const val = (d.init ^ (flips & 1)) as 0 | 1;
        const sprite = val === 1 ? this.buckets[bucketIdx].one : this.buckets[bucketIdx].zero;
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, sx - ds * 0.5, sy - ds * 0.5, ds, ds);
      }
    }
    ctx.globalAlpha = 1;

    // --- LAYER 2 (MIDDLE): live syntax-coloured code blocks ---
    const newlyTyped = this.renderCodeLayer(ctx, width, height, cx, cy, state, pullEase);

    // --- LAYER 3 (FRONT): tech node graph with animated data pulses ---
    this.renderNodeGraph(ctx, width, height, cx, cy, state, pullEase);

    // --- CENTRAL HERO "1" (always razor-clear dead centre) ---
    if (!state.impacted) {
      this.renderHeroOne(ctx, cx, cy, minDim, state, pullEase);
    } else {
      this.renderShards(ctx, cx, cy, state.sinceImpact);
    }

    return newlyTyped;
  }

  private renderCodeLayer(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    cx: number,
    cy: number,
    state: DataStormState,
    pullEase: number
  ): number {
    if (pullEase >= 0.99) return 0;

    const { colors, storm: cfg } = INTRO_CONFIG;
    const midOx = -state.px * cfg.parallaxMid;
    const midOy = -state.py * cfg.parallaxMid;
    const blocks = this.isMobile ? CODE_BLOCKS.slice(0, 2) : CODE_BLOCKS;
    const fontSize = this.isMobile ? 10.5 : clamp(width * 0.0088, 10.5, 12.5);
    const lineH = fontSize * 1.48;
    let totalCharsNow = 0;

    ctx.save();
    ctx.font = `500 ${fontSize}px ${INTRO_CONFIG.monoFont}`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    for (const block of blocks) {
      const lines = INTRO_CODE_SNIPPETS[block.key];
      const elapsed = state.time - block.startAt;
      if (elapsed <= 0) continue;

      const maxChars = Math.floor(elapsed * block.charsPerSec);
      const totalBlockChars = lines.reduce((sum, l) => sum + l.length, 0);
      totalCharsNow += Math.min(maxChars, totalBlockChars);

      const boxW = this.isMobile ? Math.min(220, width * 0.72) : Math.min(290, width * 0.24);
      const boxH = lines.length * lineH + 34;

      let x = cx + midOx + block.rx * width - boxW * 0.5;
      let y = cy + midOy + block.ry * height - boxH * 0.5;
      if (this.isMobile) {
        x = cx + midOx * 0.6 - boxW * 0.5;
        y = block.ry < 0 ? height * 0.14 : height * 0.71;
      }

      // Vortex pull toward dead centre
      const centerBx = x + boxW * 0.5;
      const centerBy = y + boxH * 0.5;
      const drawX = centerBx + (cx - centerBx) * pullEase;
      const drawY = centerBy + (cy - centerBy) * pullEase;
      const scale = 1 - pullEase * 0.78;
      const alpha = smoothstep(0, 0.25, elapsed) * (1 - pullEase * 0.92) * 0.88;
      if (alpha <= 0.02) continue;

      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.scale(scale, scale);
      ctx.translate(-boxW * 0.5, -boxH * 0.5);
      ctx.globalAlpha = alpha;

      // Clean warm matte panel (no glassmorphism!)
      ctx.fillStyle = 'rgba(21, 18, 16, 0.90)';
      ctx.strokeStyle = 'rgba(243, 235, 221, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(0, 0, boxW, boxH, 6);
      ctx.fill();
      ctx.stroke();

      // Header rule & filename label
      ctx.fillStyle = colors.grey;
      ctx.fillText(block.title, 12, 9);
      ctx.fillStyle = colors.saffron;
      ctx.beginPath();
      ctx.arc(boxW - 14, 15, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(boxW, 26);
      ctx.strokeStyle = 'rgba(243, 235, 221, 0.10)';
      ctx.stroke();

      // Typed syntax-coloured code lines
      let remaining = maxChars;
      for (let i = 0; i < lines.length; i++) {
        if (remaining <= 0) break;
        const fullLine = lines[i];
        const visibleStr = fullLine.slice(0, remaining);
        remaining -= fullLine.length;

        let cursorX = 12;
        const lineY = 32 + i * lineH;
        const tokens = tokenizeCodeLine(visibleStr);
        for (const tok of tokens) {
          ctx.fillStyle = tok.color;
          ctx.fillText(tok.text, cursorX, lineY);
          cursorX += ctx.measureText(tok.text).width;
        }

        // Blinking saffron caret on active line
        if (remaining <= 0 && maxChars < totalBlockChars && Math.floor(state.time * 6) % 2 === 0) {
          ctx.fillStyle = colors.saffron;
          ctx.fillRect(cursorX + 1, lineY + 1, 6, fontSize);
        }
      }

      ctx.restore();
    }

    ctx.restore();

    const delta = Math.max(0, totalCharsNow - this.lastTypedCount);
    this.lastTypedCount = totalCharsNow;
    return delta;
  }

  private renderNodeGraph(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    cx: number,
    cy: number,
    state: DataStormState,
    pullEase: number
  ): void {
    const { colors, storm: cfg } = INTRO_CONFIG;
    const frontOx = -state.px * cfg.parallaxFront;
    const frontOy = -state.py * cfg.parallaxFront;
    const appear = smoothstep(0.2, 0.9, state.time) * (1 - pullEase * 0.9);
    if (appear <= 0.01) return;

    const coords = INTRO_GRAPH_NODES.map((node, idx) => {
      const bobX = Math.sin(state.time * 0.9 + idx * 1.4) * 5;
      const bobY = Math.cos(state.time * 0.8 + idx * 1.1) * 5;
      const spreadX = this.isMobile ? node.rx * 0.92 : node.rx * 1.05;
      const spreadY = this.isMobile ? node.ry * 0.78 : node.ry * 1.02;
      let x = cx + frontOx + spreadX * width + bobX;
      let y = cy + frontOy + spreadY * height + bobY;
      if (pullEase > 0) {
        x = x + (cx - x) * pullEase;
        y = y + (cy - y) * pullEase;
      }
      return { label: node.label, x, y };
    });

    ctx.save();
    ctx.globalAlpha = appear;

    // Connecting lines
    ctx.strokeStyle = 'rgba(243, 235, 221, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [a, b] of INTRO_GRAPH_EDGES) {
      ctx.moveTo(coords[a].x, coords[a].y);
      ctx.lineTo(coords[b].x, coords[b].y);
    }
    ctx.stroke();

    // Animated saffron & ember data pulses traveling along edges
    for (let i = 0; i < INTRO_GRAPH_EDGES.length; i++) {
      const [a, b] = INTRO_GRAPH_EDGES[i];
      const t = (state.time * (0.48 + (i % 3) * 0.16) + i * 0.27) % 1;
      const px = coords[a].x + (coords[b].x - coords[a].x) * t;
      const py = coords[a].y + (coords[b].y - coords[a].y) * t;
      ctx.fillStyle = i % 2 === 0 ? colors.saffron : colors.ember;
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Node pills
    const pillFont = this.isMobile ? 10 : 11.5;
    ctx.font = `700 ${pillFont}px ${INTRO_CONFIG.monoFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const node of coords) {
      const tw = ctx.measureText(node.label).width;
      const pw = tw + 18;
      const ph = pillFont + 12;

      ctx.fillStyle = '#151210';
      ctx.strokeStyle = 'rgba(255, 138, 31, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(node.x - pw * 0.5, node.y - ph * 0.5, pw, ph, ph * 0.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = colors.ivory;
      ctx.fillText(node.label, node.x, node.y + 0.5);
    }

    ctx.restore();
  }

  private renderHeroOne(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    minDim: number,
    state: DataStormState,
    pullEase: number
  ): void {
    const cfg = INTRO_CONFIG.storm;
    const baseH = clamp(minDim * cfg.heroVminRatio, cfg.heroMinPx, cfg.heroMaxPx);
    const drawBase = baseH * (256 / 152);
    const breath = 1 + Math.sin(state.time * 3.2) * 0.02;
    const swell = 1 + pullEase * 0.22;
    const size = drawBase * breath * swell;
    const auraSize = size * (1.85 + pullEase * 0.65);

    ctx.save();
    // Dark clear pocket directly behind the "1" so it always reads clearly
    const clearGrad = ctx.createRadialGradient(cx, cy, baseH * 0.2, cx, cy, baseH * 1.15);
    clearGrad.addColorStop(0.0, 'rgba(12, 10, 9, 0.85)');
    clearGrad.addColorStop(1.0, 'rgba(12, 10, 9, 0)');
    ctx.fillStyle = clearGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, baseH * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Charge ring during vortex pull-in
    if (pullEase > 0.02) {
      const r = baseH * (0.55 + (1 - pullEase) * 1.5);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = INTRO_CONFIG.colors.saffron;
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = pullEase * 0.68;
      ctx.stroke();
    }

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.72 + pullEase * 0.28;
    ctx.drawImage(this.heroSprites.aura, cx - auraSize * 0.5, cy - auraSize * 0.5, auraSize, auraSize);
    ctx.globalAlpha = 0.88 + pullEase * 0.12;
    ctx.drawImage(this.heroSprites.glow, cx - size * 0.5, cy - size * 0.5, size, size);
    ctx.restore();

    ctx.drawImage(this.heroSprites.core, cx - size * 0.5, cy - size * 0.5, size, size);
  }

  private renderShards(ctx: CanvasRenderingContext2D, cx: number, cy: number, sinceImpact: number): void {
    const duration = INTRO_CONFIG.timings.shatterDuration;
    if (sinceImpact < 0 || sinceImpact > duration) return;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const s of this.shards) {
      const t = sinceImpact - s.delay;
      if (t <= 0) continue;
      const life = clamp(t / (duration - s.delay), 0, 1);
      const fade = (1 - life) * (1 - life);
      if (fade <= 0.02) continue;

      const travel = (1 - Math.exp(-s.drag * t)) / s.drag;
      const x = cx + s.startX + s.vx * travel;
      const y = cy + s.startY + s.vy * travel + 55 * t * t;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(s.rot + s.omega * t);
      ctx.globalAlpha = fade;
      ctx.fillStyle = s.color;
      ctx.strokeStyle = s.color;

      if (s.isDigit) {
        ctx.font = `800 ${Math.round(s.size)}px ${INTRO_CONFIG.monoFont}`;
        ctx.fillText(s.glyph, 0, 0);
      } else {
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-s.len * 0.5, 0);
        ctx.lineTo(s.len * 0.5, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}
