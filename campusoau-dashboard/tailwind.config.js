/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./context/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"] },
      colors: {
        primary: "#6d28d9",
        "primary-hover": "#5b21b6",
        secondary: "#4c1d95",
        accent: "#facc15",
        neutral: "#f5f0ff",
        surface: "#ffffff",
        "on-surface": "#110d24",
        "on-surface-variant": "#4c4668",
        "surface-dim": "#ede9fe",
        border: "#ddd6fe",
        success: "#059669",
        error: "#dc2626",
        navy: { 950: "#1e1046", 900: "#2e1065", 800: "#4c1d95", 700: "#5b21b6" },
        gold: { 400: "#facc15", 300: "#fde047" },
      },
      boxShadow: { card: "0 8px 32px rgba(109,40,217,.08)" },
    },
  },
  plugins: [],
};
