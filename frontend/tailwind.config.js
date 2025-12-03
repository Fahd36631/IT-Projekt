/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0b6b53", // ministry green tone
          dark: "#0a5a46",
          light: "#0f7e62",
        },
        accent: "#f4b223", // golden accent
      },
      fontFamily: {
        arabic: ["Tajawal", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

