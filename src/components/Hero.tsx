import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SITE_CONTENT } from '../config/content';
import { soundEngine } from '../audio/soundEngine';

export interface HeroProps {
  decodeTrigger: boolean;
}

const DECODE_MS = 780;

function getReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const Hero: React.FC<HeroProps> = ({ decodeTrigger }) => {
  const [reducedMotion] = useState<boolean>(() => getReducedMotion());
  const chars = useMemo(() => [...SITE_CONTENT.firstName, ...SITE_CONTENT.lastName], []);
  const [resolvedCount, setResolvedCount] = useState(() => (reducedMotion ? chars.length : 0));
  const [bits, setBits] = useState<Array<'0' | '1'>>(() =>
    chars.map((_, i) => ((i * 3 + 1) % 2 === 0 ? '1' : '0'))
  );
  const startedRef = useRef(false);
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef({ tx: 0, ty: 0, x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion) {
      setResolvedCount(chars.length);
      return;
    }
    if (!decodeTrigger || startedRef.current) return;
    startedRef.current = true;

    let rafId = 0;
    const start = performance.now();
    let lastFlip = start;

    const tick = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / DECODE_MS);
      const count = Math.min(chars.length, Math.floor(p * chars.length + 0.0001));
      setResolvedCount(count);

      if (now - lastFlip >= 46 && count < chars.length) {
        lastFlip = now;
        setBits((prev) =>
          prev.map((b, idx) => (idx >= count && Math.random() < 0.68 ? (b === '1' ? '0' : '1') : b))
        );
      }

      if (elapsed < DECODE_MS) rafId = requestAnimationFrame(tick);
      else setResolvedCount(chars.length);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [decodeTrigger, reducedMotion, chars]);

  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let active = true;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tiltRef.current.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      tiltRef.current.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const animate = () => {
      if (!active) return;
      const t = tiltRef.current;
      t.x += (t.tx - t.x) * 0.08;
      t.y += (t.ty - t.y) * 0.08;
      if (portraitRef.current) {
        const rotY = t.x * 7.5;
        const rotX = -t.y * 5.5;
        const moveX = t.x * 12;
        const moveY = t.y * 6;
        portraitRef.current.style.transform = `perspective(1000px) translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 0) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      active = false;
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const renderWord = (word: string, startIdx: number) => (
    <span className="inline-block whitespace-nowrap">
      {[...word].map((ch, off) => {
        const idx = startIdx + off;
        const done = idx < resolvedCount;
        return (
          <span key={idx} className="relative inline-block">
            <span className={done ? 'opacity-100' : 'opacity-0 select-none'}>{ch}</span>
            {!done && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[0.58em] font-extrabold leading-none text-[#FF8A1F]">
                {bits[idx]}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100svh-68px)] w-full flex-col justify-between overflow-x-clip bg-[#0C0A09] px-5 pt-5 pb-10 sm:px-8 sm:pt-7 lg:px-12 lg:pb-12"
    >
      {/* Top left & right metadata — stacks neatly on tiny phones so nothing overlaps */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7D776C] sm:text-[11px]">
        <span>{SITE_CONTENT.hero.topLeft}</span>
        <span>{SITE_CONTENT.hero.topRight}</span>
      </div>

      {/* Giant display name spanning across top */}
      <div className="relative mx-auto mt-5 flex w-full max-w-[1440px] flex-1 flex-col items-center justify-between sm:mt-4">
        <h1
          className="relative z-10 w-full select-none text-center font-display font-normal uppercase leading-[0.98] tracking-[0.005em] text-[#F3EBDD] sm:leading-[0.9]"
          style={{
            fontSize: 'clamp(3.3rem, 11.2vw, 10.6rem)',
          }}
        >
          <span className="sr-only">{SITE_CONTENT.name}</span>
          <span aria-hidden="true">
            {renderWord(SITE_CONTENT.firstName, 0)}{' '}
            {renderWord(SITE_CONTENT.lastName, SITE_CONTENT.firstName.length)}
          </span>
        </h1>

        {/* Centered cut-out portrait overlapping the giant letters */}
        <div className="relative z-20 -mt-3 flex w-full flex-col items-center sm:-mt-10 md:-mt-14 lg:-mt-20">
          <div
            ref={portraitRef}
            className="relative flex items-end justify-center will-change-transform"
          >
            <div
              className="pointer-events-none absolute bottom-[6%] h-[62%] w-[78%] rounded-full"
              style={{
                background: 'radial-gradient(circle at 42% 38%, #FF8A1F 0%, #E5482F 100%)',
              }}
              aria-hidden="true"
            />
            <img
              src={SITE_CONTENT.hero.photoSrc}
              alt={SITE_CONTENT.hero.photoAlt}
              width={931}
              height={1050}
              className="relative z-10 h-[285px] w-auto object-contain object-bottom drop-shadow-[0_24px_38px_rgba(0,0,0,0.65)] sm:h-[340px] md:h-[370px] lg:h-[395px]"
            />
          </div>

          <div
            className="pointer-events-none relative z-20 -mt-12 h-14 w-full max-w-[540px]"
            style={{
              background: 'linear-gradient(to top, #0C0A09 18%, rgba(12,10,9,0) 100%)',
            }}
            aria-hidden="true"
          />
        </div>

        {/* Subtitle + CTA */}
        <div className="relative z-30 mt-2 flex w-full max-w-[1440px] flex-col items-center justify-between gap-6 border-t border-[#F3EBDD]/15 pt-6 text-center md:mt-0 md:flex-row md:items-end md:text-left">
          <div>
            <p className="font-sans text-lg font-medium tracking-[-0.01em] text-[#F3EBDD] sm:text-2xl">
              {SITE_CONTENT.subtitle}
            </p>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.14em] text-[#7D776C]">
              SRMIST Kattankulathur · 2023-2027
            </p>
          </div>

          <a
            href={SITE_CONTENT.hero.ctaHref}
            onMouseEnter={() => soundEngine.playHoverTick()}
            className="inline-flex items-center gap-3 rounded-full bg-[#FF8A1F] px-7 py-3.5 font-sans text-sm font-bold uppercase tracking-[0.12em] text-[#0C0A09] transition-all duration-200 hover:bg-[#F3EBDD] hover:translate-y-[-1px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0A09]"
          >
            <span>{SITE_CONTENT.hero.ctaLabel}</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
};
