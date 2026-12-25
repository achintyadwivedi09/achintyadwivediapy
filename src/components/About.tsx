import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONTENT } from '../config/content';

gsap.registerPlugin(ScrollTrigger);

export const About: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [cgpaDisplay, setCgpaDisplay] = useState<string>(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return SITE_CONTENT.cgpaLabel;
    }
    return '0.00';
  });
  const words = SITE_CONTENT.about.statement.split(' ');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) {
      setCgpaDisplay(SITE_CONTENT.cgpaLabel);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-word',
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.06,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about-statement',
            start: 'top 84%',
            end: 'bottom 54%',
            scrub: 0.5,
          },
        }
      );

      gsap.to('.about-float', {
        y: -26,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      const counter = { val: 0 };
      gsap.to(counter, {
        val: SITE_CONTENT.cgpa,
        duration: 1.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.about-stats',
          start: 'top 85%',
          once: true,
        },
        onUpdate: () => {
          setCgpaDisplay(counter.val.toFixed(2));
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#0C0A09] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40"
    >
      {/* Floating code objects at corners */}
      <span
        aria-hidden="true"
        className="about-float pointer-events-none absolute left-6 top-12 font-mono text-4xl font-bold text-[#FF8A1F]/40 sm:left-14 sm:text-6xl"
      >
        {'{ }'}
      </span>
      <span
        aria-hidden="true"
        className="about-float pointer-events-none absolute right-6 top-16 font-mono text-3xl font-bold text-[#9BBF6A]/40 sm:right-16 sm:text-5xl"
      >
        {'</>'}
      </span>
      <span
        aria-hidden="true"
        className="about-float pointer-events-none absolute bottom-16 left-8 font-mono text-5xl font-extrabold text-[#7D776C]/35 sm:left-20 sm:text-7xl"
      >
        0
      </span>
      <span
        aria-hidden="true"
        className="about-float pointer-events-none absolute bottom-24 right-12 font-mono text-5xl font-extrabold text-[#E5482F]/35 sm:right-24 sm:text-7xl"
      >
        1
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 88 52"
        className="about-float pointer-events-none absolute right-[24%] top-[10%] hidden h-12 w-20 text-[#F3EBDD]/20 md:block"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path d="M22 44h44a14 14 0 0 0 2-27.8A20 20 0 0 0 30 14a16 16 0 0 0-8 30Z" />
      </svg>

      <div className="relative z-10 mx-auto max-w-[1220px] text-center">
        <h2
          className="select-none font-display uppercase leading-[0.9] tracking-[0.02em] text-transparent"
          style={{
            fontSize: 'clamp(4rem, 15vw, 12.5rem)',
            WebkitTextStroke: '2px rgba(243, 235, 221, 0.28)',
          }}
        >
          {SITE_CONTENT.about.heading}
        </h2>

        <p className="about-statement mx-auto mt-10 max-w-4xl font-sans text-xl font-medium leading-[1.36] tracking-[-0.02em] text-[#F3EBDD] sm:mt-14 sm:text-3xl lg:text-4xl">
          {words.map((word, idx) => (
            <span key={`${word}-${idx}`} className="about-word inline-block">
              {word}
              {idx < words.length - 1 ? '\u00A0' : ''}
            </span>
          ))}
        </p>

        <p className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-[#7D776C] sm:text-sm">
          {SITE_CONTENT.about.degreeLine}
        </p>

        {/* Three large highlight items: Prayagraj, UP / 8.99 (counts up) / 2027 */}
        <div className="about-stats mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-8 border-t border-[#F3EBDD]/14 pt-12 sm:mt-16 sm:grid-cols-3 sm:gap-6">
          {SITE_CONTENT.about.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center">
              <span
                className={`whitespace-nowrap font-display uppercase leading-none ${
                  stat.type === 'cgpa' ? 'text-[#FF8A1F]' : 'text-[#F3EBDD]'
                }`}
                style={{ fontSize: 'clamp(2.2rem, 4.1vw, 3.8rem)' }}
              >
                {stat.type === 'cgpa' ? cgpaDisplay : stat.value}
              </span>
              <span className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-[#7D776C]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
