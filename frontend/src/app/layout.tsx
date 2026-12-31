// TỰ VIẾT
import type { Metadata } from "next";
import { Be_Vietnam_Pro, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ReduxProvider from "../components/layout/ReduxProvider";
import ThemeProvider from "../components/layout/ThemeProvider";

// Genesis dùng General Sans + DM Sans, DM Sans không có bộ chữ tiếng Việt -> thay bằng Be Vietnam Pro + Inter
const heading = Be_Vietnam_Pro({
  variable: "--font-heading",
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin", "vietnamese"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: "Phòng khám Bảo Phát",
  description: "Hệ thống quản lý phòng khám",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className={`${heading.variable} ${body.variable} ${mono.variable} antialiased`}>
        <ReduxProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
