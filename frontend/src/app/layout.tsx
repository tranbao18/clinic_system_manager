// TỰ VIẾT
import type { Metadata } from "next";
import { Be_Vietnam_Pro, IBM_Plex_Mono, Open_Sans } from "next/font/google";
import "./globals.css";
import ReduxProvider from "../components/layout/ReduxProvider";
import ThemeProvider from "../components/layout/ThemeProvider";

// Design system dùng Figtree cho tiêu đề nhưng Figtree không có bộ chữ tiếng Việt -> thay bằng Be Vietnam Pro
const heading = Be_Vietnam_Pro({
  variable: "--font-heading",
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
});

const body = Open_Sans({
  variable: "--font-body",
  subsets: ["latin", "vietnamese"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600"],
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
