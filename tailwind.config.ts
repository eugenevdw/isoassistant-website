import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#102342",
        slate: "#435574",
        mist: "#f7faff",
        brand: "#1858db",
        accent: "#ff7a18",
        sky: "#4f7cff",
        lime: "#22c55e"
      },
      boxShadow: {
        soft: "0 10px 32px -15px rgba(8, 36, 88, 0.16)",
        glow: "0 24px 60px -35px rgba(79, 124, 255, 0.6)"
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;
