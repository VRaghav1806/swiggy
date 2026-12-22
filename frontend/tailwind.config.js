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
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-10px) rotate(2deg)' },
        },
        'float-reverse': {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(8px) rotate(-2deg)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.55', transform: 'scale(0.88)' },
        },
        'flow-line': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(200%)' },
        },
        'ken-burns': {
          '0%': { transform: 'scale(1) translate3d(0%, 0%, 0)' },
          '100%': { transform: 'scale(1.08) translate3d(-1.5%, -1%, 0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fade-in 0.35s ease-out both',
        'scale-in': 'scale-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) both',
        float: 'float 3.4s ease-in-out infinite',
        'float-slow': 'float-slow 5.5s ease-in-out infinite',
        'float-reverse': 'float-reverse 6.2s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        'flow-line': 'flow-line 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite',
        'ken-burns': 'ken-burns 20s ease-in-out infinite alternate',
      },
    },
  },
  plugins: [],
};
