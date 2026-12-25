/**
 * Warm editorial colour palette and typography tokens.
 * No blue-black, purple gradients, or glassmorphism.
 */

export const THEME = {
  colors: {
    warmBlack: '#0C0A09',
    surfaceDark: '#151210',
    surfaceElevated: '#1D1916',
    ivory: '#F3EBDD',
    ivoryDim: '#DDD3C2',
    saffron: '#FF8A1F',
    ember: '#E5482F',
    leaf: '#9BBF6A',
    grey: '#7D776C',
    hairlineDark: 'rgba(243, 235, 221, 0.14)',
    hairlineLight: 'rgba(12, 10, 9, 0.16)',
  },
  fonts: {
    display: '"Anton", "Impact", sans-serif',
    sans: '"Space Grotesk", system-ui, -apple-system, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
} as const;
