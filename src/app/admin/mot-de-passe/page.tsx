"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function AdminPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    setMessage({ text: "", type: "" });

    if (password.length < 6) {
      setMessage({ text: "Le mot de passe doit faire au moins 6 caractères.", type: "error" });
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ text: "Les deux mots de passe ne correspondent pas.", type: "error" });
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) throw error;

      setMessage({ text: "Mot de passe mis à jour avec succès !", type: "success" });
      setPassword("");
      setConfirmPassword("");
      
      // Redirection vers le tableau de bord après 2 secondes
      setTimeout(() => router.push("/admin"), 2000);
      
    } catch (error) {
      setMessage({ 
        text: error instanceof Error ? error.message : "Erreur lors de la modification.", 
        type: "error" 
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container grid min-h-[65vh] place-items-center py-12">
      <div className="w-full max-w-md">
        <button onClick={() => router.push("/admin")} className="mb-4 text-sm font-bold text-brand-700">
          ← Retour au tableau de bord
        </button>
        
        <form onSubmit={updatePassword} className="rounded-3xl bg-white p-8 shadow-soft">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-600">Sécurité</p>
          <h1 className="mt-2 text-3xl font-black">Modifier le mot de passe</h1>
          <p className="mt-2 text-sm text-slate-500">Choisissez un mot de passe fort et facile à retenir.</p>

          <label className="mt-6 block text-sm font-semibold">Nouveau mot de passe
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              className="mt-2 w-full rounded-xl border p-3"
            />
          </label>

          <label className="mt-4 block text-sm font-semibold">Confirmer le mot de passe
            <input 
              type="password" 
              value={confirmPassword} 
              onChange={e => setConfirmPassword(e.target.value)} 
              required 
              className="mt-2 w-full rounded-xl border p-3"
            />
          </label>

          {message.text && (
            <p className={`mt-4 text-sm ${message.type === "error" ? "text-red-600" : "text-emerald-600"}`}>
              {message.text}
            </p>
          )}

          <button disabled={busy} className="mt-6 w-full rounded-xl bg-brand-600 p-4 font-bold text-white disabled:opacity-50">
            {busy ? "Enregistrement..." : "Enregistrer le mot de passe"}
          </button>
        </form>
      </div>
    </main>
  );
}