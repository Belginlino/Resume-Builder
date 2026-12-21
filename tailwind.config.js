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
        neoflow: {
          blue: '#007BFF',
          'blue-hover': '#0066D6',
          teal: '#0891B2',
          'teal-hover': '#0E7490',
          orange: '#F97316',
          'orange-hover': '#EA580C',
          surface: '#1F2937',
          muted: '#6B7280',
          canvas: '#0F172A',
        },
        brand: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#007BFF',
          700: '#0066D6',
          800: '#1F2937',
          900: '#0F172A',
          950: '#0B1120',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#1F2937',
          subtle: '#F4F7FA',
          'subtle-dark': '#0F172A',
        },
        accent: {
          DEFAULT: '#007BFF',
          hover: '#0066D6',
          light: '#EFF6FF',
          dark: '#38BDF8',
          teal: '#0891B2',
          orange: '#F97316',
        },
        success: {
          DEFAULT: '#15803D',
          light: '#F0FDF4',
          border: '#BBF7D0',
        },
        warning: {
          DEFAULT: '#B45309',
          light: '#FFFBEB',
          border: '#FDE68A',
        },
        error: {
          DEFAULT: '#B91C1C',
          light: '#FEF2F2',
          border: '#FECACA',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['Geist Mono', 'JetBrains Mono', 'Fira Code', 'monospace'],
        serif: ['Newsreader', 'Georgia', 'serif'],
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px 0 rgba(0, 0, 0, 0.02)',
        'dropdown': '0 4px 12px 0 rgba(0, 0, 0, 0.08), 0 2px 4px 0 rgba(0, 0, 0, 0.04)',
        'modal': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}
