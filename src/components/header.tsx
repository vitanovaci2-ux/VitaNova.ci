"use client";
import Link from "next/link";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "./cart-provider";
import { useState } from "react";

export function Header() {
  const { count } = useCart(); const [open,setOpen] = useState(false);
  return <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur">
    <div className="container flex h-20 items-center justify-between gap-5">
      <Link href="/" className="text-2xl font-black tracking-tight text-emerald-700">VitaNova<span className="text-slate-800">.ci</span></Link>
      <nav className="hidden items-center gap-8 text-sm font-semibold md:flex"><Link href="/">Accueil</Link><Link href="/produits">Boutique</Link><Link href="/suivi">Suivre ma commande</Link></nav>
      <div className="flex items-center gap-3">
        <Link href="/panier" className="relative rounded-full bg-emerald-50 p-3 text-emerald-800" aria-label="Panier"><ShoppingBag size={20}/>{count>0&&<span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-emerald-600 px-1 text-xs text-white">{count}</span>}</Link>
        <button className="md:hidden" onClick={()=>setOpen(!open)} aria-label="Menu">{open?<X/>:<Menu/>}</button>
      </div>
    </div>
    {open&&<nav className="container flex flex-col gap-4 pb-5 text-sm font-semibold md:hidden"><Link onClick={()=>setOpen(false)} href="/">Accueil</Link><Link onClick={()=>setOpen(false)} href="/produits">Boutique</Link><Link onClick={()=>setOpen(false)} href="/suivi">Suivre ma commande</Link></nav>}
  </header>;
}
