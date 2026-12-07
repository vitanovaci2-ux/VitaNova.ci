import { publicClient } from "@/lib/site-settings";
import { SITE_URL } from "@/lib/site-url";
import type { Product } from "@/lib/types";

// Flux produits au format CSV pour le Gestionnaire de catalogue Meta (Facebook / Instagram).
export const dynamic = "force-dynamic";

const csvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;
const money = (n: number) => `${Number(n).toFixed(2)} XOF`;

export async function GET() {
  const db = publicClient();
  const { data } = db
    ? await db.from("products").select("*").eq("is_active", true).order("created_at", { ascending: false })
    : { data: null };
  const products = ((data ?? []) as Product[]).filter((p) => p.image_url);

  const header = ["id", "title", "description", "availability", "condition", "price", "sale_price", "link", "image_link", "brand"];
  const rows = products.map((p) => {
    const onSale = p.compare_at_price !== null && p.compare_at_price > p.price;
    return [
      p.id,
      p.name,
      (p.description ?? p.name).replace(/\s+/g, " ").trim() || p.name,
      p.stock > 0 ? "in stock" : "out of stock",
      "new",
      money(onSale ? (p.compare_at_price as number) : p.price),
      onSale ? money(p.price) : "",
      `${SITE_URL}/produits/${p.slug}?utm_source=facebook&utm_medium=catalogue`,
      p.image_url as string,
      "VitaNova.ci",
    ]
      .map(csvCell)
      .join(",");
  });

  return new Response([header.join(","), ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
