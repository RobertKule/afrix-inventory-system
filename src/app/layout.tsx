import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["300", "400", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Afrix Global — Système de Gestion QR Code",
  description:
    "Plateforme SaaS de gestion d'inventaire et de présence par QR Code. " +
    "Optimisez vos ressources à Goma, RDC.",
  keywords: ["inventaire", "QR code", "présence", "gestion", "Goma", "RDC"],
  authors: [{ name: "KuleLab" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${sora.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
