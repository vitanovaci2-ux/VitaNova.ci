"use client";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function AdminProducts(){
 const [products,setProducts]=useState<any[]>([]);
 const [form,setForm]=useState({name:"",description:"",price:"",stock:"0",image_url:""});
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [uploading,setUploading]=useState(false);
 const router=useRouter();

 async function load(){
   const s=createClient();
   const {data}=await s.from("products").select("*").order("created_at",{ascending:false});
   setProducts(data||[]);
 }

 useEffect(()=>{load();},[]);

 // Fonction pour uploader l'image
 async function uploadImage(e: React.ChangeEvent<HTMLInputElement>) {
   try {
     setUploading(true);
     if (!e.target.files || e.target.files.length === 0) return;
     const file = e.target.files[0];
     const fileExt = file.name.split('.').pop();
     const fileName = `${Math.random()}.${fileExt}`;
     const filePath = `${fileName}`;

     const supabase = createClient();
     const { error: uploadError } = await supabase.storage
       .from('products')
       .upload(filePath, file);

     if (uploadError) throw uploadError;

     const { data } = supabase.storage.from('products').getPublicUrl(filePath);
     setForm({ ...form, image_url: data.publicUrl });
     setMessage("Image uploadée avec succès.");
   } catch (error: any) {
     setMessage("Erreur lors de l'upload de l'image : " + error.message);
   } finally {
     setUploading(false);
   }
 }

 async function add(e:React.FormEvent){
   e.preventDefault();
   setBusy(true);
   setMessage("");
   try{
     const s=createClient();
     const slug=form.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Date.now().toString().slice(-5);
     const {error}=await s.from("products").insert({
       name:form.name,
       slug,
       description:form.description,
       price:Number(form.price),
       stock:Number(form.stock),
       image_url:form.image_url||null,
       is_active:true
     });
     if(error)throw error;
     setForm({name:"",description:"",price:"",stock:"0",image_url:""});
     setMessage("Produit ajouté.");
     load();
   }catch(e){
     setMessage(e instanceof Error?e.message:"Erreur d'ajout.");
   }finally{
     setBusy(false);
   }
 }

 async function remove(id:string){
   if(!confirm("Supprimer ce produit ?"))return;
   const s=createClient();
   const {error}=await s.from("products").delete().eq("id",id);
   setMessage(error?.message||"Produit supprimé.");
   load();
 }

 return (
   <main className="container py-12">
     <button onClick={()=>router.push("/admin")} className="inline-flex items-center gap-1 text-sm font-bold text-brand-700"><ArrowLeft size={16} aria-hidden="true" /> Tableau de bord</button>
     <h1 className="mt-3 text-4xl font-black">Gestion des produits</h1>
     
     <form onSubmit={add} className="mt-8 grid gap-4 rounded-2xl bg-white p-6 md:grid-cols-2">
       <h2 className="text-xl font-bold md:col-span-2">Ajouter un article</h2>
       
       <input required placeholder="Nom du produit" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="rounded-xl border p-3"/>
       <input required type="number" min="0" placeholder="Prix en FCFA" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} className="rounded-xl border p-3"/>
       <input required type="number" min="0" placeholder="Stock" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} className="rounded-xl border p-3"/>
       
       {/* Remplacement du champ texte par l'upload de fichier */}
       <div className="flex flex-col justify-center">
         <label className="block text-sm font-semibold mb-2">Image du produit</label>
         <input 
           type="file" 
           accept="image/*" 
           onChange={uploadImage} 
           disabled={uploading}
           className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-brand-100 file:text-brand-700 hover:file:bg-brand-100"
         />
         {uploading && <p className="text-xs text-brand-600 mt-1">Upload en cours...</p>}
         {form.image_url && <p className="text-xs text-green-600 mt-1">Image prête !</p>}
       </div>

       <textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="rounded-xl border p-3 md:col-span-2"/>
       
       <button disabled={busy || uploading} className="rounded-xl bg-brand-600 p-3 font-bold text-white md:col-span-2">
         {busy ? "Ajout..." : "Ajouter le produit"}
       </button>
       
       {message && <p className="text-sm md:col-span-2">{message}</p>}
     </form>

     <h2 className="mt-10 text-xl font-black">Articles enregistrés ({products.length})</h2>
     <div className="mt-4 space-y-3">
       {products.map(p=>(
         <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4">
           <div className="flex items-center gap-4">
             {p.image_url && <img src={p.image_url} alt={p.name} className="w-12 h-12 object-cover rounded-md" />}
             <div>
               <strong>{p.name}</strong>
               <p className="text-sm text-slate-500">{Number(p.price).toLocaleString("fr-FR")} FCFA · Stock : {p.stock}</p>
             </div>
           </div>
           <button onClick={()=>remove(p.id)} className="text-sm font-bold text-red-600">Supprimer</button>
         </div>
       ))}
     </div>
   </main>
 );
}