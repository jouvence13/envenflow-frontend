import { ArrowLeft, CheckCircle2, Info, ReceiptText, ShoppingBag, Ticket } from 'lucide-react';

export default function PaymentPage() {
  return (
    <main className="section-wrapper py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => (window.location.href = '/orders')}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:text-white light:border-slate-300 light:bg-white light:text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Voir mes commandes
          </button>
          <h1 className="text-3xl font-bold text-white light:text-slate-900">Retour de paiement</h1>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-emerald-300/35 bg-emerald-500/12 p-5 text-sm text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
            <p className="inline-flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              Paiement externe: retour utilisateur
            </p>
            <p className="mt-2">
              Cette page sert de point de retour apres une redirection de paiement externe. Pour verifier le resultat reel, consultez vos commandes et leurs paiements associes.
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
            <p className="inline-flex items-center gap-2 font-semibold text-white light:text-slate-900">
              <ReceiptText className="h-4 w-4" />
              Ce qui est reel aujourd'hui
            </p>
            <ul className="mt-3 space-y-2">
              <li>Le paiement boutique et l'initialisation FedaPay passent par le backend.</li>
              <li>Le statut final se verifie dans les commandes et webhooks, pas sur un faux ecran de confirmation.</li>
              <li>La billetterie evenement s'achete directement depuis la fiche evenement.</li>
            </ul>
          </section>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => (window.location.href = '/orders')}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-500"
          >
            <ReceiptText className="h-4 w-4" />
            Ouvrir mes commandes
          </button>
          <button
            type="button"
            onClick={() => (window.location.href = '/shop')}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
          >
            <ShoppingBag className="h-4 w-4" />
            Retour a la boutique
          </button>
          <button
            type="button"
            onClick={() => (window.location.href = '/events')}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
          >
            <Ticket className="h-4 w-4" />
            Retour aux evenements
          </button>
        </div>

        <p className="mt-4 inline-flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
          <Info className="h-4 w-4" />
          Cette page ne simule plus aucun paiement evenement fictif.
        </p>
      </section>
    </main>
  );
}
