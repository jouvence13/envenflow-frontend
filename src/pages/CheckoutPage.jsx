import { useEffect } from 'react';
import { ArrowLeft, Info, ShoppingBag, Ticket } from 'lucide-react';

export default function CheckoutPage() {
  useEffect(() => {
    window.localStorage.removeItem('evenflow-booking');
    window.localStorage.removeItem('evenflow-checkout');
  }, []);

  return (
    <main className="section-wrapper py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <p className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-300/35 bg-amber-500/12 text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
          <Ticket className="h-5 w-5" />
        </p>
        <h1 className="mt-4 text-3xl font-bold text-white light:text-slate-900">Checkout evenement simplifie</h1>
        <p className="mt-3 max-w-3xl text-sm text-slate-300 light:text-slate-600">
          L'achat de billet evenement est maintenant disponible directement sur la fiche publique de l'evenement. Cette page n'est plus utilisee pour la billetterie evenement.
        </p>

        <div className="mt-5 rounded-2xl border border-amber-300/35 bg-amber-500/12 p-4 text-sm text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
          <p className="font-semibold">Etat actuel</p>
          <p className="mt-1">Pour acheter un billet, ouvrez un evenement public et utilisez le bloc Billets sur la droite.</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => (window.location.href = '/events')}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Ouvrir les evenements
          </button>
          <button
            type="button"
            onClick={() => (window.location.href = '/shop')}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
          >
            <ShoppingBag className="h-4 w-4" />
            Tester le flux paiement boutique
          </button>
        </div>

        <p className="mt-4 inline-flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
          <Info className="h-4 w-4" />
          Le stockage local de l'ancien tunnel evenement est nettoye automatiquement.
        </p>
      </section>
    </main>
  );
}
