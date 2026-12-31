const slate = require("tailwindcss/colors").slate;
const palette = require("./src/lib/palette.json");

/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            colors: {
                gray: slate,
                primary: palette.primary,
                success: { DEFAULT: palette.success, foreground: palette.successText, 50: "#ECFDF5", 200: "#A7F3D0" },
                warning: { DEFAULT: palette.warning, foreground: palette.warningText, 50: "#FFFBEB", 200: "#FDE68A" },
                destructive: { DEFAULT: palette.error, foreground: palette.errorText, 50: "#FEF2F2", 200: "#FECACA" },
                border: palette.border,
                input: palette.inputBorder,
                ring: palette.primary.DEFAULT,
                background: palette.background,
                foreground: palette.foreground,
                card: { DEFAULT: palette.surface, foreground: palette.foreground },
                popover: { DEFAULT: palette.surface, foreground: palette.foreground },
                muted: { DEFAULT: palette.muted, foreground: palette.mutedForeground },
                secondary: { DEFAULT: palette.surface, foreground: palette.primary.DEFAULT },
                accent: { DEFAULT: palette.primary[50], foreground: palette.primary[700] },
            },
            fontFamily: {
                sans: ["var(--font-body)", "sans-serif"],
                heading: ["var(--font-heading)", "sans-serif"],
                mono: ["var(--font-mono)", "monospace"],
            },
            fontSize: {
                display: ["34px", { lineHeight: "1.2", letterSpacing: "0.02em", fontWeight: "700" }],
                headline: ["26px", { lineHeight: "1.3", letterSpacing: "0.01em", fontWeight: "700" }],
                subhead: ["20px", { lineHeight: "1.4", fontWeight: "600" }],
            },
            boxShadow: {
                DEFAULT: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
                sm: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
                md: "0 4px 12px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.04)",
                lg: "0 12px 32px rgba(0,0,0,0.08), 0 4px 8px rgba(0,0,0,0.04)",
                xl: "0 20px 48px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.06)",
            },
        },
    },
    plugins: [],
};
