import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Heart,
  Info,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  Share2,
  Ticket,
  UserRound
} from 'lucide-react';
import {
  BOOKING_STORAGE_KEY,
  EVENT_DETAILS,
  EVENT_TICKETS,
  formatXof,
  readStoredBooking
} from '../data/bookingFlow';

function TicketRow({ ticket, onDecrease, onIncrease }) {
  return (
    <article className="rounded-2xl border border-white/8 bg-white/[0.04] p-4 transition hover:border-white/15 light:border-slate-200/70 light:bg-white">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-white light:text-slate-900">{ticket.title}</h4>
          <p className="mt-1 text-xs font-semibold text-brand-300 light:text-brand-700">{formatXof(ticket.price)}</p>
        </div>
        <span className="rounded-full bg-slate-900/75 px-2 py-1 text-[11px] font-semibold text-slate-200 light:bg-slate-100 light:text-slate-700">
          {ticket.available} disponibles
        </span>
      </div>

      <ul className="mt-2 space-y-1 text-xs text-slate-300 light:text-slate-600">
        {ticket.description.map((line) => (
          <li key={line} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-300 light:bg-brand-600" />
            {line}
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs font-medium text-slate-400 light:text-slate-500">Quantite</p>
        <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/65 px-2 py-1.5 light:border-slate-200 light:bg-white">
          <button
            type="button"
            onClick={onDecrease}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
            aria-label={`Diminuer ${ticket.title}`}
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-6 text-center text-sm font-semibold text-white light:text-slate-900">{ticket.quantity}</span>
          <button
            type="button"
            onClick={onIncrease}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
            aria-label={`Augmenter ${ticket.title}`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function EventDetailsPage() {
  const [tickets, setTickets] = useState(() => {
    const storedBooking = readStoredBooking();

    return EVENT_TICKETS.map((ticket, index) => {
      const existing = storedBooking.tickets.find((item) => item.id === ticket.id);

      return {
        ...ticket,
        quantity: existing ? existing.quantity : index === 0 ? 1 : 0
      };
    });
  });

  const selectedTicketCount = useMemo(
    () => tickets.reduce((sum, ticket) => sum + ticket.quantity, 0),
    [tickets]
  );

  const totalPrice = useMemo(
    () => tickets.reduce((sum, ticket) => sum + ticket.price * ticket.quantity, 0),
    [tickets]
  );

  const updateQuantity = (ticketId, delta) => {
    setTickets((previous) =>
      previous.map((ticket) => {
        if (ticket.id !== ticketId) {
          return ticket;
        }

        const nextQuantity = Math.max(0, Math.min(ticket.available, ticket.quantity + delta));
        return { ...ticket, quantity: nextQuantity };
      })
    );
  };

  const handleReserveNow = () => {
    if (selectedTicketCount === 0) {
      return;
    }

    const bookingPayload = {
      event: EVENT_DETAILS,
      tickets
    };

    window.localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(bookingPayload));
    window.location.href = '/checkout';
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    window.location.href = '/events';
  };

  return (
    <main className="section-wrapper py-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white">
            <div className="relative h-[280px] sm:h-[340px]">
              <img
                src={EVENT_DETAILS.image}
                alt={EVENT_DETAILS.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/25 to-transparent" />

              <div className="absolute left-4 top-4">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-slate-950/65 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </button>
              </div>

              <div className="absolute right-4 top-4 flex items-center gap-2">
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-slate-950/65 text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
                  aria-label="Partager"
                >
                  <Share2 className="h-4.5 w-4.5" />
                </button>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-slate-950/65 text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
                  aria-label="Favori"
                >
                  <Heart className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              <h1 className="text-3xl font-bold text-white light:text-slate-900">{EVENT_DETAILS.title}</h1>

              <div className="grid gap-2.5 text-sm text-slate-300 light:text-slate-600 sm:grid-cols-2">
                <p className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-brand-300 light:text-brand-600" />
                  {EVENT_DETAILS.date}
                </p>
                <p className="flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-brand-300 light:text-brand-600" />
                  {EVENT_DETAILS.time}
                </p>
                <p className="flex items-center gap-2 sm:col-span-2">
                  <MapPin className="h-4 w-4 text-brand-300 light:text-brand-600" />
                  {EVENT_DETAILS.location}
                </p>
              </div>

              <p className="text-sm muted-text">{EVENT_DETAILS.shortDescription}</p>
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white sm:p-6">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">A propos de l'evenement</h2>
            <p className="mt-3 text-sm leading-7 muted-text">{EVENT_DETAILS.about}</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">Galerie</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {EVENT_DETAILS.gallery.map((image, index) => (
                <article
                  key={image}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white"
                >
                  <img
                    src={image}
                    alt={`Galerie ${index + 1}`}
                    className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white sm:p-6">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">Organisateur</h2>
            <article className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/20 text-brand-100 light:bg-brand-100 light:text-brand-700">
                  <UserRound className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white light:text-slate-900">{EVENT_DETAILS.organizer.name}</h3>
                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-300 light:text-slate-600">
                    <Mail className="h-4 w-4 text-brand-300 light:text-brand-600" />
                    {EVENT_DETAILS.organizer.email}
                  </p>
                  <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-300 light:text-slate-600">
                    <Phone className="h-4 w-4 text-brand-300 light:text-brand-600" />
                    {EVENT_DETAILS.organizer.phone}
                  </p>
                </div>
              </div>
            </article>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
            <header className="mb-4 flex items-center gap-2">
              <Ticket className="h-5 w-5 text-brand-300 light:text-brand-600" />
              <h2 className="text-2xl font-bold text-white light:text-slate-900">Billets</h2>
            </header>

            <div className="space-y-3">
              {tickets.map((ticket) => (
                <TicketRow
                  key={ticket.id}
                  ticket={ticket}
                  onDecrease={() => updateQuantity(ticket.id, -1)}
                  onIncrease={() => updateQuantity(ticket.id, 1)}
                />
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.03] p-4 light:border-slate-200 light:bg-slate-50">
              <p className="text-xs uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Total</p>
              <p className="mt-1 text-2xl font-bold text-white light:text-slate-900">{formatXof(totalPrice)}</p>
              <p className="mt-1 text-xs text-slate-400 light:text-slate-500">{selectedTicketCount} billet(s) selectionne(s)</p>
            </div>

            <button
              type="button"
              onClick={handleReserveNow}
              disabled={selectedTicketCount === 0}
              className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reserver maintenant
            </button>

            <p className="mt-3 flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
              <Info className="h-4 w-4" />
              Les billets seront confirms apres validation de la commande.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
