import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, MapPin, Minus, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import {
  BOOKING_STORAGE_KEY,
  CHECKOUT_STORAGE_KEY,
  buildDefaultBooking,
  formatXof,
  readStoredBooking
} from '../data/bookingFlow';

function QuantityControl({ value, onDecrease, onIncrease }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/65 px-2 py-1.5 light:border-slate-200 light:bg-white">
      <button
        type="button"
        onClick={onDecrease}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-6 text-center text-sm font-semibold text-white light:text-slate-900">{value}</span>
      <button
        type="button"
        onClick={onIncrease}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function createOrderNumber() {
  const token = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `ORD-${Date.now()}-${token}`;
}

export default function CheckoutPage() {
  const [booking, setBooking] = useState(() => readStoredBooking());
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState('');
  const [promoFeedback, setPromoFeedback] = useState('');
  const [buyer, setBuyer] = useState({
    firstName: 'Jouvence',
    lastName: 'AKODE',
    email: 'spaceweb1997@gmail.com',
    phone: '+229 01 97 35 11 28'
  });

  const selectedTickets = useMemo(
    () => booking.tickets.filter((ticket) => ticket.quantity > 0),
    [booking.tickets]
  );

  const subtotal = useMemo(
    () => selectedTickets.reduce((sum, ticket) => sum + ticket.price * ticket.quantity, 0),
    [selectedTickets]
  );

  const discount = promoApplied === 'EVEN10' ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - discount;

  useEffect(() => {
    window.localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(booking));
  }, [booking]);

  const updateTicketQuantity = (ticketId, delta) => {
    setBooking((previous) => ({
      ...previous,
      tickets: previous.tickets.map((ticket) => {
        if (ticket.id !== ticketId) {
          return ticket;
        }

        const nextQuantity = Math.max(0, Math.min(ticket.available, ticket.quantity + delta));
        return { ...ticket, quantity: nextQuantity };
      })
    }));
  };

  const removeTicket = (ticketId) => {
    setBooking((previous) => ({
      ...previous,
      tickets: previous.tickets.map((ticket) =>
        ticket.id === ticketId ? { ...ticket, quantity: 0 } : ticket
      )
    }));
  };

  const applyPromoCode = () => {
    const normalized = promoCode.trim().toUpperCase();

    if (normalized === 'EVEN10') {
      setPromoApplied('EVEN10');
      setPromoFeedback('Code applique: -10% sur le sous-total.');
      return;
    }

    setPromoApplied('');

    if (normalized.length === 0) {
      setPromoFeedback('');
      return;
    }

    setPromoFeedback('Code promo invalide.');
  };

  const handleProceedToPayment = () => {
    if (selectedTickets.length === 0) {
      return;
    }

    const payload = {
      orderNumber: createOrderNumber(),
      event: booking.event,
      tickets: selectedTickets,
      buyer,
      subtotal,
      discount,
      total,
      promoCode: promoApplied
    };

    window.localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(payload));
    window.location.href = '/payment';
  };

  const hasTickets = selectedTickets.length > 0;

  return (
    <main className="section-wrapper py-8">
      <h1 className="text-3xl font-bold text-white light:text-slate-900">Finaliser la commande</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white">
            <div className="grid gap-4 p-4 sm:grid-cols-[220px_1fr] sm:p-5">
              <img
                src={booking.event.image}
                alt={booking.event.title}
                className="h-44 w-full rounded-2xl object-cover"
                loading="lazy"
              />
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-white light:text-slate-900">{booking.event.title}</h2>
                <p className="flex items-center gap-2 text-sm text-slate-300 light:text-slate-600">
                  <CalendarDays className="h-4 w-4 text-brand-300 light:text-brand-600" />
                  {booking.event.date}
                </p>
                <p className="flex items-center gap-2 text-sm text-slate-300 light:text-slate-600">
                  <MapPin className="h-4 w-4 text-brand-300 light:text-brand-600" />
                  {booking.event.location}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-4 shadow-soft light:border-slate-200 light:bg-white sm:p-5">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Billets selectionnes</h2>
            <div className="mt-4 space-y-3">
              {hasTickets ? (
                selectedTickets.map((ticket) => (
                  <article
                    key={ticket.id}
                    className="rounded-2xl border border-white/8 bg-white/[0.04] p-4 transition hover:border-white/15 light:border-slate-200 light:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-white light:text-slate-900">{ticket.title}</h3>
                        <p className="mt-1 text-xs font-semibold text-cyan-200 light:text-cyan-700">{formatXof(ticket.price)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeTicket(ticket.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition hover:border-rose-300/60 hover:text-rose-200 light:border-slate-300 light:text-slate-600 light:hover:text-rose-600"
                        aria-label="Retirer le billet"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-xs text-slate-400 light:text-slate-500">Quantite</p>
                      <QuantityControl
                        value={ticket.quantity}
                        onDecrease={() => updateTicketQuantity(ticket.id, -1)}
                        onIncrease={() => updateTicketQuantity(ticket.id, 1)}
                      />
                    </div>
                  </article>
                ))
              ) : (
                <p className="text-sm muted-text">Aucun billet selectionne.</p>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-4 shadow-soft light:border-slate-200 light:bg-white sm:p-5">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Code promo</h2>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <label className="relative block flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={promoCode}
                  onChange={(event) => setPromoCode(event.target.value)}
                  type="text"
                  placeholder="Entrez votre code"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </label>
              <button
                type="button"
                onClick={applyPromoCode}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
              >
                Appliquer
              </button>
            </div>
            {promoFeedback ? (
              <p
                className={`mt-2 text-xs ${
                  promoApplied ? 'text-emerald-300 light:text-emerald-700' : 'text-rose-300 light:text-rose-700'
                }`}
              >
                {promoFeedback}
              </p>
            ) : null}
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-4 shadow-soft light:border-slate-200 light:bg-white sm:p-5">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Informations du beneficiaire</h2>
            <p className="mt-1 text-sm muted-text">Ces informations apparaitront sur le billet.</p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-300 light:text-slate-600">First Name</span>
                <input
                  value={buyer.firstName}
                  onChange={(event) => setBuyer((previous) => ({ ...previous, firstName: event.target.value }))}
                  type="text"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-300 light:text-slate-600">Last Name</span>
                <input
                  value={buyer.lastName}
                  onChange={(event) => setBuyer((previous) => ({ ...previous, lastName: event.target.value }))}
                  type="text"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-300 light:text-slate-600">Email</span>
                <input
                  value={buyer.email}
                  onChange={(event) => setBuyer((previous) => ({ ...previous, email: event.target.value }))}
                  type="email"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-300 light:text-slate-600">Phone number</span>
                <input
                  value={buyer.phone}
                  onChange={(event) => setBuyer((previous) => ({ ...previous, phone: event.target.value }))}
                  type="tel"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </label>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">Recapitulatif</h2>

            <div className="mt-4 space-y-2 text-sm text-slate-300 light:text-slate-600">
              {selectedTickets.map((ticket) => (
                <div key={ticket.id} className="flex items-center justify-between gap-3">
                  <p>{ticket.title} x{ticket.quantity}</p>
                  <p className="font-semibold text-white light:text-slate-900">{formatXof(ticket.price * ticket.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-white/10 pt-4 light:border-slate-200">
              <div className="flex items-center justify-between text-sm text-slate-300 light:text-slate-600">
                <span>Sous-total</span>
                <span>{formatXof(subtotal)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm text-slate-300 light:text-slate-600">
                <span>Reduction</span>
                <span>-{formatXof(discount)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-base font-bold text-white light:text-slate-900">
                <span>Total</span>
                <span>{formatXof(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToPayment}
              disabled={!hasTickets}
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Proceder au paiement
            </button>

            <p className="mt-3 inline-flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-300 light:text-emerald-600" />
              Paiement securise
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
