/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        canvas: '#020617',
        panel: '#0B1120',
        surface: '#111827',
        'surface-hover': '#1E293B',
        overlay: '#0F172A',
        'accent-primary': '#3B82F6',
        'accent-ai': '#818CF8',
        'signal-safe': '#10B981',
        'signal-warn': '#F59E0B',
        'signal-breach': '#F43F5E',
        'signal-compliance': '#A855F7',
      },
      borderRadius: {
        sm: '2px',
        md: '4px',
        lg: '6px',
      },
    },
  },
  plugins: [],
};

