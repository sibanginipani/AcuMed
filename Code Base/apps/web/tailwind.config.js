/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          teal: '#28665C',
          darkTeal: '#203B38',
          lightTeal: '#0D9488',
          cyan: '#06B6D4',
          bgLight: '#F6F7F3',
          cardLight: '#FFFFFF',
          bgDark: '#0B0F19',
          cardDark: '#111827',
          surfaceDark: '#1E293B',
          borderDark: '#334155',
        },
        triage: {
          red: '#DC2626',
          redLight: '#FEE2E2',
          redBorder: '#B91C1C',
          orange: '#EA580C',
          orangeLight: '#FFEDD5',
          yellow: '#CA8A04',
          yellowLight: '#FEF9C3',
          green: '#16A34A',
          greenLight: '#DCFCE7',
          amber: '#D97706',
        }
      },
      fontFamily: {
        headline: ['Outfit', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'tactile': '0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03)',
        'tactile-hover': '0 8px 24px -4px rgba(13, 148, 136, 0.15)',
        'glow-red': '0 0 24px -4px rgba(220, 38, 38, 0.35)',
        'glow-teal': '0 0 24px -4px rgba(13, 148, 136, 0.35)',
      }
    },
  },
  plugins: [],
}
