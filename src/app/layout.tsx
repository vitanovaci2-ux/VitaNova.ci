import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "VitaNova.ci | Votre boutique en ligne",
  description: "Découvrez une sélection d'articles pour votre quotidien. Commandez simplement partout en Côte d'Ivoire."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body><CartProvider><Header />{children}<Footer /></CartProvider></body></html>;
}
