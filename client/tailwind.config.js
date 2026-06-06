/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        dark: {
          900: '#0d1117',
          800: '#0d0d0d',
          700: '#111111',
          600: '#1a1a1a',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          light: 'var(--accent-light)',
          dark: 'var(--accent-dark)',
        },
        rating: { green: '#22c55e', yellow: '#eab308', red: '#ef4444' },
      }
    }
  },
  plugins: []
};
