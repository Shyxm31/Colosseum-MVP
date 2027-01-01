import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Colosseum — Krisala × Hiranandani Communities",
  description:
    "Interactive Tower E residence explorer and continuous camera walkthrough tour for The Colosseum, a 105-acre resort-style township in Darumbre, North Hinjawadi, Pune.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="font-sans antialiased selection:bg-champagne/30 selection:text-ivory">
        {children}
      </body>
    </html>
  );
}
