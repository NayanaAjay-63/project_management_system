/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Roboto Mono', 'monospace'],
      },
      colors: {
        brutal: {
          orange: 'var(--brutal-orange)',
          green: 'var(--brutal-green)',
          yellow: 'var(--brutal-yellow)',
          dark: 'var(--brutal-dark)',
          card: 'var(--brutal-card)',
          border: 'var(--brutal-border)',
          text: 'var(--brutal-text)',
          muted: 'var(--brutal-muted)',
          input: 'var(--brutal-input)',
        },
      },
      borderWidth: {
        brutalist: '3px',
      },
      boxShadow: {
        brutalist: '6px 6px 0px 0px rgba(0,0,0,1)',
        'brutalist-hover': '2px 2px 0px 0px rgba(0,0,0,1)',
        'brutalist-orange': '6px 6px 0px 0px #FF5F1F',
        'brutalist-green': '6px 6px 0px 0px #00FF41',
      },
      animation: {
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'pulse-glow': 'pulseGlow 2s infinite',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateX(100%)', opacity: 0 },
          '100%': { transform: 'translateX(0)', opacity: 1 },
        },
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(-4px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 5px #00FF41' },
          '50%': { boxShadow: '0 0 20px #00FF41, 0 0 40px #00FF41' },
        },
      },
    },
  },
  plugins: [],
}
