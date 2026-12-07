import { Check } from "lucide-react";
export default async function Confirmation({searchParams}:{searchParams:Promise<{ref?:string}>}){
 const {ref}=await searchParams;
 return <main className="container py-20 text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand-100 text-brand-600"><Check size={40} strokeWidth={2.5} aria-hidden="true" /></div><h1 className="mt-6 text-4xl font-black">Merci pour votre commande !</h1><p className="mt-3 text-slate-600">Votre demande a été enregistrée. Notre équipe vous contactera pour confirmer la livraison et le paiement.</p>{ref&&<p className="mt-6 inline-block rounded-xl bg-white px-5 py-3 font-mono">Référence : {ref}</p>}<a href="/" className="mt-8 block font-bold text-brand-700">Retour à l'accueil</a></main>
}
