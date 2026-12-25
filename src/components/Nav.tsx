import React, { useState } from 'react';
import { SITE_CONTENT } from '../config/content';
import { soundEngine } from '../audio/soundEngine';

export interface NavProps {
  onReplayIntro: () => void;
}

export const Nav: React.FC<NavProps> = ({ onReplayIntro }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#F3EBDD]/10 bg-[#0C0A09]/95">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12"
      >
        {/* Monogram logo: AD */}
        <a
          href="#top"
          onMouseEnter={() => soundEngine.playHoverTick()}
          className="inline-flex items-center gap-2.5 font-display text-lg uppercase tracking-[0.06em] text-[#F3EBDD] transition-colors hover:text-[#FF8A1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F]"
          aria-label="Achintya Dwivedi home"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#FF8A1F] font-display text-base leading-none tracking-[0.04em] text-[#0C0A09]">
            AD
          </span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 md:flex">
          {SITE_CONTENT.nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onMouseEnter={() => soundEngine.playHoverTick()}
                className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#F3EBDD]/85 transition-colors hover:text-[#FF8A1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F]"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Actions: Replay + mobile hamburger */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onReplayIntro}
            onMouseEnter={() => soundEngine.playHoverTick()}
            className="hidden rounded-full border border-[#F3EBDD]/20 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7D776C] transition-colors hover:border-[#FF8A1F] hover:text-[#F3EBDD] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F] sm:inline-flex"
          >
            Replay
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-md border border-[#F3EBDD]/25 md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F]"
          >
            <span className="h-[1.5px] w-4 bg-[#F3EBDD]" />
            <span className="h-[1.5px] w-4 bg-[#F3EBDD]" />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div id="mobile-nav" className="border-t border-[#F3EBDD]/10 bg-[#151210] px-5 py-4 md:hidden">
          <ul className="flex flex-col gap-4">
            {SITE_CONTENT.nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block font-mono text-sm uppercase tracking-[0.15em] text-[#F3EBDD] hover:text-[#FF8A1F]"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onReplayIntro();
                }}
                className="font-mono text-xs uppercase tracking-[0.15em] text-[#FF8A1F]"
              >
                Replay intro
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
};
