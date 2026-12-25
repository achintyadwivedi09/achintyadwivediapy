import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { INTRO_CONFIG } from '../../config/introConfig';
import { soundEngine } from '../../audio/soundEngine';
import { DataStormRenderer } from './dataStorm';
import { computeBulletMetrics, computeShakeOffset, renderBullet } from './bullet';
import { PaperTearRenderer } from './tear';

export interface IntroSequenceProps {
  mainContentRef: React.RefObject<HTMLDivElement | null>;
  onHeroDecodeStart?: () => void;
  onComplete?: () => void;
  /** Increment/toggle to replay intro immediately (e.g. clicking blocked mic icon or Replay). */
  forceOpen?: boolean;
}

declare global {
  interface Window {
    __INTRO_SEEK__?: (seconds: number) => void;
  }
}

function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get(INTRO_CONFIG.replayQueryParam) === '1') return true;
  try {
    return window.sessionStorage.getItem(INTRO_CONFIG.sessionKey) !== '1';
  } catch {
    return true;
  }
}

function markSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_CONFIG.sessionKey, '1');
  } catch {
    // ignore storage limits
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function waitForFont(timeoutMs: number): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return Promise.resolve();
  return Promise.race([
    document.fonts
      .load(`800 48px ${INTRO_CONFIG.monoFont}`, '01')
      .then(() => undefined)
      .catch(() => undefined),
    new Promise<void>((r) => window.setTimeout(r, timeoutMs)),
  ]);
}

