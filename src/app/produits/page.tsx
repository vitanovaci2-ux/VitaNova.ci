import { createClient } from "@/lib/supabase/server";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/types";

export const revalidate = 0;
export default async function ProductsPage() {
  let products: Product[] = []; let error = "";
  try { const supabase = await createClient(); const { data, error: e } = await supabase.from("products").select("*").eq("is_active",true).order("created_at",{ascending:false}); if(e) error=e.message; products=(data||[]) as Product[]; } catch(e) { error="Configurez Supabase pour afficher les produits."; }
  return <main className="container py-12"><p className="text-sm font-bold uppercase tracking-widest text-emerald-600">Catalogue</p><h1 className="mt-2 text-4xl font-black">Tous nos articles</h1><p className="mt-3 text-slate-500">Trouvez facilement les articles qui vous correspondent.</p>{error&&<p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Information : {error}</p>}{products.length?<div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="mt-8 rounded-2xl bg-white p-12 text-center text-slate-500">Aucun article disponible pour le moment.</div>}</main>;
}
