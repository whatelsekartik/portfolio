import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/pixelify-sans/400.css";
import "@fontsource/pixelify-sans/700.css";
import "@fontsource/vt323/400.css";
import "./globals.css";
import "../portfolio/components/icon-motion.css";

export const metadata: Metadata = {
  title: "Kartik Gaikwad | Student Developer in Pune",
  description:
    "Portfolio of Kartik Gaikwad, a student developer in Pune, India. Projects, résumé, a mail window that actually reaches him, and a bot that answers as him.",
  authors: [{ name: "Kartik Gaikwad" }],
  openGraph: {
    title: "Kartik Gaikwad — Student Developer",
    description: "Projects, résumé and a way to get in touch, laid out like an old Macintosh.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#f1e8d6", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
