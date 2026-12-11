/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // StudyMate design system - keep in sync with src/constants/theme.ts
      colors: {
        primary: {
          DEFAULT: "#16834A",
          dark: "#075C36",
          light: "#E4F5E9"
        },
        secondary: {
          DEFAULT: "#FFD447",
          light: "#FFF8D9"
        },
        surface: "#F7FAF5",
        line: "#DCE8DD",
        ink: {
          DEFAULT: "#183B2B",
          soft: "#557061",
          faint: "#8CA394"
        },
        danger: {
          DEFAULT: "#C0392B",
          light: "#FDECEA"
        }
      }
    }
  },
  plugins: []
}