"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function TrackPage(){
 const [ref,setRef]=useState("");
 const [phone,setPhone]=useState("");
 const [result,setResult]=useState<any>(null);
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);

 async function search(e:React.FormEvent){
   e.preventDefault();
   setBusy(true);
   setError("");
   setResult(null);
   
   try{
     const supabase=createClient();
     
     // NOUVEAU : Nettoyage du téléphone saisi par le client (retire espaces, tirets, points)
     const cleanPhone = phone.replace(/[\s\-\.\(\)]/g, '');
     
     const {data,error}=await supabase.rpc("track_public_order",{
       order_reference: ref.trim().toUpperCase(), // On met la référence en majuscules pour éviter les erreurs
       customer_phone: cleanPhone // On utilise le numéro nettoyé
     });
     
     if(error)throw error;
     if(!data)throw new Error("Commande introuvable. Vérifiez la référence et le téléphone.");
     setResult(data);
   }catch(e){
     setError(e instanceof Error?e.message:"Recherche impossible.");
   }finally{
     setBusy(false);
   }
 }

 return (
   <main className="container min-h-[50vh] py-16">
     <div className="mx-auto max-w-xl">
       <p className="text-sm font-bold uppercase tracking-widest text-brand-600">Suivi</p>
       <h1 className="mt-2 text-4xl font-black">Où est ma commande ?</h1>
       <p className="mt-3 text-slate-500">Saisissez votre référence de commande et le numéro de téléphone utilisé lors de l'achat.</p>
       
       <form onSubmit={search} className="mt-8 space-y-4 rounded-2xl bg-white p-6 shadow-sm">
         <label className="block text-sm font-semibold">Référence de commande
           <input value={ref} onChange={e=>setRef(e.target.value)} required className="mt-2 w-full rounded-xl border p-3"/>
         </label>
         <label className="block text-sm font-semibold">Téléphone
           <input value={phone} onChange={e=>setPhone(e.target.value)} required className="mt-2 w-full rounded-xl border p-3"/>
         </label>
         <button disabled={busy} className="w-full rounded-xl bg-brand-600 p-4 font-bold text-white">
           {busy?"Recherche...":"Consulter le suivi"}
         </button>
         {error && <p className="text-sm text-red-600">{error}</p>}
       </form>
       
       {result && (
         <div className="mt-5 rounded-2xl border border-brand-100 bg-white p-6">
           <h2 className="font-bold">Commande {result.reference}</h2>
           <p className="mt-2">Statut : <strong className="text-brand-700">{result.status}</strong></p>
           <p className="mt-1 text-sm text-slate-500">Montant : {Number(result.total_amount).toLocaleString("fr-FR")} FCFA</p>
         </div>
       )}
     </div>
   </main>
 );
}