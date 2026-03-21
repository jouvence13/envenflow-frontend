import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  MapPin,
  QrCode,
  ShieldCheck,
  Ticket
} from 'lucide-react';
import {
  downloadEventTicketPdf,
  fetchMyTickets,
  fetchTicketQrCodeImage
} from '../lib/accountClient';
import {
  groupTicketsByEvent,
  mapTicketForDisplay
} from '../lib/ticketPresentation';

function parseTicketsRoute(pathname) {
  const normalizedPath = (pathname || '/tickets').replace(/\/+$/, '') || '/tickets';
  const segments = normalizedPath.split('/').filter(Boolean);

  if (segments.length <= 1) {
    return { view: 'list', eventRef: '', ticketRef: '' };
  }

  if (segments.length === 2) {
    return {
      view: 'event',
      eventRef: decodeURIComponent(segments[1]),
      ticketRef: ''
    };
  }

  return {
    view: 'ticket',
    eventRef: decodeURIComponent(segments[1]),
    ticketRef: decodeURIComponent(segments.slice(2).join('/'))
  };
}

function statusBadgeClass(tone) {
  if (tone === 'positive') {
    return 'border-emerald-300/50 bg-emerald-500/12 text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700';
  }

  if (tone === 'warning') {
    return 'border-amber-300/50 bg-amber-500/12 text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700';
  }

  return 'border-slate-300/40 bg-slate-500/12 text-slate-100 light:border-slate-300 light:bg-slate-100 light:text-slate-700';
}

