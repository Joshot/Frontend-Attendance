/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#A62823',
        'brand-hover': '#8E201C',
        'brand-soft': 'rgba(166, 40, 35, 0.09)',
        background: '#FFFEFC',
        surface: '#FFFFFF',
        'surface-muted': '#F6F3EF',
        ink: '#1D1D1F',
        muted: '#6E6E73',
        tertiary: '#A1A1A6',
        hairline: 'rgba(29, 29, 31, 0.08)',
        status: {
          approved: '#2E7D4F',
          pending: '#B7791F',
          rejected: '#B42318',
          incomplete: '#2F5D9E',
          absent: '#6E6E73',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Text"',
          '"SF Pro Display"',
          'Inter',
          'system-ui',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)',
        float: '0 20px 60px rgba(0,0,0,0.12)',
      },
      borderRadius: {
        card: '22px',
        control: '12px',
      },
    },
  },
  plugins: [],
};
