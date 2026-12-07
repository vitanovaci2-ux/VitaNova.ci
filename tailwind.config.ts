import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#F5F7FA",   // Gris Élégant (fond)
          100: "#e6f4ea",
          500: "#4CAF50",  // Vert Nature
          600: "#0B6623",  // Vert Santé (Boutons principaux)
          700: "#094f1b",  // Vert Santé foncé
          900: "#052e10",
          gold: "#D4AF37", // Or Excellence
        },
      },
      fontFamily: {
        sans: ["Montserrat", "sans-serif"],
        script: ["Pacifico", "cursive"],
      },
      boxShadow: {
        soft: "0 12px 40px rgba(15,23,42,.08)",
      },
    },
  },
  plugins: [],
};
export default config;