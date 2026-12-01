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
        // AgentSentry Design System (YDS) Brand Tokens
        yds: {
          olive: {
            DEFAULT: '#6b7f42',
            light: '#8a9a5b',
            dark: '#4c5c2d',
            hover: '#556633',
            glow: 'rgba(107, 127, 66, 0.25)',
          },
          titanium: {
            50: '#fafafa',
            100: '#f4f4f5',
            200: '#e4e4e7',
            300: '#d4d4d8',
            400: '#a1a1aa',
            500: '#71717a',
            600: '#52525b',
            700: '#3f3f46',
            800: '#27272a',
            850: '#1e2024',
            900: '#18181b',
            950: '#0f1113',
          },
          gold: {
            400: '#fbbf24',
            500: '#dda15e',
            600: '#d97706',
          },
          success: '#6b7f42',
          warning: '#dda15e',
          danger: '#ef4444',
          ai: '#8a9a5b'
        }
      },
      fontFamily: {
        sans: ['Pretendard', 'Inter', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      }
    },
  },
  plugins: [],
}
