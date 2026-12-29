/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Sampled from the portrait on the About page: sky, dress, hair.
      colors: {
        sky: '#b9cfcb',
        red: '#b80f2a',
        ink: '#1a1414',
        paper: '#f3f6f5',
      },
      fontFamily: { sans: ['"Mona Sans"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
