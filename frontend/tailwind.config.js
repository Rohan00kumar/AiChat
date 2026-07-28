/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        fluent: {
          blue: '#0078d4',
          darkBlue: '#005a9e',
          lightBg: '#f3f2f1',
          cardBgLight: 'rgba(255, 255, 255, 0.85)',
          cardBgDark: 'rgba(32, 32, 32, 0.85)',
          borderLight: 'rgba(225, 223, 221, 0.6)',
          borderDark: 'rgba(68, 68, 68, 0.6)',
          accent: '#107c41'
        }
      },
      backdropBlur: {
        glass: '16px'
      }
    },
  },
  plugins: [],
}
