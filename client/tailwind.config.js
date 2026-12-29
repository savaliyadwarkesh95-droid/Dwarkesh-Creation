/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        maroon: {
          50: '#FDF2F2',
          100: '#FBE4E4',
          200: '#F6CACA',
          500: '#B51D1D',
          700: '#8F0B0B',
          800: '#760808',
          900: '#580606',
        },
        ivory: {
          50: '#FFFDF8',
          100: '#FAF6EE',
          200: '#F2E9D8',
        },
        gold: {
          400: '#D4A853',
          500: '#B8892E',
        },
      },
    },
  },
  plugins: [],
};
