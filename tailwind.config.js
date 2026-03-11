/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'sans-serif']
      },
      colors: {
        brand: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
          800: '#9f1239',
          900: '#881337'
        }
      },
      boxShadow: {
        premium: '0 10px 30px -12px rgba(7, 17, 44, 0.45)',
        soft: '0 8px 24px -14px rgba(15, 23, 42, 0.35)'
      },
      backgroundImage: {
        noise:
          'radial-gradient(circle at 15% 25%, rgba(244, 63, 94, 0.14) 0%, transparent 40%), radial-gradient(circle at 85% 10%, rgba(225, 29, 72, 0.1) 0%, transparent 36%), radial-gradient(circle at 50% 100%, rgba(15, 23, 42, 0.08) 0%, transparent 35%)'
      },
      keyframes: {
        floatIn: {
          '0%': { opacity: 0, transform: 'translateY(16px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' }
        }
      },
      animation: {
        floatIn: 'floatIn 0.7s ease forwards'
      }
    }
  },
  plugins: []
};
