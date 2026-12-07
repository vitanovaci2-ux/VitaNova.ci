"use client";
import Link from "next/link";
import { Package, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatFCFA } from "@/lib/money";
import { useCart } from "./cart-provider";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  return <article className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-soft">
    <Link href={`/produits/${product.slug}`} className="block aspect-[4/3] bg-brand-100">
      {product.image_url ? <img src={product.image_url} alt={product.name} className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center"><Package size={48} strokeWidth={1.5} className="text-brand-600" aria-hidden="true" /></div>}
    </Link>
    <div className="p-4"><Link href={`/produits/${product.slug}`} className="line-clamp-2 min-h-12 font-bold">{product.name}</Link><div className="mt-2 font-extrabold text-brand-700">{formatFCFA(product.price)}</div><p className="mt-1 text-xs text-slate-500">{product.stock>0?`${product.stock} disponible(s)`:"Rupture de stock"}</p><button disabled={product.stock<1} onClick={()=>add(product)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"><ShoppingCart size={16}/> Ajouter au panier</button></div>
  </article>;
}
