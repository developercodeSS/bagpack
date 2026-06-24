/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#1c3829',
          'green-dark': '#2a5440',
          'green-light': '#7ab896',
          gold: '#d4a853',
          cream: '#f5f0e8',
          'cream-dark': '#eae4d8',
          border: '#e4ddd0',
          tint: '#eaf2ec',
        },
      },
      fontFamily: {
        sans: ['Jost', 'sans-serif'],
        display: ['"Bebas Neue"', 'cursive'],
      },
      maxWidth: {
        container: '1240px',
      },
      keyframes: {
        badgeFloat: {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-8px) scale(1.02)' },
        },
      },
      animation: {
        'badge-1': 'badgeFloat 3.6s ease-in-out 0s infinite',
        'badge-2': 'badgeFloat 3.6s ease-in-out 0.9s infinite',
        'badge-3': 'badgeFloat 3.6s ease-in-out 1.8s infinite',
      },
    },
  },
  plugins: [],
}
