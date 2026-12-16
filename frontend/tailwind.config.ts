import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B1F33',
        navy: '#173B57',
        glacier: '#69C9DF',
        frost: '#DDF3F7',
        snow: '#F8FCFF',
        gold: '#CDAE73',
      },
      fontFamily: {
        display: ['var(--font-manrope)', 'sans-serif'],
        sans: ['var(--font-inter)', 'sans-serif'],
        editorial: ['var(--font-dm-serif)', 'serif'],
      },
      borderRadius: {
        card: '18px',
        panel: '24px',
      },
    },
  },
  plugins: [],
};

export default config;
