/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        swiggy: {
          deep: '#9A3412',     // Level 1: Very Dark (Headings / Deep Borders)
          orange: '#EA580C',   // Level 2: Darker (Primary CTAs)
          bright: '#FC8019',   // Level 2/3: Brand Orange
          medium: '#FB923C',   // Level 3: Medium Accent
          soft: '#FFEDD5',     // Level 4: Lighter Saturation
          tint: '#FFF7ED',     // Level 4: Soft Card Tint
          canvas: '#FFFBF7',   // Level 4: App Background
        },
      },
    },
  },
  plugins: [],
};
