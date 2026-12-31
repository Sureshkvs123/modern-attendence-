/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F4F7FB',
        obsidian: {
          950: '#071426',
          900: '#0B192C',
          800: '#122640',
          700: '#1E3A5F',
        },
        navy: {
          950: '#071426',
          900: '#0B192C',
          800: '#122640',
          700: '#1E3A5F',
        },
        ocean: {
          50: '#F2F9FD',
          100: '#E6F4FC',
          200: '#C5E3F6',
          300: '#8CC9EE',
          400: '#38BDF8',
          500: '#0284C7',
          600: '#0273A8',
          700: '#025B87',
          800: '#084162',
        },
        warm: {
          50: '#FFF9F2',
          100: '#FFF2E3',
          200: '#FCD9B6',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F58220',
          600: '#D96B0F',
          700: '#C2590A',
        },
        // Mapped to Ocean Blue palette for seamless backward compatibility
        lavender: {
          50: '#F2F9FD',
          100: '#E6F4FC',
          200: '#C5E3F6',
          300: '#8CC9EE',
          400: '#38BDF8',
          500: '#0284C7',
          600: '#0273A8',
          700: '#025B87',
        },
        brand: {
          50: '#F2F9FD',
          100: '#E6F4FC',
          200: '#C5E3F6',
          500: '#0284C7',
          600: '#0273A8',
          700: '#025B87',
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
        card: '0 1px 3px rgba(11, 25, 44, 0.04), 0 10px 28px -18px rgba(2, 115, 168, 0.14)',
        elevated: '0 22px 52px -18px rgba(11, 25, 44, 0.22)',
        float: '0 24px 60px -15px rgba(11, 25, 44, 0.26), 0 0 0 1px rgba(2, 115, 168, 0.08)',
        rail: '0 20px 44px -16px rgba(7, 20, 38, 0.50)',
      },
      borderRadius: {
        '3xl': '24px',
        '4xl': '28px',
      },
    },
  },
  plugins: [],
};
