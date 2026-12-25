/**
 * Central configuration for Part A: Warm Editorial Data Storm -> Bullet -> Paper Tear.
 */

export const INTRO_CONFIG = {
  sessionKey: 'achintya_portfolio_intro_v2',
  replayQueryParam: 'intro',
  mobileBreakpoint: 768,
  maxDpr: 2,
  fontLoadTimeoutMs: 1200,
  monoFont: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  displayFont: '"Anton", "Impact", sans-serif',

  colors: {
    background: '#0C0A09',
    ivory: '#F3EBDD',
    saffron: '#FF8A1F',
    ember: '#E5482F',
    leaf: '#9BBF6A',
    grey: '#7D776C',
    warmMid: '#B8A893',
    edgeShadow: 'rgba(12, 10, 9, 0.72)',
  },

  /**
   * Timings in seconds after user clicks to enter.
   * 0.0-3.5s: data storm (2.8-3.5s vortex pulls everything into central "1")
   * 3.5-4.0s: saffron bullet crosses horizontally at y=50%, shatters "1"
   * 4.0-5.2s: paper tear rips behind bullet & halves peel apart revealing live page
   */
  timings: {
    stormStart: 0.0,
    pullStart: 2.8,
    stormEnd: 3.5,

    bulletStart: 3.5,
    bulletEnd: 4.0,
    flashDuration: 0.08,
    shakeDuration: 0.18,
    shakeAmplitude: 7,
    shatterDuration: 1.0,

    tearStart: 3.62,
    tearRipEnd: 4.18,
    peelStart: 4.12,
    peelEnd: 5.2,
    revealStart: 4.25,
    revealEnd: 5.2,
    heroDecodeStart: 4.55,
    total: 5.2,

    reducedMotionFade: 0.45,
  },

  storm: {
    rollDeg: -16,
    pitchDeg: 64,
    yawDeg: 14,
    focalLength: 620,
    cameraZ: 640,
    nearClipZ: 90,
    desktop: { rows: 26, cols: 38, shards: 34, scraps: 18 },
    mobile: { rows: 16, cols: 22, shards: 20, scraps: 10 },
    rowSpacing: 74,
    colSpacing: 50,
    rowSpeedMin: 24,
    rowSpeedMax: 66,
    parallaxBack: 14,
    parallaxMid: 28,
    parallaxFront: 46,
    heroMinPx: 96,
    heroMaxPx: 182,
    heroVminRatio: 0.17,
  },

  bullet: {
    accelPower: 1.48,
    trailWidthRatio: 0.46,
    trailWidthMin: 240,
    coreLength: 68,
    coreThickness: 6.5,
    shockwaveAngleDeg: 22,
    shockwaveLength: 200,
    tearLagPx: 44,
  },

  tear: {
    stepMinPx: 9,
    stepMaxPx: 22,
    jitterY: 12,
    initialWedgePx: 10,
    topRotationDeg: -2.4,
    bottomRotationDeg: 2.2,
    exitMarginRatio: 0.28,
    edgeCoreWidth: 1.6,
    edgeGlowWidth: 9,
    fibresPer100Px: 11,
  },
} as const;
