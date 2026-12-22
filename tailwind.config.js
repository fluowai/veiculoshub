/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './index.tsx',
    './App.tsx',
    './components/**/*.{ts,tsx}',
    './context/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-orange': '#F97316',
        'brand-orange-dark': '#EA580C',
        'brand-orange-light': '#FFEDD5',
      },
    },
  },
  plugins: [],
};
