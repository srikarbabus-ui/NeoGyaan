import type { Config } from 'tailwindcss';

/**
 * NeoGyaan v3 palette — pushed harder for visible depth on phones.
 *
 * Design intent:
 *  - The base is meaningfully lighter than v2 (#1A1D2E vs #161824).
 *    On most phones in real lighting, this reads as "dark blue-grey,"
 *    not "OLED black." Cards now stand out clearly above it.
 *  - Card surface is several shades lighter than base. You should SEE
 *    a card without hunting for it.
 *  - Accents are brighter and more saturated. The chapter colours need
 *    to be unmistakable on the chapter cards.
 *  - All RGBs validated for adequate contrast against ink (text) colour.
 */
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT:    '#1A1D2E',  // meaningfully lighter — visible blue-grey, not black
          soft:       '#252940',  // panel groups
          card:       '#2F344F',  // primary card — clear elevation from base
          elevated:   '#3A405E',  // elements within cards (callouts, inner panels)
          hover:      '#454B6F',  // hover/pressed state
        },
        accent: { DEFAULT: '#9580FF', soft: '#C4B5FF', dim: 'rgba(149, 128, 255, 0.22)' },
        gold:   { DEFAULT: '#FFCD7B', soft: '#FFE0AB', dim: 'rgba(255, 205, 123, 0.22)' },
        good:   { DEFAULT: '#52E8AB', soft: '#92F0C8', dim: 'rgba(82, 232, 171, 0.22)' },
        bad:    { DEFAULT: '#FF7691', soft: '#FFA9BB', dim: 'rgba(255, 118, 145, 0.22)' },
        ink:    { DEFAULT: '#F8F8FC', soft: '#CFCFDC', faint: '#8A8AA0' },
        // Chapter accents — brighter, more visible against the lighter base
        ch1: { DEFAULT: '#52E891', soft: '#92F0B5', dim: 'rgba(82, 232, 145, 0.24)' },
        ch2: { DEFAULT: '#C2A8FF', soft: '#D9C7FF', dim: 'rgba(194, 168, 255, 0.24)' },
        ch3: { DEFAULT: '#FFDE5C', soft: '#FFE9A0', dim: 'rgba(255, 222, 92, 0.24)' },
        ch4: { DEFAULT: '#4DEFFF', soft: '#90F4FF', dim: 'rgba(77, 239, 255, 0.24)' },
        ch5: { DEFAULT: '#FF94CD', soft: '#FFC0DF', dim: 'rgba(255, 148, 205, 0.24)' },
        ch6: { DEFAULT: '#A8B3FF', soft: '#C5CCFF', dim: 'rgba(168, 179, 255, 0.24)' },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"SF Pro Display"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Charter"', '"Iowan Old Style"', '"Source Serif Pro"', 'Georgia', 'serif'],
      },
      animation: {
        'fade-in':  'fadeIn 0.3s ease-out',
        'pop':      'pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'shimmer':  'shimmer 2.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:   { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        pop:      { '0%': { transform: 'scale(0.85)' }, '60%': { transform: 'scale(1.08)' }, '100%': { transform: 'scale(1)' } },
        slideUp:  { '0%': { opacity: '0', transform: 'translateY(20px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        shimmer:  { '0%, 100%': { opacity: '0.6' }, '50%': { opacity: '1' } },
      },
      boxShadow: {
        'card':        '0 6px 28px -8px rgba(0, 0, 0, 0.55)',
        'elevated':    '0 12px 40px -12px rgba(0, 0, 0, 0.7)',
        'glow-accent': '0 0 40px -8px rgba(149, 128, 255, 0.4)',
        'pop':         '0 8px 32px -8px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
};

export default config;
