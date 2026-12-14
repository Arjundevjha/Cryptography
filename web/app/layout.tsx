import type { Metadata } from "next";
import { Source_Serif_4, Archivo, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { getSiteUrl } from "@/src/lib/siteUrl";
import "./globals.css";

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'Cryptography Museum | Interactive Digital Archive',
    template: '%s | Cryptography Museum',
  },
  description:
    'An interactive 2D & 3D archival museum of secret writing, cryptographic breakthroughs, and mathematical history.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sourceSerif.variable} ${archivo.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-archive-paper text-archive-ink font-sans antialiased selection:bg-archive-prussian selection:text-archive-raised">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
