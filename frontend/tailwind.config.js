/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#09090b', // Zinc 950 (Modern sleek black)
        surface: {
          DEFAULT: '#18181b', // Zinc 900
          card: '#202024',
          hover: '#27272a' // Zinc 800
        },
        border: {
          DEFAULT: '#27272a',
          glass: 'rgba(255, 255, 255, 0.05)',
        },
        primary: {
          DEFAULT: '#6366f1', // Indigo 500
          hover: '#4f46e5', // Indigo 600
          glow: 'rgba(99, 102, 241, 0.15)',
        },
        accent: {
          purple: '#8b5cf6', // Violet 500
          emerald: '#10b981', // Emerald 500
          amber: '#f59e0b', // Amber 500
          rose: '#f43f5e', // Rose 500
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glass-glow': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'indigo-glow': '0 0 20px 0 rgba(99, 102, 241, 0.15)',
        'purple-glow': '0 0 20px 0 rgba(139, 92, 246, 0.15)',
      },
      animation: {
        'shimmer': 'shimmer 1.5s infinite linear',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      }
    },
  },
  plugins: [],
}
