/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--bg) / <alpha-value>)',
        fg: 'rgb(var(--fg) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        ink: '#0B0D14',
        cobalt: '#235BFF',
        cobaltDark: '#1A4AE0',
        periwinkle: '#C7DAFF',
        ice: '#EDF2FF',
        hairline: '#D9DDE8',
        charcoal: '#202430',
        electric: '#235BFF',
        violet: '#8b5cf6',
        cyan: '#22d3ee',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
        display: ['"Outfit Variable"', 'system-ui', 'sans-serif'],
        serif: ['"Outfit Variable"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
