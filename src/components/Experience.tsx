import React from 'react';
import { SITE_CONTENT } from '../config/content';

export const Experience: React.FC = () => {
  return (
    <section
      id="experience"
      className="relative z-20 w-full border-t border-[#F3EBDD]/12 bg-[#0C0A09] px-5 py-20 text-[#F3EBDD] sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <h2
          className="mb-12 font-display uppercase leading-[0.88] text-[#F3EBDD] sm:mb-16"
          style={{ fontSize: 'clamp(3rem, 8.5vw, 6.4rem)' }}
        >
          {SITE_CONTENT.experience.heading}
        </h2>

        <div className="border-t border-[#F3EBDD]/16">
          {SITE_CONTENT.experience.items.map((item, idx) => (
            <div
              key={`${item.organization}-${item.period}`}
              className="grid grid-cols-1 gap-3 border-b border-[#F3EBDD]/16 py-8 sm:grid-cols-[190px_1fr] sm:items-start sm:gap-8 sm:py-10"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#FF8A1F]">
                  {`0${idx + 1}`}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#7D776C]">
                  {item.period}
                </span>
              </div>

              <div>
                <h3 className="font-sans text-2xl font-bold text-[#F3EBDD] sm:text-3xl">
                  {item.role}
                </h3>
                <p className="mt-1 font-mono text-xs uppercase tracking-[0.12em] text-[#FF8A1F]">
                  {item.organization}
                </p>
                <p className="mt-3 max-w-2xl font-sans text-base leading-relaxed text-[#DDD3C2]/85">
                  {item.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
