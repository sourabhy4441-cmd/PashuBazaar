/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#1b4332',
          light: '#2d6a4f',
          dark: '#0f291e',
          50: '#eef8f2',
          100: '#d5eee0',
          200: '#aedbc3',
          300: '#7ec2a0',
          400: '#52a47d',
          500: '#2d6a4f',
          600: '#22563f',
          700: '#1b4332',
          800: '#153629',
          900: '#0f291e',
        },
        fresh: {
          DEFAULT: '#40916c',
          light: '#52b788',
          dark: '#2d6a4f',
          50: '#f2fbf5',
          500: '#52b788',
          600: '#40916c',
        },
        cream: {
          DEFAULT: '#fdfbf7',
          50: '#fefdfa',
          100: '#fbf9f2',
          200: '#f6f1e5',
          300: '#eee5d1',
          400: '#dfd2b5',
          500: '#cbb993',
        },
        gold: {
          DEFAULT: '#d97706',
          light: '#f59e0b',
          dark: '#b45309',
          50: '#fffbeb',
          100: '#fef3c7',
          400: '#fbbf24',
          500: '#d97706',
          600: '#b45309',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
