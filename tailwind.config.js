/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Anton"', '"Impact"', 'sans-serif'],
        sans: ['"Space Grotesk"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        'warm-black': '#0C0A09',
        'surface-dark': '#151210',
        'surface-elevated': '#1D1916',
        ivory: '#F3EBDD',
        saffron: '#FF8A1F',
        ember: '#E5482F',
        leaf: '#9BBF6A',
        muted: '#7D776C',
      },
    },
  },
  plugins: [],
};
