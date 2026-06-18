/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,ts,jsx,tsx,html}'],
  theme: {
    extend: {
      colors: {
        sonorus: {
          navy: 'var(--sonorus-bg)',
          indigo: 'var(--sonorus-accent)',
          'indigo-hover': 'var(--sonorus-accent-hover)',
          cream: 'rgb(var(--sonorus-text-rgb) / <alpha-value>)',
          explanation: 'rgb(var(--sonorus-explanation-rgb) / <alpha-value>)',
          muted: 'rgb(var(--sonorus-muted-rgb) / <alpha-value>)',
          border: 'var(--sonorus-border)',
          surface: 'var(--sonorus-surface)',
          'error-bg': 'var(--sonorus-error-bg)',
          'error-border': 'var(--sonorus-error-border)',
          'error-title': 'var(--sonorus-error-title)',
          'error-text': 'var(--sonorus-error-text)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      transitionDuration: {
        sonorus: '200ms',
      },
      keyframes: {
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'slide-in-right': 'slide-in-right 200ms ease-out',
        'fade-in': 'fade-in 150ms ease-out',
        shimmer: 'shimmer 1.5s infinite',
      },
    },
  },
  plugins: [],
};
