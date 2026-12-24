/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#122638",
        muted: "#495f70",
        canvas: "#f1f5f8",
        line: "#cbd6df",
        control: "#778c9b",
        brand: "#006ba6",
        "brand-dark": "#004f80",
        tint: "#e9f5ff",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans, system-ui)", "sans-serif"],
        mono: ["var(--font-geist-mono, monospace)", "monospace"],
      },
    },
  },
};

export default config;
