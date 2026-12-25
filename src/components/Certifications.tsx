import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { SITE_CONTENT, type CertFilter, type CertificationItem } from '../config/content';
import { soundEngine } from '../audio/soundEngine';

gsap.registerPlugin(ScrollTrigger, Flip);

const DOT_HEX = {
  saffron: '#FF8A1F',
  ember: '#E5482F',
  leaf: '#9BBF6A',
} as const;

const JAGGED_TOP =
  'polygon(0% 0%, 100% 0%, 100% 50%, 93% 54%, 86% 47%, 78% 55%, 70% 48%, 62% 54%, 54% 46%, 46% 55%, 38% 48%, 30% 54%, 22% 47%, 14% 55%, 7% 49%, 0% 52%)';
const JAGGED_BOTTOM =
  'polygon(0% 52%, 7% 49%, 14% 55%, 22% 47%, 30% 54%, 38% 48%, 46% 55%, 54% 46%, 62% 54%, 70% 48%, 78% 55%, 86% 47%, 93% 54%, 100% 50%, 100% 100%, 0% 100%)';

interface CertCardProps {
  cert: CertificationItem;
  isOpen: boolean;
  reducedMotion: boolean;
  canHoverTilt: boolean;
  onToggle: (id: string) => void;
}

const CertCard: React.FC<CertCardProps> = ({
  cert,
  isOpen,
  reducedMotion,
  canHoverTilt,
  onToggle,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const bulletRef = useRef<HTMLDivElement | null>(null);
  const topHalfRef = useRef<HTMLDivElement | null>(null);
  const bottomHalfRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const accent = DOT_HEX[cert.accent];

  // Animate mini-bullet + jagged middle tear open/close
  useEffect(() => {
    const bullet = bulletRef.current;
    const topHalf = topHalfRef.current;
    const bottomHalf = bottomHalfRef.current;
    const inner = innerRef.current;
    if (!topHalf || !bottomHalf || !inner) return;

    if (reducedMotion) {
      gsap.set([topHalf, bottomHalf], { yPercent: 0, rotate: 0 });
      gsap.to(topHalf, { opacity: isOpen ? 0 : 1, duration: 0.22, ease: 'power2.out' });
      gsap.to(bottomHalf, { opacity: isOpen ? 0 : 1, duration: 0.22, ease: 'power2.out' });
      gsap.to(inner, { opacity: isOpen ? 1 : 0, duration: 0.25, ease: 'power2.out' });
      return;
    }

    const tl = gsap.timeline();
    if (isOpen) {
      tl.set(inner, { opacity: 1 });
      if (bullet) {
        tl.fromTo(
          bullet,
          { xPercent: -115, opacity: 1 },
          { xPercent: 115, opacity: 0.9, duration: 0.22, ease: 'power2.in' }
        ).set(bullet, { opacity: 0 });
      }
      tl.to(
        topHalf,
        { yPercent: -56, rotate: -4, duration: 0.48, ease: 'power3.out' },
        bullet ? '-=0.1' : 0
      ).to(
        bottomHalf,
        { yPercent: 56, rotate: 3.5, duration: 0.48, ease: 'power3.out' },
        '<'
      );
    } else {
      tl.to([topHalf, bottomHalf], {
        yPercent: 0,
        rotate: 0,
        opacity: 1,
        duration: 0.36,
        ease: 'power3.inOut',
      }).set(inner, { opacity: 0 });
    }

    return () => {
      tl.kill();
    };
  }, [isOpen, reducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverTilt || reducedMotion || isOpen || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = -(py - 0.5) * 12;
    const ry = (px - 0.5) * 12;
    cardRef.current.style.transform = `perspective(800px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
    if (sheenRef.current) {
      sheenRef.current.style.background = `radial-gradient(240px circle at ${(px * 100).toFixed(0)}% ${(py * 100).toFixed(0)}%, rgba(255,138,31,0.22), transparent 72%)`;
      sheenRef.current.style.opacity = '1';
    }
  };

  const handleMouseLeave = () => {
    if (cardRef.current && !isOpen) {
      cardRef.current.style.transform = '';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle(cert.id);
    }
  };

  const faceContent = (
    <div className="flex h-full flex-col justify-between p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7D776C]">
          {cert.issuer}
        </span>
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        />
      </div>

      <h3 className="mt-4 font-sans text-lg font-bold leading-snug text-[#F3EBDD] sm:text-xl">
        {cert.title}
      </h3>

      <div className="mt-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em]">
        <span className="text-[#7D776C]">{cert.date}</span>
        <span className="text-[#FF8A1F]">Tear to verify →</span>
      </div>
    </div>
  );

  return (
    <div
      data-cert-id={cert.id}
      ref={cardRef}
      role="button"
      tabIndex={0}
      aria-expanded={isOpen}
      aria-label={`${cert.title}, ${cert.issuer}, ${cert.date}. ${isOpen ? 'Press Enter to close' : 'Press Enter to tear open and verify certificate'}.`}
      onClick={(e) => {
        // Allow clicking the inner Verify link without toggling shut
        if ((e.target as HTMLElement).closest('a')) return;
        onToggle(cert.id);
      }}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="cert-deck-card group relative min-h-[208px] cursor-pointer overflow-hidden rounded-2xl border border-[#F3EBDD]/18 bg-[#0C0A09] text-left transition-transform duration-150 ease-out will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0A09]"
    >
      {/* Revealed inner certificate details + Verify link */}
      <div
        ref={innerRef}
        style={{ opacity: isOpen ? 1 : 0 }}
        className="absolute inset-0 z-10 flex flex-col justify-between bg-[#1D1916] p-5 sm:p-6"
      >
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#FF8A1F]">
            {cert.issuer} · {cert.date}
          </p>
          <p className="mt-2 font-sans text-base font-bold leading-snug text-[#F3EBDD] sm:text-lg">
            {cert.title}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 pt-4">
          <a
            href={cert.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={isOpen ? 0 : -1}
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={() => soundEngine.playHoverTick()}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF8A1F] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0C0A09] transition-colors hover:bg-[#F3EBDD] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EBDD]"
          >
            <span>Verify certificate</span>
            <span aria-hidden="true">↗</span>
          </a>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7D776C]">
            Close
          </span>
        </div>
      </div>

      {/* Top torn half */}
      <div
        ref={topHalfRef}
        style={{ clipPath: JAGGED_TOP }}
        className="pointer-events-none absolute inset-0 z-20 border-b border-[#F3EBDD]/60 bg-[#151210]"
      >
        {faceContent}
      </div>

      {/* Bottom torn half */}
      <div
        ref={bottomHalfRef}
        style={{ clipPath: JAGGED_BOTTOM }}
        className="pointer-events-none absolute inset-0 z-20 bg-[#151210]"
      >
        {faceContent}
      </div>

      {/* Saffron hover sheen sweep */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 opacity-0 transition-opacity duration-200"
      />

      {/* Mini saffron horizontal bullet on tear */}
      <div
        ref={bulletRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute left-0 right-0 top-1/2 z-40 h-[3px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#FF8A1F] to-[#F3EBDD] shadow-[0_0_14px_#FF8A1F]"
      />
    </div>
  );
};

export const Certifications: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const [filter, setFilter] = useState<CertFilter>('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const [reducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [canHoverTilt] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );

  const visibleItems = useMemo(() => {
    if (filter === 'All') return SITE_CONTENT.certifications.items;
    return SITE_CONTENT.certifications.items.filter((c) => c.filterKey === filter);
  }, [filter]);

  // Escape closes any open certificate card
  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId]);

  // Fanned deck -> grid deal on scroll (skipped under reduced motion)
  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !gridRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.cert-deck-card');
      const total = cards.length;
      const mid = (total - 1) / 2;

      gsap.from(cards, {
        x: (i) => (mid - i) * 32,
        y: (i) => Math.abs(i - mid) * 14 + 40,
        rotation: (i) => (i - mid) * 4.5,
        opacity: 0.25,
        duration: 0.85,
        stagger: { each: 0.045, from: 'center' },
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: gridRef.current,
          start: 'top 82%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Smooth GSAP Flip rearrangement when switching filter chips
  useLayoutEffect(() => {
    if (!flipStateRef.current) return;
    const state = flipStateRef.current;
    flipStateRef.current = null;

    if (reducedMotion) return;

    Flip.from(state, {
      duration: 0.45,
      ease: 'power2.inOut',
      stagger: 0.025,
      absolute: false,
      clearProps: 'transform',
    });
  }, [filter, reducedMotion]);

  const handleFilterChange = (next: CertFilter) => {
    if (next === filter) return;
    soundEngine.playHoverTick();
    if (!reducedMotion && gridRef.current) {
      flipStateRef.current = Flip.getState(gridRef.current.querySelectorAll('.cert-deck-card'));
    }
    setOpenId(null);
    setFilter(next);
  };

  const handleToggleCard = (id: string) => {
    setOpenId((prev) => {
      const next = prev === id ? null : id;
      if (next !== null) {
        soundEngine.playMiniRip();
      }
      return next;
    });
  };

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className="relative z-20 w-full border-t border-[#F3EBDD]/12 bg-[#0C0A09] px-5 py-20 text-[#F3EBDD] sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
          <h2
            className="font-display uppercase leading-[0.88] text-[#F3EBDD]"
            style={{ fontSize: 'clamp(3rem, 8.5vw, 6.4rem)' }}
          >
            {SITE_CONTENT.certifications.heading}
          </h2>
          <p className="max-w-sm font-sans text-sm text-[#7D776C] sm:text-base">
            {SITE_CONTENT.certifications.subheading}
          </p>
        </div>

        {/* Filter chips + live visible counter */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" aria-label="Filter certifications" className="flex flex-wrap gap-2">
            {SITE_CONTENT.certifications.filters.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleFilterChange(f)}
                  className={`rounded-full border px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.1em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F] ${
                    active
                      ? 'border-[#FF8A1F] bg-[#FF8A1F] text-[#0C0A09]'
                      : 'border-[#F3EBDD]/20 bg-transparent text-[#F3EBDD]/80 hover:border-[#FF8A1F] hover:text-[#F3EBDD]'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>

          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#7D776C]" aria-live="polite">
            Showing <span className="text-[#FF8A1F]">{visibleItems.length}</span> /{' '}
            {SITE_CONTENT.certifications.items.length} certificates
          </p>
        </div>

        {/* Responsive 1-2 col mobile, 3 col desktop grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5"
        >
          {visibleItems.map((cert) => (
            <CertCard
              key={cert.id}
              cert={cert}
              isOpen={openId === cert.id}
              reducedMotion={reducedMotion}
              canHoverTilt={canHoverTilt}
              onToggle={handleToggleCard}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
