import type { Metadata, Viewport } from "next";
import { Montserrat, Pacifico } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { CartProvider } from "@/components/cart-provider";
import { AnnouncementBar } from "@/components/announcement-bar";
import { Footer } from "@/components/footer";
import { SITE_URL } from "@/lib/site-url";

const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-montserrat",
});

const pacifico = Pacifico({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-pacifico",
});

const siteTitle = "VitaNova.ci - Votre bien-être, notre priorité";
const siteDescription = "Vitamines, Minéraux et Compléments alimentaires de qualité, livrés partout en Côte d'Ivoire.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: siteTitle,
  description: siteDescription,
  // Aperçu des liens partagés (Facebook, WhatsApp...)
  openGraph: {
    type: "website",
    siteName: "VitaNova.ci",
    locale: "fr_FR",
    url: "/",
    title: siteTitle,
    description: siteDescription,
    images: [{ url: "/logo.png", width: 610, height: 455, alt: "VitaNova.ci" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B6623",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${montserrat.variable} ${pacifico.variable}`}>
      <body className="flex min-h-screen flex-col bg-brand-50 font-sans text-slate-800 antialiased">
        <CartProvider>
          <AnnouncementBar />
          <Header />
          <div className="flex-1">{children}</div>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
