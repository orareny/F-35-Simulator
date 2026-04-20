/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        he: ['Heebo', 'Rubik', 'system-ui', 'sans-serif'],
      },
      colors: {
        hud: {
          bg: '#0a0e13',
          panel: '#0f1620',
          line: '#1e2a3a',
          accent: '#63d2ff',
          warn: '#ffb547',
          danger: '#ff4d4d',
        },
      },
    },
  },
  plugins: [],
};
