/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        canvas: '#FAF8F5',
        stonebg: '#F2EFE9',
        hairline: '#E5E0D8',
        ink: '#161816',
        muted: '#5C615D',
        brand: {
          50: 'var(--brand-50)',
          100: 'var(--brand-100)',
          200: 'var(--brand-200)',
          300: 'var(--brand-300)',
          400: 'var(--brand-400)',
          500: 'var(--brand-500)',
          600: 'var(--brand-600)',
          700: 'var(--brand-700)',
          800: 'var(--brand-800)',
          900: 'var(--brand-900)',
          950: 'var(--brand-950)',
        },
        brass: {
          100: '#F6EBD8',
          300: '#DFBF82',
          500: '#B68A3E',
          700: '#856022',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(22, 24, 22, 0.04), 0 6px 20px -8px rgba(22, 24, 22, 0.08)',
        card: '0 2px 6px rgba(22, 24, 22, 0.04), 0 14px 32px -12px rgba(22, 24, 22, 0.12)',
        lift: '0 18px 48px -14px rgba(22, 24, 22, 0.24)',
      },
    },
  },
  plugins: [],
};
