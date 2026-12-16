/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"IBM Plex Sans"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "sans-serif",
        ],
      },
      colors: {
        canvas: "#F6F8FA",
        ink: {
          DEFAULT: "#0F1B2D",
          muted: "#4A5B70",
        },
        utility: {
          DEFAULT: "#0369A1",
          dark: "#075985",
          soft: "#E0F2FE",
        },
      },
    },
  },
  plugins: [],
};