export const IntroSequence: React.FC<IntroSequenceProps> = ({
  mainContentRef,
  onHeroDecodeStart,
  onComplete,
  forceOpen = false,
}) => {
  // Starts IMMEDIATELY on page load — zero entry gate!
  const [active, setActive] = useState<boolean>(() => forceOpen || shouldPlayIntro());
  const [reducedMotion] = useState<boolean>(() => prefersReducedMotion());

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const rafRef = useRef<number | null>(null);
  const doneRef = useRef(false);
  const decodedRef = useRef(false);

  const onDecodeRef = useRef(onHeroDecodeStart);
  onDecodeRef.current = onHeroDecodeStart;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const triggerDecode = (withChime: boolean) => {
    if (decodedRef.current) return;
    decodedRef.current = true;
    onDecodeRef.current?.();
    if (withChime) {
      soundEngine.playRevealChime();
    }
  };

  // Lock scrolling while intro plays
  useLayoutEffect(() => {
    if (!active) {
      if (mainContentRef.current) {
        mainContentRef.current.style.transform = '';
        mainContentRef.current.style.opacity = '';
      }
      triggerDecode(false);
      return;
    }

    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    if (mainContentRef.current && !reducedMotion) {
      mainContentRef.current.style.transform = 'scale(0.97)';
      mainContentRef.current.style.opacity = '0.68';
    }

    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [active, reducedMotion, mainContentRef]);

  const skipIntro = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    markSeen();
    soundEngine.stopAllIntroSounds();
    triggerDecode(false);

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    timelineRef.current?.kill();
    timelineRef.current = null;

    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        duration: 0.24,
        ease: 'power2.out',
        onComplete: () => {
          if (mainContentRef.current) {
            mainContentRef.current.style.transform = '';
            mainContentRef.current.style.opacity = '';
          }
          setActive(false);
          onCompleteRef.current?.();
        },
      });
      if (mainContentRef.current) {
        gsap.to(mainContentRef.current, { scale: 1, opacity: 1, duration: 0.24, ease: 'power2.out' });
      }
    } else {
      setActive(false);
      onCompleteRef.current?.();
    }
  };

  // Global Escape skips & stops sound immediately
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        skipIntro();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  // Main Canvas 2D + GSAP auto-start playback
  useEffect(() => {
    if (!active) return;

    // Reduced-motion path: simple fade only
    if (reducedMotion) {
      triggerDecode(false);
      markSeen();
      const tl = gsap.timeline({
        onComplete: () => {
          if (mainContentRef.current) {
            mainContentRef.current.style.transform = '';
            mainContentRef.current.style.opacity = '';
          }
          setActive(false);
          onCompleteRef.current?.();
        },
      });
      if (overlayRef.current) {
        tl.to(overlayRef.current, {
          opacity: 0,
          duration: INTRO_CONFIG.timings.reducedMotionFade,
          ease: 'power2.out',
        });
      }
      timelineRef.current = tl;
      return () => {
        tl.kill();
      };
    }

    const canvas = canvasRef.current;
    const backdrop = backdropRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const offscreen = document.createElement('canvas');
    const offCtx = offscreen.getContext('2d', { alpha: false });
    if (!offCtx) return;

    let disposed = false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, INTRO_CONFIG.maxDpr);
    let isMobile = width < INTRO_CONFIG.mobileBreakpoint;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, INTRO_CONFIG.maxDpr);
      isMobile = width < INTRO_CONFIG.mobileBreakpoint;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      offscreen.width = canvas.width;
      offscreen.height = canvas.height;
      offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const state = { time: 0 };
    const mouse = { tx: 0, ty: 0, x: 0, y: 0 };
    let firedWhoosh = false;
    let firedCrack = false;
    let firedRip = false;
    let lastTickMs = 0;

    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouse.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let storm: DataStormRenderer | null = null;
    const tear = new PaperTearRenderer(width, isMobile);

    const renderFrame = (time: number, silent = false) => {
      if (disposed || doneRef.current) return;
      const { timings, bullet: bCfg } = INTRO_CONFIG;

      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;

      const pull = clamp((time - timings.pullStart) / (timings.stormEnd - timings.pullStart), 0, 1);
      const bm = computeBulletMetrics(time, width, height);
      const impacted = bm.sinceImpact >= 0;
      const shake = computeShakeOffset(bm.sinceImpact);

      if (!silent) {
        if (!firedWhoosh && time >= timings.bulletStart) {
          firedWhoosh = true;
          soundEngine.playBulletWhoosh();
        }
        if (!firedCrack && impacted) {
          firedCrack = true;
          soundEngine.playImpactCrack();
        }
        if (!firedRip && time >= timings.tearStart) {
          firedRip = true;
          soundEngine.playPaperRip();
        }
      }

      let ripProgress = 0;
      if (time >= timings.tearStart) {
        const bRip = clamp((bm.x - bCfg.tearLagPx) / width, 0, 1);
        const tRip = clamp((time - timings.tearStart) / (timings.tearRipEnd - timings.tearStart), 0, 1);
        ripProgress = time < timings.bulletEnd ? bRip : Math.max(bRip, tRip);
      }

      const peelProgress = clamp((time - timings.peelStart) / (timings.peelEnd - timings.peelStart), 0, 1);
      const revealP = clamp((time - timings.revealStart) / (timings.revealEnd - timings.revealStart), 0, 1);

      if (mainContentRef.current) {
        const eased = 1 - Math.pow(1 - revealP, 2.2);
        const sc = 0.97 + 0.03 * eased;
        const op = 0.68 + 0.32 * eased;
        mainContentRef.current.style.transform = `scale(${sc.toFixed(4)})`;
        mainContentRef.current.style.opacity = op.toFixed(4);
      }

      if (time >= timings.heroDecodeStart) {
        triggerDecode(!silent);
      }

      if (peelProgress >= 1) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      if (storm) {
        offCtx.save();
        offCtx.fillStyle = INTRO_CONFIG.colors.background;
        offCtx.fillRect(0, 0, width, height);
        if (shake.dx !== 0 || shake.dy !== 0) {
          offCtx.translate(shake.dx, shake.dy);
        }
        const newlyTyped = storm.render(offCtx, width, height, {
          time,
          px: mouse.x,
          py: mouse.y,
          pull,
          impacted,
          sinceImpact: bm.sinceImpact,
        });
        offCtx.restore();

        if (!silent && newlyTyped > 0 && time < timings.pullStart) {
          const now = performance.now();
          if (now - lastTickMs > 70) {
            lastTickMs = now;
            soundEngine.playKeyTick();
          }
        }
      } else {
        offCtx.fillStyle = INTRO_CONFIG.colors.background;
        offCtx.fillRect(0, 0, width, height);
      }

      tear.render(ctx, offscreen, width, height, ripProgress, peelProgress, time);

      if (bm.visible || (bm.sinceImpact >= 0 && bm.sinceImpact < 0.36)) {
        renderBullet(ctx, width, height, bm);
      }

      if (backdrop && ripProgress > 0) {
        backdrop.style.display = 'none';
      }
    };

    const onResize = () => {
      resize();
      storm?.setMobile(isMobile);
      tear.updateViewport(isMobile);
      renderFrame(state.time, true);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    const onVisibility = () => {
      const tl = timelineRef.current;
      if (!tl) return;
      if (document.hidden) tl.pause();
      else if (!doneRef.current) tl.resume();
    };
    document.addEventListener('visibilitychange', onVisibility);

    let seekPinned: number | null = null;
    if (import.meta.env.DEV) {
      window.__INTRO_SEEK__ = (sec: number) => {
        const clamped = clamp(sec, 0, INTRO_CONFIG.timings.total);
        seekPinned = clamped;
        if (timelineRef.current) {
          timelineRef.current.pause();
          timelineRef.current.time(clamped);
        }
        state.time = clamped;
        renderFrame(clamped, true);
      };
    }

    // Attempt autoplay sound immediately on load
    void soundEngine.tryAutoStart().then((started) => {
      if (!disposed && started && seekPinned === null && state.time < INTRO_CONFIG.timings.bulletStart) {
        soundEngine.startRisingHum(Math.max(0.2, INTRO_CONFIG.timings.stormEnd - state.time));
      }
    });

    waitForFont(INTRO_CONFIG.fontLoadTimeoutMs).then(() => {
      if (disposed || doneRef.current) return;
      storm = new DataStormRenderer(isMobile);
      const startAt = seekPinned ?? 0;
      state.time = startAt;
      renderFrame(startAt, seekPinned !== null);
      if (backdrop) backdrop.style.backgroundColor = 'transparent';

      let dirty = false;
      const tick = () => {
        if (disposed || doneRef.current) return;
        if (dirty) {
          dirty = false;
          renderFrame(state.time);
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);

      const tl = gsap.timeline({
        onComplete: () => {
          soundEngine.stopAllIntroSounds();
          if (!doneRef.current) {
            doneRef.current = true;
            markSeen();
            triggerDecode(true);
            if (mainContentRef.current) {
              mainContentRef.current.style.transform = '';
              mainContentRef.current.style.opacity = '';
            }
            setActive(false);
            onCompleteRef.current?.();
          }
        },
      });
      tl.to(state, {
        time: INTRO_CONFIG.timings.total,
        duration: INTRO_CONFIG.timings.total,
        ease: 'none',
        onUpdate: () => {
          dirty = true;
        },
      });
      if (document.hidden || seekPinned !== null) {
        tl.pause();
        if (seekPinned !== null) tl.time(seekPinned);
      }
      timelineRef.current = tl;
    });

    return () => {
      disposed = true;
      soundEngine.stopAllIntroSounds();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      timelineRef.current?.kill();
      if (import.meta.env.DEV) delete window.__INTRO_SEEK__;
    };
  }, [active, reducedMotion, mainContentRef]);

  if (!active) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 overflow-hidden"
      role="presentation"
      aria-label="Portfolio intro animation"
    >
      <div
        ref={backdropRef}
        className="pointer-events-none fixed inset-0 bg-[#0C0A09]"
        aria-hidden="true"
      />

      {!reducedMotion && (
        <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
      )}

      {/* Positioned clearly to the left of the floating bottom-right mic icon */}
      <button
        type="button"
        onClick={skipIntro}
        className="fixed bottom-5 right-[72px] z-[60] rounded-full border border-[#F3EBDD]/30 bg-[#0C0A09]/85 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F3EBDD] transition-colors duration-200 hover:border-[#FF8A1F] hover:text-[#FF8A1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0A09]"
        aria-label="Skip intro"
      >
        Skip intro
      </button>
    </div>
  );
};

export default IntroSequence;
