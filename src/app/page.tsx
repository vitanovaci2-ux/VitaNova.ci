import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Section Hero (Bannière principale) */}
      <section className="relative bg-white overflow-hidden">
        <div className="container mx-auto px-6 py-20 lg:py-32 flex flex-col lg:flex-row items-center gap-12">
          
          {/* Texte à gauche */}
          <div className="flex-1 text-center lg:text-left">
            <h1 className="text-4xl lg:text-6xl font-black text-brand-600 leading-tight">
              Votre bien-être, <br />
              <span className="text-brand-gold">notre priorité.</span>
            </h1>
            <p className="mt-6 text-lg text-slate-600 max-w-lg mx-auto lg:mx-0">
              Vitamines, Minéraux et Compléments alimentaires de qualité supérieure pour toute la famille.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/produits" className="rounded-xl bg-brand-600 px-8 py-4 font-bold text-white shadow-lg hover:bg-brand-700 transition">
                Découvrir nos produits →
              </Link>
            </div>
          </div>

          {/* Image à droite */}
          <div className="flex-1 relative">
            <div className="absolute inset-0 bg-brand-100 rounded-full blur-3xl opacity-50 transform scale-110"></div>
            {/* Remplacez cette URL par la photo d'une pharmacienne ou d'un client souriant */}
            <img 
              src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
              alt="Femme souriante avec des compléments" 
              className="relative z-10 rounded-3xl shadow-soft object-cover h-[500px] w-full"
            />
          </div>
        </div>
      </section>

      {/* Section Avantages (Qualité, Livraison, etc.) */}
      <section className="bg-brand-50 py-16">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
            <span className="text-4xl mb-4 block">✅</span>
            <h3 className="text-xl font-bold text-brand-600">Qualité Garantie</h3>
            <p className="mt-2 text-slate-500">Des produits certifiés et testés en laboratoire.</p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
            <span className="text-4xl mb-4 block">🚚</span>
            <h3 className="text-xl font-bold text-brand-600">Livraison Rapide</h3>
            <p className="mt-2 text-slate-500">Livraison partout en Côte d'Ivoire sous 24/48h.</p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
            <span className="text-4xl mb-4 block">💬</span>
            <h3 className="text-xl font-bold text-brand-600">Support Client</h3>
            <p className="mt-2 text-slate-500">Une équipe à votre écoute pour vous conseiller.</p>
          </div>
        </div>
      </section>
    </main>
  );
}