/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#2563eb", // blue-600 - primary blue
          dark: "#1e40af", // blue-800 - dark blue
          light: "#3b82f6", // blue-500 - light blue
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
        },
        accent: "#60a5fa", // blue-400 - soft accent
      },
      fontFamily: {
        arabic: ["Tajawal", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

