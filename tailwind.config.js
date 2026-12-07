/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050D18',
          900: '#091524',
          850: '#0D1B2A',
          800: '#122438',
          700: '#1D3550',
        },
        aqua: {
          teal: '#14B8A6',
          'teal-light': '#2DD4BF',
          cyan: '#38BDF8',
          ink: '#F1F5F9',
          muted: '#94A3B8',
          amber: '#F59E0B',
        },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(2, 8, 18, 0.7)',
      },
    },
  },
  plugins: [],
};
