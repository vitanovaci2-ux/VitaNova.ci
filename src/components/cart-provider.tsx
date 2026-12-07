"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/types";

type CartLine = { product: Product; quantity: number };
type CartContextType = { lines: CartLine[]; add: (p: Product) => void; update: (id: string, q: number) => void; remove: (id: string) => void; clear: () => void; count: number; total: number };
const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const saved = localStorage.getItem("vitanova-cart"); if (saved) setLines(JSON.parse(saved)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("vitanova-cart", JSON.stringify(lines)); }, [lines, ready]);
  const value = useMemo(() => ({
    lines,
    add: (p: Product) => setLines(old => {
      const found = old.find(x => x.product.id === p.id);
      return found ? old.map(x => x.product.id === p.id ? { ...x, quantity: Math.min(x.quantity + 1, p.stock) } : x) : [...old, { product:p, quantity:1 }];
    }),
    update: (id: string, q: number) => setLines(old => old.map(x => x.product.id === id ? { ...x, quantity: Math.max(1, Math.min(q, x.product.stock)) } : x)),
    remove: (id: string) => setLines(old => old.filter(x => x.product.id !== id)),
    clear: () => setLines([]),
    count: lines.reduce((s,x) => s + x.quantity, 0),
    total: lines.reduce((s,x) => s + x.quantity * x.product.price, 0)
  }), [lines]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart() { const ctx = useContext(CartContext); if (!ctx) throw new Error("CartProvider manquant"); return ctx; }
