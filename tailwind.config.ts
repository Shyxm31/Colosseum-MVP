import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#0d0b09",
        espresso: "#18130e",
        champagne: "#d4b483",
        "champagne-light": "#ebd7b7",
        ivory: "#f5efe6",
        stone: "#9b9082",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
      },
      boxShadow: {
        glass: "0 20px 60px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.12)",
        "glow-gold": "0 0 28px rgba(212, 180, 131, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
