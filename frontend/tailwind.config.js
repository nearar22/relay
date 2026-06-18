/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#f0ebe0',
          deep: '#e6dfcf',
          aged: '#ddd3bd',
          shade: '#cabfa4',
        },
        ink: {
          DEFAULT: '#1a1714',
          soft: '#4a443c',
          faint: '#7c7468',
          line: '#d8cfbb',
        },
        vermilion: {
          DEFAULT: '#d6452a',
          deep: '#b3361e',
          soft: '#e87456',
        },
        canon: { DEFAULT: '#3f6f4a' },
        strained: { DEFAULT: '#b07d24' },
        broken: { DEFAULT: '#b3361e' },
      },
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        clip: '0 10px 24px -14px rgba(26, 23, 20, 0.55), 0 2px 6px -2px rgba(26, 23, 20, 0.25)',
        clipraised: '0 22px 48px -20px rgba(26, 23, 20, 0.6)',
        stamp: '0 1px 0 rgba(214, 69, 42, 0.2)',
      },
      keyframes: {
        'drift-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        'stamp-thud': {
          '0%': { opacity: '0', transform: 'scale(2.2) rotate(-14deg)' },
          '60%': { opacity: '1', transform: 'scale(0.92) rotate(-8deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(-8deg)' },
        },
        'examine-pulse': {
          '0%, 100%': { opacity: '0.5', transform: 'scale(1) rotate(-6deg)' },
          '50%': { opacity: '1', transform: 'scale(1.06) rotate(-3deg)' },
        },
      },
      animation: {
        'drift-in': 'drift-in 0.5s ease-out both',
        shimmer: 'shimmer 1.6s linear infinite',
        'stamp-thud': 'stamp-thud 0.55s cubic-bezier(0.2, 0.9, 0.3, 1.2) both',
        'examine-pulse': 'examine-pulse 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
