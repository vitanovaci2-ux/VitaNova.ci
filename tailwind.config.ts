import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1rem", sm: "1.5rem", lg: "2rem" },
      screens: { sm: "640px", md: "768px", lg: "1024px", xl: "1200px" },
    },
    extend: {
      colors: {
        brand: {
          50: "#F5F7FA", // Gris élégant (fond de page)
          100: "#E6F4EA",
          200: "#C5E4CD",
          500: "#4CAF50", // Vert nature
          600: "#0B6623", // Vert santé (boutons principaux)
          700: "#094F1B", // Vert santé foncé (survol)
          900: "#052E10",
          gold: "#D4AF37", // Or excellence
        },
      },
      fontFamily: {
        // Les variables CSS sont définies par next/font dans layout.tsx
        sans: ["var(--font-montserrat)", ...defaultTheme.fontFamily.sans],
        script: ["var(--font-pacifico)", "cursive"],
      },
      boxShadow: {
        soft: "0 12px 40px rgba(15,23,42,.08)",
      },
    },
  },
  plugins: [],
};

export default config;
