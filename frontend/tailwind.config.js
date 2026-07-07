/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    screens: {
      sm: '768px',
      md: '1024px',
      lg: '1280px',
    },
    extend: {
      colors: {
        surface: '#111214',
        card: '#1a1b1e',
        border: '#2a2b2e',
        'border-strong': '#3a3b3e',
        'text-primary': '#f2f2f0',
        'text-secondary': '#9a9a97',
        'text-soft': '#d8d8d5',
        'text-muted': '#6f6f6c',
        accent: '#1D9E75',
        'accent-fg': '#04342C',
        'accent-bg': '#0f6e56',
        'accent-badge-fg': '#9FE1CB',
        success: '#5DCAA5',
        'warning-bg': '#854F0B',
        'warning-fg': '#FAC775',
        danger: '#B54646',
        'danger-fg': '#3B1414',
        'danger-bg': '#7A2222',
        'danger-badge-fg': '#F3A5A5',
      },
    },
  },
  plugins: [],
};
