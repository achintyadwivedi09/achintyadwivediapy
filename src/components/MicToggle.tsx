import React from 'react';

export interface MicToggleProps {
  /** True when user muted OR browser autoplay policy blocked sound. */
  slashed: boolean;
  blocked: boolean;
  onClick: () => void;
}

/**
 * Small floating mic icon in the bottom-right corner on both intro and main page.
 * Keyboard accessible with clear aria-label.
 */
export const MicToggle: React.FC<MicToggleProps> = ({ slashed, blocked, onClick }) => {
  const label = blocked
    ? 'Sound blocked by browser — click to replay intro with sound'
    : slashed
      ? 'Unmute sound'
      : 'Mute sound';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={slashed}
      title={label}
      className="fixed bottom-5 right-5 z-[70] inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F3EBDD]/30 bg-[#0C0A09]/90 text-[#F3EBDD] transition-colors duration-200 hover:border-[#FF8A1F] hover:text-[#FF8A1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0A09]"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4.5 w-4.5 h-[18px] w-[18px]"
        aria-hidden="true"
      >
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
        <line x1="12" y1="17.5" x2="12" y2="21" />
        <line x1="9" y1="21" x2="15" y2="21" />
        {slashed && (
          <line x1="4" y1="4" x2="20" y2="20" stroke="#E5482F" strokeWidth="2.2" />
        )}
      </svg>
    </button>
  );
};
