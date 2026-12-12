import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-display",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Jana · Cardápio de Natal 2026",
  description:
    "Chocotones, sobremesas e presentes de Natal feitos à mão pela Jana. Encomendas pelo WhatsApp até 18 de dezembro.",
  openGraph: {
    title: "Jana · Cardápio de Natal 2026",
    description:
      "Chocotones, sobremesas e presentes de Natal feitos à mão. Encomendas até 18/12.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#faf4ea",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
