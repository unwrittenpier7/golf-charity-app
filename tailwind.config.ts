import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#09111F",
        paper: "#F7F4EE",
        coral: "#FF7754",
        sea: "#0E7C86",
        sand: "#E4D5C2",
        mist: "#D8E6E7"
      },
      boxShadow: {
        soft: "0 20px 60px rgba(9, 17, 31, 0.12)"
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"]
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top left, rgba(255,119,84,0.18), transparent 30%), linear-gradient(135deg, rgba(14,124,134,0.12), rgba(247,244,238,0.4))"
      }
    }
  },
  plugins: []
};

export default config;
