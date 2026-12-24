/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        white: "#FFFFFF",
        ink: "#0F172A",
        secondary: "#475569",
        muted: "#64748B",
        canvas: "#F1F5F9",
        line: "#E2E8F0",
        control: "#94A3B8",
        brand: "#0369A1",
        "brand-dark": "#025482",
        tint: "#E0F2FE",
        success: { DEFAULT: "#166534", soft: "#DCFCE7" },
        warning: { DEFAULT: "#92400E", soft: "#FEF3C7" },
        danger: { DEFAULT: "#991B1B", soft: "#FEE2E2" },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans, system-ui)", "sans-serif"],
        mono: ["var(--font-geist-mono, monospace)", "monospace"],
      },
    },
  },
};

export default config;
