import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/cairo/400.css";
import "@fontsource/cairo/500.css";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";
import "./workspace.css";
import "./instruments.css";

export const metadata: Metadata = {
  title: "منصة الأعمال | أساس التطوير",
  description: "الأساس التقني لمنصة الأعمال قيد التطوير.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
