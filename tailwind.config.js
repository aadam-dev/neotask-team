const c = (v) => `rgb(var(--${v}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: c('canvas'),
        surface: c('surface'),
        raised: c('raised'),
        fill: c('fill'),
        label: c('label'),
        secondary: c('secondary'),
        tertiary: c('tertiary'),
        separator: c('separator'),
        tint: c('tint'),
        'tint-ink': c('tint-ink'),
        danger: c('danger'),
        warn: c('warn'),
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Inter var"', 'Inter', '"Segoe UI"', 'system-ui', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Inter var"', 'Inter', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '14px' },
      boxShadow: {
        card: '0 0 0 0.5px rgb(var(--separator) / 1), 0 1px 2px rgb(0 0 0 / 0.04)',
        float: '0 0 0 0.5px rgb(var(--separator) / 1), 0 12px 32px -8px rgb(0 0 0 / 0.18), 0 2px 6px rgb(0 0 0 / 0.06)',
      },
      keyframes: {
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        rise: { from: { opacity: 0, transform: 'translateY(6px) scale(0.985)' }, to: { opacity: 1, transform: 'none' } },
        pop: { '0%': { transform: 'scale(0.6)' }, '70%': { transform: 'scale(1.12)' }, '100%': { transform: 'scale(1)' } },
        sheet: { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
      },
      animation: {
        'fade-in': 'fade-in 160ms ease-out',
        rise: 'rise 220ms cubic-bezier(0.2, 0.9, 0.25, 1)',
        pop: 'pop 260ms cubic-bezier(0.3, 1.4, 0.5, 1)',
        sheet: 'sheet 280ms cubic-bezier(0.2, 0.9, 0.25, 1)',
      },
    },
  },
  plugins: [],
};
