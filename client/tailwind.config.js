/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#F8F6F1',
        ivory: '#FFFFFF',
        sand: '#E5E0D8',
        forest: {
          DEFAULT: '#134E4A',
          hover: '#0F3D39',
          tint: '#EBF5F3',
        },
        terracotta: {
          DEFAULT: '#D95D39',
          dark: '#B43E1B',
          tint: '#FEF2EE',
        },
        marigold: {
          DEFAULT: '#E09F3E',
          dark: '#925E12',
          tint: '#FEF8EC',
        },
        ink: '#1C1917',
        slatewarm: '#57534E',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        passbook: '0 8px 28px -8px rgba(28, 25, 23, 0.08), 0 2px 6px -1px rgba(28, 25, 23, 0.04)',
      },
    },
  },
  plugins: [],
};
