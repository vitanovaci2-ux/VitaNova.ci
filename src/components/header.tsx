"use client";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "./cart-provider";
import { useState } from "react";

export function Header() {
  const { count } = useCart(); const [open,setOpen] = useState(false);
  return <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/95 backdrop-blur">
    <div className="container flex h-20 items-center justify-between gap-5">
      
      {/* LOGO ICI */}
      <Link href="/" className="flex items-center">
        <Image 
          src="/logo.png" 
          alt="VitaNova.ci" 
          width={220} 
          height={60} 
          className="h-12 w-auto object-contain" 
          priority
        />
      </Link>

      <nav className="hidden items-center gap-8 text-sm font-semibold md:flex">
        <Link href="/" className="hover:text-brand-600 transition-colors">Accueil</Link>
        <Link href="/produits" className="hover:text-brand-600 transition-colors">Boutique</Link>
        <Link href="/suivi" className="hover:text-brand-600 transition-colors">Suivre ma commande</Link>
      </nav>
      <div className="flex items-center gap-3">
        <Link href="/panier" className="relative rounded-full bg-brand-50 p-3 text-brand-700 hover:bg-brand-100 transition-colors" aria-label="Panier">
          <ShoppingBag size={20}/>
          {count>0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-xs text-white">{count}</span>}
        </Link>
        <button className="md:hidden" onClick={()=>setOpen(!open)} aria-label="Menu">{open?<X/>:<Menu/>}</button>
      </div>
    </div>
    {open && <nav className="container flex flex-col gap-4 pb-5 text-sm font-semibold md:hidden">
      <Link onClick={()=>setOpen(false)} href="/">Accueil</Link>
      <Link onClick={()=>setOpen(false)} href="/produits">Boutique</Link>
      <Link onClick={()=>setOpen(false)} href="/suivi">Suivre ma commande</Link>
    </nav>}
  </header>;
}