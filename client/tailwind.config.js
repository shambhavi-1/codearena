/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: '#FFD700',
          light: '#FFF3B0',
          dark: '#C8A400',
        },
        green: {
          DEFAULT: '#228B22',
          light: '#90EE90',
        },
        sky: {
          DEFAULT: '#87CEEB',
          dark: '#4A90D9',
        },
        cream: '#FFF8DC',
        crimson: {
          DEFAULT: '#DC143C',
          dark: '#8B0000',
        },
        purple: {
          DEFAULT: '#6A0DAD',
          light: '#C39BD3',
        },
        surface: {
          1: '#FFFDF0',
          2: '#FFF3C4',
          3: '#FFE680',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        body: ['Inter', 'sans-serif'],
        code: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        pixel: '4px 4px 0px var(--tw-shadow-color)',
      }
    },
  },
  plugins: [],
}
