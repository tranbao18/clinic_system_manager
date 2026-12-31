import colors from "tailwindcss/colors";
import palette from "./src/lib/palette.json";

/** @type {import('tailwindcss').Config} */
export default {
    content: ["./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            colors: {
                gray: colors.zinc,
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
                // Thang chữ gọn của Genesis cho màn quản lý
                xs: ["12px", "1.5"],
                sm: ["13px", "1.5"],
                base: ["14px", "1.5"],
                lg: ["16px", "1.5"],
                xl: ["18px", "1.4"],
                "2xl": ["20px", "1.3"],
                display: ["28px", { lineHeight: "1.2", letterSpacing: "-0.03em", fontWeight: "700" }],
                headline: ["24px", { lineHeight: "1.3", letterSpacing: "-0.03em", fontWeight: "700" }],
                subhead: ["16px", { lineHeight: "1.4", letterSpacing: "-0.01em", fontWeight: "700" }],
            },
            boxShadow: {
                // Khối tĩnh phẳng, chỉ có viền
                DEFAULT: "none",
                sm: "none",
                md: "0 8px 30px rgba(0,0,0,0.08)",
                lg: "0 12px 32px rgba(0,0,0,0.08), 0 4px 8px rgba(0,0,0,0.04)",
                xl: "0 20px 48px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.06)",
            },
        },
    },
    plugins: [],
};
