/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'Estedad', 'system-ui', 'sans-serif'],
        display: ['Vazirmatn', 'Lalezar', 'serif'],
      },
      colors: {
        obsidian: {
          950: '#070204',
          900: '#0e0407',
          800: '#18060c',
        },
        crimson: {
          950: '#24050e',
          900: '#3d0a18',
          800: '#5c0f24',
          700: '#7f1632',
          600: '#a31d40',
          500: '#c82852',
        },
        gold: {
          100: '#fbf3db',
          200: '#f5e3af',
          300: '#ebd082',
          400: '#dfba57',
          500: '#d4af37',
          600: '#b38e24',
          700: '#8a6b18',
        },
        cream: {
          50: '#fffdf9',
          100: '#fbf5e8',
          200: '#f3e7ce',
          300: '#e6d3ad',
        },
      },
      boxShadow: {
        'gold-glow': '0 0 35px rgba(212, 175, 55, 0.28), 0 0 80px rgba(163, 29, 64, 0.22)',
        'crimson-glow': '0 20px 60px rgba(127, 22, 50, 0.45)',
      },
    },
  },
  plugins: [],
};
