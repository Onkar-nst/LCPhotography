/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Keep in step with src/lib/colors.ts. Bright colours always carry ink text.
      colors: {
        ink: '#0d0a12',
        paper: '#f7f3ee',
        red: '#ff4155',
        gold: '#ffb321',
        teal: '#1fc8b4',
        pink: '#ff74b4',
        leaf: '#a4dc3c',
        // From the hero portrait, where the background is a pale sky.
        sky: '#b9cfcb',
        crimson: '#b80f2a',
      },
      fontFamily: { sans: ['"Mona Sans"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
