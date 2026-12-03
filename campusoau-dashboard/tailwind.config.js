/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./context/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"] },
      colors: {
        // Navy taken from the CampusOAU admin sidebar; gold from the mobile app's primary button.
        navy: { 950: "#080D2E", 900: "#0E1547", 800: "#141E5E", 700: "#1D2A7A" },
        gold: { 400: "#FBBF24", 300: "#FCD34D" },
      },
      boxShadow: { card: "0 1px 2px rgba(15,23,70,.05), 0 4px 16px rgba(15,23,70,.05)" },
    },
  },
  plugins: [],
};