function openPath(path) {
  if (!path) {
    return;
  }

  window.location.href = path;
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [downloadingTicketId, setDownloadingTicketId] = useState('');
  const [loadingQrTicketId, setLoadingQrTicketId] = useState('');
  const [scanTicket, setScanTicket] = useState(null);
  const [qrImageUrls, setQrImageUrls] = useState({});
  const qrUrlsRef = useRef({});

  const route = useMemo(
    () => parseTicketsRoute(window.location.pathname),
    []
  );

  useEffect(() => {
    qrUrlsRef.current = qrImageUrls;
  }, [qrImageUrls]);

  useEffect(() => {
    return () => {
      Object.values(qrUrlsRef.current).forEach((url) => {
        if (typeof url === 'string' && url) {
          window.URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadTickets() {
      setLoading(true);
      setErrorMessage('');

      try {
        const rows = await fetchMyTickets();

        if (!active) {
          return;
        }

        setTickets(Array.isArray(rows) ? rows : []);
      } catch {
        if (!active) {
          return;
        }

        setErrorMessage('Impossible de charger vos billets pour le moment.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadTickets();

    return () => {
      active = false;
    };
  }, []);

  const eventGroups = useMemo(() => groupTicketsByEvent(tickets), [tickets]);

  const selectedEventGroup = useMemo(() => {
    if (route.view === 'list') {
      return null;
    }

    return eventGroups.find((group) => group.eventRef === route.eventRef) || null;
  }, [eventGroups, route]);

  const selectedEventTickets = useMemo(() => {
    if (!selectedEventGroup) {
      return [];
    }

    return selectedEventGroup.tickets;
  }, [selectedEventGroup]);

  const selectedTicket = useMemo(() => {
    if (route.view !== 'ticket' || !selectedEventGroup) {
      return null;
    }

    return (
      selectedEventGroup.tickets.find((ticket) => ticket.ticketRef === route.ticketRef) || null
    );
  }, [route, selectedEventGroup]);

  const groupedByType = useMemo(() => {
    if (!selectedEventTickets.length) {
      return [];
    }

    const map = new Map();

    selectedEventTickets.forEach((ticket) => {
      const key = ticket.ticketTypeName;
      const current = map.get(key);

      if (current) {
        current.quantity += 1;
        current.total += ticket.pricePaid;
        return;
      }

      map.set(key, {
        name: ticket.ticketTypeName,
        quantity: 1,
        total: ticket.pricePaid,
        currency: ticket.currency
      });
    });

    return Array.from(map.values()).map((entry) => ({
      ...entry,
      totalLabel: `${new Intl.NumberFormat('fr-FR').format(entry.total)} ${entry.currency}`
    }));
  }, [selectedEventTickets]);

  function goToTicketsList() {
    openPath('/tickets');
  }

  function goToEventTickets(group) {
    openPath(`/tickets/${encodeURIComponent(group.eventRef)}`);
  }

  function goToTicketDetails(ticket) {
    openPath(`/tickets/${encodeURIComponent(ticket.eventRef)}/${encodeURIComponent(ticket.ticketRef)}`);
  }

  function goToEventPage(eventSlug) {
    if (!eventSlug) {
      openPath('/events');
      return;
    }

    openPath(`/event-details?slug=${encodeURIComponent(eventSlug)}`);
  }

  async function handleDownload(ticket) {
    if (!ticket?.id) {
      return;
    }

    setDownloadingTicketId(ticket.id);

    try {
      const { blob, filename } = await downloadEventTicketPdf(ticket.id);
      const downloadUrl = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');

      anchor.href = downloadUrl;
      anchor.download = filename || `${ticket.displayReference || 'billet'}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch {
      setErrorMessage('Le telechargement du billet a echoue. Reessayez dans quelques instants.');
    } finally {
      setDownloadingTicketId('');
    }
  }

  async function ensureQrImage(ticket) {
    if (!ticket?.id) {
      return;
    }

    if (qrImageUrls[ticket.id]) {
      return;
    }

    setLoadingQrTicketId(ticket.id);

    try {
      const { blob } = await fetchTicketQrCodeImage(ticket.id);
      const imageUrl = window.URL.createObjectURL(blob);

      setQrImageUrls((previous) => ({
        ...previous,
        [ticket.id]: imageUrl
      }));
    } catch {
      setErrorMessage('Impossible d\'afficher le QR code pour le scan.');
    } finally {
      setLoadingQrTicketId('');
    }
  }

  async function handleShowForScan(ticket) {
    setScanTicket(ticket);
    await ensureQrImage(ticket);
  }

  function closeScanMode() {
    setScanTicket(null);
  }

  if (loading) {
    return (
      <main className="section-wrapper py-8">
        <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 text-sm text-slate-200 light:border-slate-200 light:bg-white light:text-slate-700">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement de vos billets...
          </p>
        </section>
      </main>
    );
  }

  if (errorMessage && !eventGroups.length) {
    return (
      <main className="section-wrapper py-8 space-y-3">
        <section className="rounded-3xl border border-rose-300/35 bg-rose-500/12 p-5 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {errorMessage}
        </section>
        <button
          type="button"
          onClick={goToTicketsList}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Revenir a mes billets
        </button>
      </main>
    );
  }

  if (route.view === 'event' && !selectedEventGroup) {
    return (
      <main className="section-wrapper py-8 space-y-3">
        <section className="rounded-3xl border border-amber-300/35 bg-amber-500/12 p-5 text-sm text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
          Aucun billet trouve pour cet evenement.
        </section>
        <button
          type="button"
          onClick={goToTicketsList}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Voir tous mes billets
        </button>
      </main>
    );
  }

  if (route.view === 'ticket' && !selectedTicket) {
    return (
      <main className="section-wrapper py-8 space-y-3">
        <section className="rounded-3xl border border-amber-300/35 bg-amber-500/12 p-5 text-sm text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
          Ce billet est introuvable dans votre espace.
        </section>
        <button
          type="button"
          onClick={() => {
            if (selectedEventGroup) {
              goToEventTickets(selectedEventGroup);
              return;
            }

            goToTicketsList();
          }}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux billets
        </button>
      </main>
    );
  }

  return (
    <main className="section-wrapper py-8 space-y-6">
      <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-brand-300 light:text-brand-700">
              <ShieldCheck className="h-4 w-4" />
              Vos billets sont disponibles a tout moment dans votre espace
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white light:text-slate-900">Billetterie</h1>
            <p className="mt-1 text-sm text-slate-300 light:text-slate-600">
              Presentez simplement ce billet a l entree. Le QR code peut etre scanne directement depuis cette page.
            </p>
          </div>

          {route.view !== 'list' ? (
            <button
              type="button"
              onClick={goToTicketsList}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Voir tous mes billets
            </button>
          ) : null}
        </div>
      </section>

      {route.view === 'list' ? (
        eventGroups.length ? (
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {eventGroups.map((group) => (
              <article
                key={group.eventRef}
                className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65 shadow-soft light:border-slate-200 light:bg-white"
              >
                <img
                  src={group.eventImage}
                  alt={group.eventName}
                  className="h-40 w-full object-cover"
                  loading="lazy"
                />

                <div className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-emerald-300/50 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                      Paiement confirme
                    </span>
                    <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusBadgeClass(group.statusTone)}`}>
                      {group.statusLabel}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-white light:text-slate-900">{group.eventName}</h2>

                  <p className="flex items-center gap-2 text-xs text-slate-300 light:text-slate-600">
                    <CalendarDays className="h-4 w-4" />
                    {group.eventDateLabel} - {group.eventTimeLabel}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-slate-300 light:text-slate-600">
                    <MapPin className="h-4 w-4" />
                    {group.eventLocation}
                  </p>
                  <p className="text-xs text-slate-300 light:text-slate-600">
                    Type de billet: {group.ticketTypeLabel || 'Billet'}
                  </p>

                  <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-xs light:border-slate-200 light:bg-slate-50">
                    <div>
                      <p className="text-slate-400 light:text-slate-500">Quantite</p>
                      <p className="font-semibold text-white light:text-slate-900">{group.quantity}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 light:text-slate-500">Prix paye</p>
                      <p className="font-semibold text-white light:text-slate-900">{group.totalPaidLabel}</p>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <button
                      type="button"
                      onClick={() => goToEventTickets(group)}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-500"
                    >
                      <Ticket className="h-4 w-4" />
                      Voir mes billets
                    </button>
                    <button
                      type="button"
                      onClick={() => goToEventPage(group.eventSlug)}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Voir l'evenement
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
            <p className="font-semibold text-white light:text-slate-900">Aucun billet achete pour le moment.</p>
            <p className="mt-1">Vos billets apparaitront ici automatiquement apres chaque achat confirme.</p>
          </section>
        )
      ) : null}

      {route.view === 'event' && selectedEventGroup ? (
        <section className="space-y-4">
          <article className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65 shadow-soft light:border-slate-200 light:bg-white">
            <img
              src={selectedEventGroup.eventImage}
              alt={selectedEventGroup.eventName}
              className="h-48 w-full object-cover"
              loading="lazy"
            />
            <div className="space-y-2 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-emerald-300/50 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                  Paiement confirme
                </span>
                <span className="rounded-full border border-brand-300/50 bg-brand-500/12 px-2.5 py-1 text-[11px] font-semibold text-brand-100 light:border-brand-300 light:bg-brand-100 light:text-brand-700">
                  Billet confirme
                </span>
              </div>
              <h2 className="text-xl font-bold text-white light:text-slate-900">{selectedEventGroup.eventName}</h2>
              <p className="flex items-center gap-2 text-xs text-slate-300 light:text-slate-600">
                <CalendarDays className="h-4 w-4" />
                {selectedEventGroup.eventDateLabel} - {selectedEventGroup.eventTimeLabel}
              </p>
              <p className="flex items-center gap-2 text-xs text-slate-300 light:text-slate-600">
                <MapPin className="h-4 w-4" />
                {selectedEventGroup.eventLocation}
              </p>
            </div>
          </article>

          {groupedByType.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {groupedByType.map((entry) => (
                <article key={entry.name} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 light:border-slate-200 light:bg-white">
                  <h3 className="text-sm font-bold text-white light:text-slate-900">{entry.name}</h3>
                  <p className="mt-1 text-xs text-slate-300 light:text-slate-600">Quantite: {entry.quantity}</p>
                  <p className="text-xs text-slate-300 light:text-slate-600">Prix paye: {entry.totalLabel}</p>
                </article>
              ))}
            </div>
          ) : null}

          <div className="grid gap-3">
            {selectedEventTickets.map((ticket) => (
              <article key={ticket.id} className="rounded-2xl border border-white/10 bg-slate-900/65 p-4 light:border-slate-200 light:bg-white">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-emerald-300/50 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                    {ticket.paymentStatusLabel}
                  </span>
                  <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusBadgeClass(ticket.statusTone)}`}>
                    {ticket.statusLabel}
                  </span>
                </div>

                <div className="mt-3 grid gap-2 text-xs text-slate-300 light:text-slate-600 sm:grid-cols-2">
                  <p><span className="text-slate-400 light:text-slate-500">Type:</span> {ticket.ticketTypeName}</p>
                  <p><span className="text-slate-400 light:text-slate-500">Ref. billet:</span> {ticket.displayReference}</p>
                  <p><span className="text-slate-400 light:text-slate-500">Reservation:</span> No {ticket.bookingNumber}</p>
                  <p><span className="text-slate-400 light:text-slate-500">Code court:</span> {ticket.shortTicketCode}</p>
                  <p><span className="text-slate-400 light:text-slate-500">Detenteur:</span> {ticket.holderName}</p>
                  <p><span className="text-slate-400 light:text-slate-500">Date d'achat:</span> {ticket.purchaseDateLabel}</p>
                  <p><span className="text-slate-400 light:text-slate-500">Quantite:</span> {ticket.quantity}</p>
                  <p><span className="text-slate-400 light:text-slate-500">Prix paye:</span> {ticket.pricePaidLabel}</p>
                </div>

                <p className="mt-2 text-xs text-slate-400 light:text-slate-500">
                  Presentez ce QR code a l entree. Telechargement optionnel.
                </p>

                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => void handleShowForScan(ticket)}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-xs font-semibold text-white transition hover:bg-brand-500"
                  >
                    <QrCode className="h-4 w-4" />
                    Afficher le QR pour scan
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDownload(ticket)}
                    disabled={downloadingTicketId === ticket.id}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 light:border-slate-300 light:bg-white light:text-slate-700"
                  >
                    {downloadingTicketId === ticket.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    Telecharger
                  </button>
                  <button
                    type="button"
                    onClick={() => goToTicketDetails(ticket)}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
                  >
                    <Ticket className="h-4 w-4" />
                    Voir le billet
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => goToEventPage(selectedEventGroup.eventSlug)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
            >
              <ExternalLink className="h-4 w-4" />
              Voir l'evenement
            </button>
            <button
              type="button"
              onClick={goToTicketsList}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour a mes billets
            </button>
          </div>
        </section>
      ) : null}

      {route.view === 'ticket' && selectedTicket ? (
        <section className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <article className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-300/50 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                {selectedTicket.paymentStatusLabel}
              </span>
              <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusBadgeClass(selectedTicket.statusTone)}`}>
                {selectedTicket.statusLabel}
              </span>
            </div>

            <h2 className="mt-3 text-xl font-bold text-white light:text-slate-900">{selectedTicket.eventName}</h2>
            <p className="mt-1 text-sm text-slate-300 light:text-slate-600">{selectedTicket.ticketTypeName}</p>

            <div className="mt-4 grid gap-2 text-sm text-slate-300 light:text-slate-600 sm:grid-cols-2">
              <p><span className="text-slate-400 light:text-slate-500">Ref. billet:</span> {selectedTicket.displayReference}</p>
              <p><span className="text-slate-400 light:text-slate-500">Reservation:</span> No {selectedTicket.bookingNumber}</p>
              <p><span className="text-slate-400 light:text-slate-500">Date d'achat:</span> {selectedTicket.purchaseDateLabel}</p>
              <p><span className="text-slate-400 light:text-slate-500">Prix paye:</span> {selectedTicket.pricePaidLabel}</p>
              <p><span className="text-slate-400 light:text-slate-500">Detenteur:</span> {selectedTicket.holderName}</p>
              <p><span className="text-slate-400 light:text-slate-500">Quantite:</span> {selectedTicket.quantity}</p>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => void handleShowForScan(selectedTicket)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-xs font-semibold text-white transition hover:bg-brand-500"
              >
                <QrCode className="h-4 w-4" />
                Afficher le QR pour scan
              </button>
              <button
                type="button"
                onClick={() => void handleDownload(selectedTicket)}
                disabled={downloadingTicketId === selectedTicket.id}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 light:border-slate-300 light:bg-white light:text-slate-700"
              >
                {downloadingTicketId === selectedTicket.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                Telecharger
              </button>
              <button
                type="button"
                onClick={() => goToEventPage(selectedTicket.eventSlug)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
              >
                <ExternalLink className="h-4 w-4" />
                Voir l'evenement
              </button>
            </div>

            <p className="mt-4 text-sm text-slate-300 light:text-slate-600">{selectedTicket.trustMessage}</p>
            <p className="text-xs text-slate-400 light:text-slate-500">{selectedTicket.scanMessage} Telechargement optionnel.</p>
          </article>

          <aside className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <h3 className="text-base font-bold text-white light:text-slate-900">Actions rapides</h3>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() => void handleShowForScan(selectedTicket)}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-500"
              >
                <QrCode className="h-4 w-4" />
                Afficher le QR pour scan
              </button>
              <button
                type="button"
                onClick={() => goToEventTickets({ eventRef: selectedTicket.eventRef })}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour aux billets de cet evenement
              </button>
            </div>
          </aside>
        </section>
      ) : null}

      {scanTicket ? (
        <div className="fixed inset-0 z-[120] bg-slate-950/90 p-4 backdrop-blur-sm">
          <div className="mx-auto flex h-full w-full max-w-xl flex-col justify-center">
            <section className="rounded-3xl border border-white/10 bg-slate-900/95 p-5 shadow-premium light:border-slate-200 light:bg-white">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/50 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Billet valide
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-white light:text-slate-900">{scanTicket.eventName}</h3>
                  <p className="text-sm text-slate-300 light:text-slate-600">{scanTicket.ticketTypeName}</p>
                </div>

                <button
                  type="button"
                  onClick={closeScanMode}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
                >
                  Fermer
                </button>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white p-4">
                {loadingQrTicketId === scanTicket.id ? (
                  <div className="flex h-[280px] items-center justify-center text-slate-600">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : qrImageUrls[scanTicket.id] ? (
                  <img
                    src={qrImageUrls[scanTicket.id]}
                    alt="QR code billet"
                    className="mx-auto h-[280px] w-[280px] max-w-full object-contain"
                  />
                ) : (
                  <div className="flex h-[280px] items-center justify-center text-center text-sm text-slate-500">
                    QR code indisponible pour le moment.
                  </div>
                )}
              </div>

              <p className="mt-3 text-sm text-slate-200 light:text-slate-700">
                Presentez ce QR code a l entree. Aucun telechargement n est obligatoire.
              </p>
              <p className="text-xs text-slate-400 light:text-slate-500">
                Vos billets restent disponibles a tout moment dans votre espace.
              </p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => void handleDownload(scanTicket)}
                  disabled={downloadingTicketId === scanTicket.id}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 light:border-slate-300 light:bg-white light:text-slate-700"
                >
                  {downloadingTicketId === scanTicket.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  Telecharger (optionnel)
                </button>
                <button
                  type="button"
                  onClick={closeScanMode}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-500"
                >
                  Continuer
                </button>
              </div>
            </section>
          </div>
        </div>
      ) : null}

      {errorMessage ? (
        <section className="rounded-2xl border border-amber-300/35 bg-amber-500/12 p-3 text-xs text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
          {errorMessage}
        </section>
      ) : null}
    </main>
  );
}
