import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ink: "#0B0B0C", bone: "#EDEDED", steel: "#2A2B2E", lime: "#C6FF3D", mute: "#A1A3AA", chrome: { 400: "#8A8F98", 100: "#F5F6F8" } },
      fontFamily: { display: ["var(--font-display)"], body: ["var(--font-body)"], mono: ["var(--font-mono)"] },
    },
  },
  plugins: [],
} satisfies Config;
