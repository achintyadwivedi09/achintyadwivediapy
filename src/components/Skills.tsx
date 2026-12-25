import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONTENT } from '../config/content';

gsap.registerPlugin(ScrollTrigger);

export const Skills: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.skill-row', {
        y: 28,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative z-10 w-full rounded-t-[36px] bg-[#F3EBDD] px-5 py-20 text-[#0C0A09] sm:rounded-t-[56px] sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col justify-between gap-4 pb-12 sm:flex-row sm:items-end sm:pb-16">
          <h2
            className="font-display uppercase leading-[0.88] text-[#0C0A09]"
            style={{ fontSize: 'clamp(3.6rem, 10vw, 7.8rem)' }}
          >
            {SITE_CONTENT.skills.heading}
          </h2>
          <p className="max-w-sm font-sans text-base text-[#0C0A09]/70 sm:text-lg">
            {SITE_CONTENT.skills.intro}
          </p>
        </div>

        <div className="border-t border-[#0C0A09]/18">
          {SITE_CONTENT.skills.groups.map((group) => (
            <div
              key={group.number}
              className="skill-row group grid grid-cols-1 gap-4 border-b border-[#0C0A09]/18 py-8 transition-colors hover:bg-[#0C0A09]/[0.03] sm:grid-cols-[110px_220px_1fr] sm:items-start sm:gap-8 sm:py-10"
            >
              <span className="font-display text-5xl leading-none text-[#0C0A09] transition-colors group-hover:text-[#E5482F] sm:text-6xl">
                {group.number}
              </span>

              <h3 className="pt-1 font-sans text-2xl font-bold uppercase tracking-[-0.01em] text-[#0C0A09] sm:text-3xl">
                {group.category}
              </h3>

              <div className="flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-[#0C0A09]/25 px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#0C0A09] transition-colors group-hover:border-[#0C0A09] group-hover:bg-[#0C0A09] group-hover:text-[#F3EBDD]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
