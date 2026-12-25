import React from 'react';
import { SITE_CONTENT } from '../config/content';
import { soundEngine } from '../audio/soundEngine';

export const ContactFooter: React.FC = () => {
  return (
    <footer
      id="contact"
      className="relative z-30 w-full rounded-t-[36px] bg-[#F3EBDD] px-5 pt-20 pb-20 text-[#0C0A09] sm:rounded-t-[56px] sm:px-8 sm:pt-28 sm:pb-14 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <h2
              className="font-display uppercase leading-[0.9] text-[#0C0A09]"
              style={{ fontSize: 'clamp(3.2rem, 10vw, 7.6rem)' }}
            >
              {SITE_CONTENT.contact.heading}
            </h2>
            <p className="mt-5 max-w-lg font-sans text-lg text-[#0C0A09]/75 sm:text-xl">
              {SITE_CONTENT.contact.subcopy}
            </p>
          </div>

          <div className="flex flex-col gap-4 border-t border-[#0C0A09]/18 pt-6 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
            <a
              href={SITE_CONTENT.contact.emailHref}
              onMouseEnter={() => soundEngine.playHoverTick()}
              className="group flex items-center justify-between gap-4 border-b border-[#0C0A09]/16 pb-4 font-mono text-sm font-bold text-[#0C0A09] transition-colors hover:text-[#E5482F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F]"
            >
              <span className="truncate">{SITE_CONTENT.contact.email}</span>
              <span aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1">
                →
              </span>
            </a>

            <a
              href={SITE_CONTENT.contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => soundEngine.playHoverTick()}
              className="group flex items-center justify-between gap-4 border-b border-[#0C0A09]/16 pb-4 font-mono text-sm font-bold text-[#0C0A09] transition-colors hover:text-[#E5482F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F]"
            >
              <span className="truncate">{SITE_CONTENT.contact.linkedinLabel}</span>
              <span aria-hidden="true" className="shrink-0 text-[11px] uppercase tracking-[0.12em]">
                LinkedIn ↗
              </span>
            </a>

            <a
              href={SITE_CONTENT.contact.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => soundEngine.playHoverTick()}
              className="group flex items-center justify-between gap-4 border-b border-[#0C0A09]/16 pb-4 font-mono text-sm font-bold text-[#0C0A09] transition-colors hover:text-[#E5482F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F]"
            >
              <span className="truncate">{SITE_CONTENT.contact.githubLabel}</span>
              <span aria-hidden="true" className="shrink-0 text-[11px] uppercase tracking-[0.12em]">
                GitHub ↗
              </span>
            </a>
          </div>
        </div>

        {/* Row of animated geometric shapes drawn in SVG/code */}
        <div
          aria-hidden="true"
          className="mt-16 flex items-center justify-between gap-3 border-y border-[#0C0A09]/14 py-7 sm:mt-20 sm:gap-6 sm:py-8"
        >
          <svg viewBox="0 0 64 64" className="h-8 w-8 animate-spin-slow text-[#FF8A1F] sm:h-12 sm:w-12">
            <circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="18 10" />
            <circle cx="32" cy="32" r="8" fill="#0C0A09" />
          </svg>

          <svg viewBox="0 0 64 64" className="h-8 w-8 animate-pulse text-[#E5482F] sm:h-11 sm:w-11">
            <polygon points="32,6 58,32 32,58 6,32" fill="currentColor" />
          </svg>

          <svg viewBox="0 0 64 64" className="h-8 w-8 animate-bob text-[#9BBF6A] sm:h-12 sm:w-12">
            <path d="M8 44 A24 24 0 0 1 56 44 Z" fill="currentColor" />
          </svg>

          <svg viewBox="0 0 64 64" className="h-8 w-8 text-[#0C0A09] sm:h-11 sm:w-11">
            <rect x="8" y="8" width="18" height="18" fill="currentColor" />
            <rect x="38" y="38" width="18" height="18" fill="currentColor" />
            <rect x="38" y="8" width="18" height="18" fill="#FF8A1F" />
            <rect x="8" y="38" width="18" height="18" fill="#E5482F" />
          </svg>

          <svg viewBox="0 0 80 48" className="h-7 w-11 animate-bob-slow text-[#0C0A09] sm:h-10 sm:w-16">
            <polyline
              points="8,36 28,12 48,36 68,12"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="square"
            />
          </svg>

          <svg viewBox="0 0 64 64" className="h-8 w-8 text-[#0C0A09] sm:h-12 sm:w-12">
            <circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" strokeWidth="3.5" />
            <circle cx="32" cy="32" r="10" fill="#FF8A1F" className="animate-pulse" />
          </svg>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 pr-12 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0C0A09]/60 sm:flex-row sm:pr-14">
          <span>{SITE_CONTENT.contact.footerNote}</span>
          <span>Synthesised Web Audio</span>
        </div>
      </div>
    </footer>
  );
};
