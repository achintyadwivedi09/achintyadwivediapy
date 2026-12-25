import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONTENT } from '../config/content';

gsap.registerPlugin(ScrollTrigger);

const ACCENT_MAP = {
  saffron: '#FF8A1F',
  ember: '#E5482F',
  leaf: '#9BBF6A',
  ivory: '#F3EBDD',
} as const;

export const MovingStrips: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const topRowRef = useRef<HTMLDivElement | null>(null);
  const bottomRowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (topRowRef.current) {
        gsap.fromTo(
          topRowRef.current,
          { xPercent: -4 },
          {
            xPercent: -22,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }

      if (bottomRowRef.current) {
        gsap.fromTo(
          bottomRowRef.current,
          { xPercent: -22 },
          {
            xPercent: -4,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const repeatedTech = [...SITE_CONTENT.marqueeTech, ...SITE_CONTENT.marqueeTech];
  const topTiles = [...SITE_CONTENT.scrollTilesTop, ...SITE_CONTENT.scrollTilesTop];
  const bottomTiles = [...SITE_CONTENT.scrollTilesBottom, ...SITE_CONTENT.scrollTilesBottom];

  return (
    <section
      ref={sectionRef}
      aria-label="Technologies and code snapshots"
      className="relative w-full overflow-x-clip border-y border-[#F3EBDD]/12 bg-[#0C0A09] py-12 sm:py-16"
    >
      {/* Continuous tech marquee */}
      <div className="mb-10 overflow-hidden border-y border-[#F3EBDD]/10 py-4 sm:mb-12">
        <div className="flex w-max animate-marquee items-center gap-10 pr-10">
          {repeatedTech.map((tech, i) => (
            <div key={`${tech}-${i}`} className="flex items-center gap-10 whitespace-nowrap">
              <span className="font-display text-2xl uppercase tracking-[0.06em] text-[#F3EBDD]/90 sm:text-4xl">
                {tech}
              </span>
              <span
                className="inline-block h-2 w-2 rotate-45 bg-[#FF8A1F]"
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Two scroll-scrubbed opposite-sliding tile rows (matches recording Frame 1) */}
      <div className="flex flex-col gap-4 sm:gap-5">
        <div ref={topRowRef} className="flex w-max gap-4 will-change-transform sm:gap-5">
          {topTiles.map((tile, i) => (
            <div
              key={`top-${i}`}
              className="flex h-[156px] w-[260px] shrink-0 flex-col justify-between rounded-2xl border border-[#F3EBDD]/15 bg-[#151210] p-5 sm:h-[178px] sm:w-[320px]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#7D776C]">
                  {tile.label}
                </span>
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: ACCENT_MAP[tile.accent] }}
                  aria-hidden="true"
                />
              </div>
              <pre
                className="overflow-hidden font-mono text-xs leading-relaxed sm:text-[13px]"
                style={{ color: tile.accent === 'leaf' ? '#9BBF6A' : '#F3EBDD' }}
              >
                {tile.code}
              </pre>
            </div>
          ))}
        </div>

        <div ref={bottomRowRef} className="flex w-max gap-4 will-change-transform sm:gap-5">
          {bottomTiles.map((tile, i) => (
            <div
              key={`bot-${i}`}
              className="flex h-[156px] w-[260px] shrink-0 flex-col justify-between rounded-2xl border border-[#F3EBDD]/15 bg-[#1D1916] p-5 sm:h-[178px] sm:w-[320px]"
            >
              <div className="flex items-center justify-between">
                <span
                  className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: ACCENT_MAP[tile.accent] }}
                >
                  {tile.label}
                </span>
                <span className="font-mono text-[10px] text-[#7D776C]">//</span>
              </div>
              <pre className="overflow-hidden font-mono text-xs leading-relaxed text-[#F3EBDD]/90 sm:text-[13px]">
                {tile.code}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
