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
        nafdiInk: "#0F172A",
        nafdiAccent: "#1E40AF",
        nafdiSurface: "#F8FAFC",
      },
    },
  },
  plugins: [],
};

export default config;
