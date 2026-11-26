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
        emeraldDeep: "#0B1511",
        growthGreen: "#166534",
        mintHighlight: "#D1FAE5",
        softWhite: "#F8FAFC",
      },
    },
  },
  plugins: [],
};

export default config;
