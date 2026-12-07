"use client";
import { Package } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCart } from "./cart-provider";
import { formatFCFA } from "@/lib/money";
export function ProductDetail({product}:{product:Product}) {
 const {add}=useCart();
 return <div className="grid gap-10 md:grid-cols-2"><div className="aspect-square overflow-hidden rounded-3xl bg-brand-100">{product.image_url?<img src={product.image_url} alt={product.name} className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center"><Package size={96} strokeWidth={1.5} className="text-brand-600" aria-hidden="true" /></div>}</div><div className="py-5"><p className="text-sm font-bold uppercase tracking-widest text-brand-600">VitaNova.ci</p><h1 className="mt-3 text-4xl font-black">{product.name}</h1><div className="mt-5 text-3xl font-black text-brand-700">{formatFCFA(product.price)}</div>{product.description&&<p className="mt-6 whitespace-pre-line leading-8 text-slate-600">{product.description}</p>}<p className="mt-5 text-sm text-slate-500">{product.stock>0?`En stock : ${product.stock}`:"Indisponible"}</p><button disabled={product.stock<1} onClick={()=>add(product)} className="mt-8 w-full rounded-xl bg-brand-600 px-6 py-4 font-bold text-white hover:bg-brand-700 disabled:bg-slate-300">Ajouter au panier</button><p className="mt-4 text-sm text-slate-500">Livraison à Abidjan et dans les autres villes de Côte d'Ivoire.</p></div></div>;
}
