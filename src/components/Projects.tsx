import React from 'react';
import { SITE_CONTENT } from '../config/content';

const ACCENT_HEX = {
  saffron: '#FF8A1F',
  ember: '#E5482F',
  leaf: '#9BBF6A',
  ivory: '#F3EBDD',
} as const;

export const Projects: React.FC = () => {
  return (
    <section
      id="projects"
      className="relative z-20 -mt-8 w-full rounded-t-[36px] bg-[#0C0A09] px-5 pt-20 pb-28 text-[#F3EBDD] sm:rounded-t-[56px] sm:px-8 sm:pt-28 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-14 flex flex-col justify-between gap-4 sm:mb-20 sm:flex-row sm:items-end">
          <h2
            className="font-display uppercase leading-[0.88] text-[#F3EBDD]"
            style={{ fontSize: 'clamp(3.6rem, 10vw, 7.8rem)' }}
          >
            {SITE_CONTENT.projects.heading}
          </h2>
          <p className="max-w-sm font-sans text-base text-[#7D776C] sm:text-lg">
            {SITE_CONTENT.projects.subheading}
          </p>
        </div>

        {/* Four sticky stacking project cards — zero repo/live buttons */}
        <div className="relative flex flex-col gap-8 sm:gap-10">
          {SITE_CONTENT.projects.items.map((project, idx) => {
            const accent = ACCENT_HEX[project.accent];
            const stickyTopPx = 88 + idx * 24;

            return (
              <article
                key={project.id}
                style={{ top: `${stickyTopPx}px` }}
                className="sticky rounded-[28px] border border-[#F3EBDD]/20 bg-[#151210] p-6 shadow-[0_-18px_48px_rgba(0,0,0,0.62)] sm:p-10"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-[#F3EBDD]/12 pb-6 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-5 sm:gap-7">
                    <span
                      className="font-display text-5xl leading-none sm:text-6xl"
                      style={{ color: accent }}
                    >
                      {project.index}
                    </span>
                    <div>
                      <h3 className="font-display text-3xl uppercase tracking-[0.02em] text-[#F3EBDD] sm:text-5xl">
                        {project.title}
                      </h3>
                      <p className="mt-2 max-w-2xl font-sans text-sm leading-relaxed text-[#DDD3C2]/90 sm:text-base">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-[#7D776C] sm:pt-2">
                    {project.period}
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-center">
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#1D1916] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F3EBDD]/90"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-[#F3EBDD]/12 bg-[#0C0A09] p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: accent }}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D776C]">
                        {project.id}
                      </span>
                    </div>
                    <pre className="font-mono text-xs leading-6 sm:text-[13px]">
                      {project.snippet.map((line, i) => (
                        <div
                          key={i}
                          style={{
                            color: line.trimStart().startsWith('//')
                              ? '#7D776C'
                              : i === project.snippet.length - 1
                                ? '#9BBF6A'
                                : '#F3EBDD',
                          }}
                        >
                          {line}
                        </div>
                      ))}
                    </pre>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
