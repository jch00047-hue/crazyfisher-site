import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: "#050505",
        surface: "#111111",
        edge: "#222222",
        toxic: "#39FF14",
        toxicDim: "#1f7a0d",
        toxicGlow: "rgba(57,255,20,0.45)",
        bone: "#E8E257",
        boneDim: "#a89e2c",
        bloodDim: "#b22222",
      },
      fontFamily: {
        display: ['"Unbounded"', "system-ui", "sans-serif"],
        body: ['"Outfit"', "system-ui", "sans-serif"],
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        livepulse: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: ".55", transform: "scale(1.18)" },
        },
        glow: {
          "0%, 100%": { filter: "drop-shadow(0 0 18px rgba(57,255,20,.55))" },
          "50%": { filter: "drop-shadow(0 0 38px rgba(57,255,20,.95))" },
        },
        fadeup: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        marquee: "marquee 28s linear infinite",
        livepulse: "livepulse 1.8s ease-in-out infinite",
        glow: "glow 4s ease-in-out infinite",
        fadeup: "fadeup .8s cubic-bezier(.21,.85,.32,1) both",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
