import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        archive: {
          paper: "#F6F4EE",
          surface: "#ECE9E0",
          raised: "#FAF9F5",
          wash: "#E4E0D4",
          ink: "#14161A",
          secondary: "#434952",
          muted: "#5F6670",
          rule: "#D4CFC2",
          "rule-subtle": "#E3DFD3",
          prussian: "#1B3B6F",
          "prussian-hover": "#132B52",
          "prussian-tint": "#E8EEF6",
          vermilion: "#A82E24",
          "vermilion-tint": "#F8EAE8",
          verdigris: "#1F5E4B",
          "verdigris-tint": "#E6F2EE",
        },
        museum: {
          vault: "#F6F4EE",
          surface: "#ECE9E0",
          panel: "rgba(250, 249, 245, 0.94)",
          gold: "#1B3B6F",
          "gold-light": "#1B3B6F",
          "gold-dark": "#132B52",
          border: "#D4CFC2",
          "border-subtle": "#E3DFD3",
        },
      },
    },
  },
  plugins: [],
};
export default config;
