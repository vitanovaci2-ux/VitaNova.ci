import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ProductDetail } from "@/components/product-detail";
import type { Product } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

// Une seule requête partagée entre generateMetadata et la page.
const getProduct = cache(async (slug: string): Promise<Product | null> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  return (data as Product | null) ?? null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Produit introuvable - VitaNova.ci" };

  const price = `${Number(product.price).toLocaleString("fr-FR")} FCFA`;
  const description = product.description
    ? `${price} - ${product.description.replace(/\s+/g, " ").slice(0, 150)}`
    : `${price} - Commandez sur VitaNova.ci, livraison partout en Côte d'Ivoire.`;
  const title = `${product.name} - VitaNova.ci`;
  const url = `/produits/${product.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "VitaNova.ci",
      locale: "fr_FR",
      url,
      title,
      description,
      images: product.image_url
        ? [{ url: product.image_url, alt: product.name }]
        : [{ url: "/logo.png", width: 610, height: 455, alt: "VitaNova.ci" }],
    },
    other: {
      "product:price:amount": Number(product.price).toFixed(2),
      "product:price:currency": "XOF",
      "product:availability": product.stock > 0 ? "in stock" : "out of stock",
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <main className="container py-10 sm:py-12">
      <Link
        href="/produits"
        className="mb-6 inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Continuer mes achats
      </Link>
      <ProductDetail product={product} />
    </main>
  );
}
