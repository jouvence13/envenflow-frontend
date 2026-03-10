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
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a'
        }
      },
      boxShadow: {
        premium: '0 10px 30px -12px rgba(7, 17, 44, 0.45)',
        soft: '0 8px 24px -14px rgba(15, 23, 42, 0.35)'
      },
      backgroundImage: {
        noise:
          'radial-gradient(circle at 15% 25%, rgba(96, 165, 250, 0.16) 0%, transparent 40%), radial-gradient(circle at 85% 10%, rgba(56, 189, 248, 0.15) 0%, transparent 36%), radial-gradient(circle at 50% 100%, rgba(168, 85, 247, 0.12) 0%, transparent 35%)'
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
