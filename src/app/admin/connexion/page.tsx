"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
export default function AdminLogin(){
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);const router=useRouter();
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const supabase=createClient();const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;router.push("/admin");router.refresh();}catch(e){setError(e instanceof Error?e.message:"Connexion impossible.");}finally{setBusy(false);}}
 return <main className="container grid min-h-[65vh] place-items-center py-12"><form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft"><p className="text-sm font-bold uppercase tracking-widest text-emerald-600">Espace sécurisé</p><h1 className="mt-2 text-3xl font-black">Administration</h1><p className="mt-2 text-sm text-slate-500">Connectez-vous avec votre compte administrateur.</p><label className="mt-6 block text-sm font-semibold">Adresse e-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required className="mt-2 w-full rounded-xl border p-3"/></label><label className="mt-4 block text-sm font-semibold">Mot de passe<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required className="mt-2 w-full rounded-xl border p-3"/></label>{error&&<p className="mt-4 text-sm text-red-600">{error}</p>}<button disabled={busy} className="mt-6 w-full rounded-xl bg-emerald-600 p-4 font-bold text-white">{busy?"Connexion...":"Se connecter"}</button></form></main>
}
