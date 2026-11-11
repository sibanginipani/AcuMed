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
          teal: '#28665C',          // Figma Primary Action
          darkTeal: '#203B38',      // Figma Primary Dark / Text
          lightTeal: '#0D9488',
          mintLight: '#E7F0E9',     // Figma Soft Pill / Replay Banner
          mintSelected: '#E8F1EC',  // Figma Selected Card Fill
          mintBorder: '#DCE5DE',    // Figma Card Border
          bgPaper: '#F6F7F3',       // Figma Canvas Background
          textMuted: '#657671',     // Figma Secondary Text
          cardWhite: '#FFFFFF',
        },
        triage: {
          red: '#DC2626',
          redDeep: '#A01D1D',
          redLight: '#FFF1EF',
          orange: '#EA580C',
          orangeLight: '#FFEDD5',
          yellow: '#CA8A04',
          yellowLight: '#FFF3E8',
          yellowBorder: '#FDBA74',
          yellowText: '#80500C',
          green: '#16A34A',
          greenLight: '#DCFCE7',
          greenBorder: '#28665C',
        }
      },
      fontFamily: {
        headline: ['Outfit', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        'xs': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'tactile': '0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03)',
        'tactile-hover': '0 8px 24px -4px rgba(13, 148, 136, 0.15)',
        'glow-red': '0 0 24px -4px rgba(220, 38, 38, 0.35)',
        'glow-teal': '0 0 24px -4px rgba(13, 148, 136, 0.35)',
      }
    },
  },
  plugins: [],
}
