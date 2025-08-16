/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      boxShadow: {
        xs: "0 1px 2px 0 rgba(16, 24, 40, 0.06)",
        soft: "0 10px 30px rgba(2,6,23,0.08)"
      },
      colors: { gray: { 150: "#eaecef" } },
      borderRadius: { '2xl': '1rem' }
    },
  },
  plugins: []
}
