/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        calm: {
          50: '#f0f7f4',
          100: '#dceee4',
          200: '#badecb',
          300: '#8fc6ad',
          400: '#63aa8d',
          500: '#428d73',
          600: '#32715c',
          700: '#295b4b',
          800: '#23493d',
          900: '#1e3c33',
        },
        sky: {
          50: '#f2f8fc',
          100: '#e4eff7',
          200: '#c3dff0',
          300: '#8fc4e3',
          400: '#55a6d1',
          500: '#308bbd',
          600: '#206fa0',
          700: '#1b5982',
          800: '#1b4c6b',
          900: '#1b405a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
