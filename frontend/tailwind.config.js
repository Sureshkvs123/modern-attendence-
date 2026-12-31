/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F2F3F7',
        obsidian: {
          950: '#0D0D0F',
          900: '#141417',
          800: '#1E1E22',
          700: '#2E2E35',
        },
        navy: {
          950: '#0D0D0F',
          900: '#141417',
          800: '#1E1E22',
          700: '#33333A',
        },
        lavender: {
          50: '#F6F3FF',
          100: '#ECE6FF',
          200: '#DCD3FD',
          300: '#C5B6FA',
          400: '#A590F5',
          500: '#7C65E8',
          600: '#654CD6',
          700: '#4F39B3',
        },
        brand: {
          50: '#F6F3FF',
          100: '#ECE6FF',
          200: '#DCD3FD',
          500: '#7C65E8',
          600: '#654CD6',
          700: '#4F39B3',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          'Inter',
          '"Noto Sans Tamil"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 20, 23, 0.03), 0 8px 24px -16px rgba(20, 20, 23, 0.08)',
        elevated: '0 22px 55px -18px rgba(20, 20, 23, 0.22)',
        float: '0 24px 60px -15px rgba(20, 20, 23, 0.26), 0 0 0 1px rgba(20, 20, 23, 0.05)',
        rail: '0 18px 40px -16px rgba(13, 13, 15, 0.45)',
      },
      borderRadius: {
        '3xl': '24px',
        '4xl': '28px',
      },
    },
  },
  plugins: [],
};
