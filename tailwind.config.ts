import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./providers/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-dm-sans)", "ui-sans-serif", "system-ui"],
        display: ["var(--font-sora)", "ui-sans-serif", "system-ui"],
      },
      colors: {
        brand: "var(--brand)",
        "brand-dark": "var(--brand-dark)",
        "brand-light": "var(--brand-light)",
        ink: "var(--ink)",
        mist: "var(--mist)",
        "accent-sun": "var(--accent-sun)",
        "accent-mint": "var(--accent-mint)",
        "accent-rose": "var(--accent-rose)",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(2, 8, 23, 0.08)",
        glow: "0 12px 30px rgba(14, 165, 233, 0.25)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "step-enter": {
          "0%": { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "step-exit": {
          "0%": { opacity: "1", transform: "translateX(0)" },
          "100%": { opacity: "0", transform: "translateX(-20px)" },
        }
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out",
        "step-enter": "step-enter 0.35s ease-out",
        "step-exit": "step-exit 0.35s ease-in",
      }
    }
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
