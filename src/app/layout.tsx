import type { Metadata } from "next";
import "@fontsource/kanit/700.css";
import "@fontsource/kanit/800.css";
import "@fontsource-variable/anuphan";
import "@fontsource-variable/jetbrains-mono";
import "katex/dist/katex.min.css";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { themeScript } from "@/lib/theme";

export const metadata: Metadata = {
  title: { default: "CN203", template: "%s | CN203" },
  description: "เรียน CN203 Data Structures and Algorithms II ทีละขั้นด้วยภาพ",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col overflow-x-clip antialiased">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-8">{children}</main>
      </body>
    </html>
  );
}
