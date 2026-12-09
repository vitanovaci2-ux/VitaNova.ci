import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AdminPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/admin/connexion");
 
 const {data:profile}=await supabase.from("admin_users").select("role").eq("user_id",user.id).maybeSingle();
 if(!profile)redirect("/");
 
 const [{count:products},{count:orders},{data:recent}]=await Promise.all([
   supabase.from("products").select("*",{count:"exact",head:true}),
   supabase.from("orders").select("*",{count:"exact",head:true}),
   supabase.from("orders").select("reference,status,total_amount,created_at").order("created_at",{ascending:false}).limit(8)
 ]);
 
 return (
   <main className="container py-12">
     <div className="flex flex-wrap items-center justify-between gap-4">
       <div>
         <p className="text-sm font-bold uppercase tracking-widest text-brand-600">Administration</p>
         <h1 className="mt-2 text-4xl font-black">Tableau de bord</h1>
       </div>
       <form action="/auth/signout" method="post">
         <button className="rounded-xl border px-4 py-2 font-semibold">Déconnexion</button>
       </form>
     </div>
     
     <div className="mt-8 grid gap-4 sm:grid-cols-3">
       {[{label:"Produits",value:products??0},{label:"Commandes",value:orders??0},{label:"Compte connecté",value:user.email??"Admin"}].map(x=>
         <div key={x.label} className="rounded-2xl bg-white p-6 shadow-sm">
           <p className="text-sm text-slate-500">{x.label}</p>
           <p className="mt-2 text-2xl font-black">{x.value}</p>
         </div>
       )}
     </div>
     
     {/* Les boutons d'administration */}
     <div className="mt-8 flex flex-wrap gap-3">
       <Link className="rounded-xl bg-brand-600 px-5 py-3 font-bold text-white" href="/admin/produits">
         Gérer les produits
       </Link>
       <Link className="rounded-xl border bg-white px-5 py-3 font-bold" href="/admin/commandes">
         Gérer les commandes
       </Link>
       <Link className="rounded-xl border bg-white px-5 py-3 font-bold" href="/admin/livraison">
         Gérer les frais de livraison
       </Link>
       {/* NOUVEAU : Bouton pour modifier le mot de passe */}
       <Link className="rounded-xl border bg-white px-5 py-3 font-bold text-slate-700" href="/admin/mot-de-passe">
         Modifier mon mot de passe
       </Link>
     </div>
     
     <h2 className="mt-10 text-xl font-black">Commandes récentes</h2>
     <div className="mt-4 overflow-x-auto rounded-2xl bg-white">
       <table className="w-full text-left text-sm">
         <thead className="bg-slate-50">
           <tr>
             <th className="p-4">Référence</th>
             <th className="p-4">Statut</th>
             <th className="p-4">Montant</th>
             <th className="p-4">Date</th>
           </tr>
         </thead>
         <tbody>
           {(recent||[]).map(o=>
             <tr key={o.reference} className="border-t">
               <td className="p-4 font-mono">{o.reference}</td>
               <td className="p-4">{o.status}</td>
               <td className="p-4">{Number(o.total_amount).toLocaleString("fr-FR")} FCFA</td>
               <td className="p-4">{new Date(o.created_at).toLocaleDateString("fr-FR")}</td>
             </tr>
           )}
         </tbody>
       </table>
     </div>
   </main>
 );
}