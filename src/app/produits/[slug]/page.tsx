import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product-detail";

export default async function ProductPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params; const supabase=await createClient();
  const {data}=await supabase.from("products").select("*").eq("slug",slug).eq("is_active",true).maybeSingle();
  if(!data) notFound();
  return <main className="container py-12"><ProductDetail product={data}/></main>;
}
