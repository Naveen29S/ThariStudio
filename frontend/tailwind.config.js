/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Coco Gothic"', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
        display: ['"Coolvetica"', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          bg: '#F7F6F2',
          surface: '#FFFFFF',
          subtle: '#F1EFE9',
          border: '#E4E1D8',
          ink: '#121316',
          muted: '#52565E',
          obsidian: '#16181D',
          oxblood: '#6A1B2E',
          oxbloodHover: '#541423',
          brass: '#9C7A3C',
          sage: '#165B49',
          sageHover: '#104739',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(18,19,22,0.04), 0 4px 14px -4px rgba(18,19,22,0.05)',
        modal: '0 20px 50px -12px rgba(18,19,22,0.22)',
      },
    },
  },
  plugins: [],
};
