/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0A0908",
          900: "#0F0E0D",
          800: "#16140F",
          700: "#1B1814",
          600: "#221E18",
          500: "#2A2520",
        },
        cream: {
          50: "#FBF8F2",
          100: "#F5EFE6",
          200: "#EFE7DA",
          300: "#E5D9C3",
          400: "#D4C2A1",
        },
        bronze: {
          50: "#FBF1E1",
          100: "#F0DDB8",
          200: "#E0C28A",
          300: "#CFA660",
          400: "#C39253",
          500: "#B8864E",
          600: "#9E6F3D",
          700: "#7C5530",
          800: "#553A20",
          900: "#372512",
        },
        espresso: {
          400: "#5C4633",
          500: "#4A3526",
          600: "#3A2A1E",
          700: "#2C1F15",
          800: "#1F140C",
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      opacity: {
        2: "0.02",
        3: "0.03",
        4: "0.04",
        6: "0.06",
        7: "0.07",
        8: "0.08",
        12: "0.12",
        14: "0.14",
        15: "0.15",
        18: "0.18",
        22: "0.22",
        24: "0.24",
        28: "0.28",
        32: "0.32",
        35: "0.35",
        45: "0.45",
        55: "0.55",
        65: "0.65",
        85: "0.85",
      },
      boxShadow: {
        soft: "0 30px 60px -20px rgba(0,0,0,0.45)",
        glow: "0 0 0 1px rgba(184,134,78,0.25), 0 20px 40px -12px rgba(184,134,78,0.35)",
        ring: "0 0 0 1px rgba(229,217,195,0.08)",
      },
      backgroundImage: {
        "grain":
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.06 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 0.5s ease-out both",
        shimmer: "shimmer 2.4s linear infinite",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
