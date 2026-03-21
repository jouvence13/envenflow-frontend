import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Download,
  Info,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Ticket,
  UserRound
} from 'lucide-react';
import {
  downloadEventTicketPdf,
  fetchMyEventTickets,
  fetchPublicEventBySlug,
  purchaseEventTicket
} from '../lib/accountClient';
import {
  getRemainingTicketCount,
  isTicketSaleWindowOpen
} from '../lib/eventTicketPurchase';
import {
  formatEventDateLabel,
  formatEventPriceLabel,
  formatEventTimeLabel,
  resolveEventImage
} from '../lib/eventPresentation';
import {
  mapTicketForDisplay
} from '../lib/ticketPresentation';

function getSlugFromLocation() {
  const search = new URLSearchParams(window.location.search);
  return search.get('slug') || '';
}

function isValidSlug(value) {
  const slug = String(value || '').trim();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug);
}

function getOrganizerName(organization) {
  const firstName = organization?.owner?.profile?.firstName || '';
  const lastName = organization?.owner?.profile?.lastName || '';
  const fullName = `${firstName} ${lastName}`.trim();

  return fullName || organization?.name || 'Organisation';
}

function formatMoney(value, currency = 'XOF') {
  const amount = Number(value || 0);

  if (!Number.isFinite(amount)) {
    return 'Tarif indisponible';
  }

  return `${new Intl.NumberFormat('fr-FR').format(amount)} ${currency}`;
}

function getTicketAvailabilityLabel(ticketType) {
  const startsAt = ticketType?.salesStartAt ? new Date(ticketType.salesStartAt) : null;
  const endsAt = ticketType?.salesEndAt ? new Date(ticketType.salesEndAt) : null;
  const now = new Date();

  if (startsAt && now < startsAt) {
    return `Ouverture le ${startsAt.toLocaleDateString('fr-FR')}`;
  }

  if (endsAt && now > endsAt) {
    return 'Vente terminee';
  }

  return 'Vente ouverte';
}

export default function EventDetailsPage() {
  const [eventData, setEventData] = useState(null);
  const [resolvedSlug, setResolvedSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorType, setErrorType] = useState('');
  const [myTickets, setMyTickets] = useState([]);
  const [loadingMyTickets, setLoadingMyTickets] = useState(false);
  const [purchaseMessage, setPurchaseMessage] = useState('');
  const [purchaseErrorMessage, setPurchaseErrorMessage] = useState('');
  const [purchasing, setPurchasing] = useState(false);
  const [downloadingTicketId, setDownloadingTicketId] = useState('');
  const [beneficiaryForm, setBeneficiaryForm] = useState({
    beneficiaryName: '',
    beneficiaryEmail: ''
  });
  // Quantity tracking by ticket type ID: { [ticketTypeId]: quantity }
  const [quantities, setQuantities] = useState({});

  useEffect(() => {
    let active = true;

    async function loadEvent() {
      const slug = getSlugFromLocation().trim();
      setResolvedSlug(slug);
      console.log('slug :', slug);

      if (!slug) {
        setEventData(null);
        setErrorType('invalid-slug');
        setErrorMessage('Slug invalide');
        setLoading(false);
        return;
      }

      if (!isValidSlug(slug)) {
        setEventData(null);
        setErrorType('invalid-slug');
        setErrorMessage('Slug invalide');
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMessage('');
      setErrorType('');

      try {
        const payload = await fetchPublicEventBySlug(slug);
        console.log('event trouve :', payload || null);

        if (!active) {
          return;
        }

        if (!payload) {
          setEventData(null);
          setErrorType('not-found');
          setErrorMessage('Evenement introuvable');
          return;
        }

        setEventData(payload || null);
      } catch (error) {
        console.log('event trouve :', null);

        if (!active) {
          return;
        }

        const statusCode = typeof error?.status === 'number' ? error.status : 0;

        if (statusCode === 404) {
          setEventData(null);
          setErrorType('not-found');
          setErrorMessage('Evenement introuvable');
          return;
        }

        setEventData(null);
        setErrorType('load-error');
        setErrorMessage('Impossible de charger cet evenement.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadEvent();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadMyTickets() {
      if (!eventData?.id) {
        setMyTickets([]);
        return;
      }

      setLoadingMyTickets(true);

      try {
        const rows = await fetchMyEventTickets(eventData.id);

        if (!active) {
          return;
        }

        setMyTickets(rows);
      } catch {
        if (active) {
          setMyTickets([]);
        }
      } finally {
        if (active) {
          setLoadingMyTickets(false);
        }
      }
    }

    void loadMyTickets();

    return () => {
      active = false;
    };
  }, [eventData?.id]);

  async function handleBuyAllTickets() {
    if (!eventData?.id) {
      return;
    }

    const ticketTypes = Array.isArray(eventData.ticketTypes) ? eventData.ticketTypes : [];
    const selectedTickets = ticketTypes.filter((tt) => (quantities[tt.id] || 0) > 0);

    if (!selectedTickets.length) {
      setPurchaseErrorMessage('Veuillez selectionner au moins un billet.');
      return;
    }

    // Validate all selections can be purchased
    for (const ticketType of selectedTickets) {
      const remainingCount = getRemainingTicketCount(ticketType);
      const quantity = quantities[ticketType.id] || 0;

      if (quantity > remainingCount) {
        setPurchaseErrorMessage(`Quantite insuffisante pour ${ticketType.name} (${quantity} demande, ${remainingCount} disponible).`);
        return;
      }

      if (!isTicketSaleWindowOpen(ticketType)) {
        setPurchaseErrorMessage(`La vente n'est pas ouverte pour ${ticketType.name}.`);
        return;
      }
    }

    setPurchaseErrorMessage('');
    setPurchaseMessage('');
    setPurchasing(true);

    try {
      const createdTickets = [];

      // Purchase each selected ticket type with requested quantity
      for (const ticketType of selectedTickets) {
        const quantity = quantities[ticketType.id] || 0;

        const payload = await purchaseEventTicket(eventData.id, {
          eventTicketTypeId: ticketType.id,
          quantity,
          beneficiaryName: beneficiaryForm.beneficiaryName.trim() || undefined,
          beneficiaryEmail: beneficiaryForm.beneficiaryEmail.trim() || undefined
        });

        if (Array.isArray(payload?.tickets)) {
          createdTickets.push(...payload.tickets);
        } else if (payload?.ticket) {
          createdTickets.push(payload.ticket);
        }
      }

      // Update my tickets list
      if (createdTickets.length) {
        setMyTickets((previous) => [
          ...createdTickets,
          ...previous.filter((row) => !createdTickets.some((ct) => ct.id === row.id))
        ]);
      }

      // Update event data with new sold counts
      setEventData((previous) => {
        if (!previous || !Array.isArray(previous.ticketTypes)) {
          return previous;
        }

        return {
          ...previous,
          ticketTypes: previous.ticketTypes.map((tt) => {
            const qty = quantities[tt.id] || 0;
            return qty > 0
              ? {
                  ...tt,
                  sold: Number(tt.sold || 0) + qty
                }
              : tt;
          })
        };
      });

      // Reset quantities and show success message
      setQuantities({});
      const totalTickets = createdTickets.length;
      setPurchaseMessage(
        `${totalTickets} billet${totalTickets > 1 ? 's' : ''} acheté${totalTickets > 1 ? 's' : ''} avec succes. Vos QR code${totalTickets > 1 ? 's' : ''} ${totalTickets > 1 ? 'sont' : 'est'} disponible${totalTickets > 1 ? 's' : ''} ci-dessous.`
      );
    } catch (error) {
      const message =
        typeof error?.message === 'string' && error.message.trim()
          ? error.message
          : 'Impossible de finaliser cet achat pour le moment.';

      setPurchaseErrorMessage(message);
    } finally {
      setPurchasing(false);
    }
  }

  function handleQuantityChange(ticketTypeId, newQuantity) {
    const quantity = Math.max(0, Math.min(newQuantity, 20));

    setQuantities((previous) => ({
      ...previous,
      [ticketTypeId]: quantity === 0 ? undefined : quantity
    }));
  }

  async function handleDownloadTicketPdf(ticketId) {
    const normalizedTicketId = typeof ticketId === 'string' ? ticketId.trim() : '';

    if (!normalizedTicketId) {
      return;
    }

    setDownloadingTicketId(normalizedTicketId);

    try {
      const { blob, filename } = await downloadEventTicketPdf(normalizedTicketId);
      const downloadUrl = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');

      anchor.href = downloadUrl;
      anchor.download = filename || `billet-${normalizedTicketId}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      const message =
        typeof error?.message === 'string' && error.message.trim()
          ? error.message
          : 'Impossible de telecharger ce billet en PDF pour le moment.';

      setPurchaseErrorMessage(message);
    } finally {
      setDownloadingTicketId('');
    }
  }

  function handleOpenTicketForScan(ticket) {
    if (!ticket?.eventRef || !ticket?.ticketRef) {
      return;
    }

    window.location.href = `/tickets/${encodeURIComponent(ticket.eventRef)}/${encodeURIComponent(ticket.ticketRef)}`;
  }

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    window.location.href = '/events';
  };

  const image = useMemo(() => resolveEventImage(eventData, 0), [eventData]);
  const galleryImages = useMemo(() => {
    const images = Array.isArray(eventData?.media)
      ? eventData.media.map((item) => item?.url).filter(Boolean)
      : [];

    if (image && !images.length) {
      return [image];
    }

    return images;
  }, [eventData, image]);
  const displayMyTickets = useMemo(
    () => (Array.isArray(myTickets) ? myTickets.map(mapTicketForDisplay) : []),
    [myTickets]
  );

  if (loading) {
    return (
      <main className="section-wrapper py-12">
        <section className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-300 shadow-soft light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement...
          </p>
        </section>
      </main>
    );
  }

  if (errorMessage || !eventData) {
    const heading =
      errorType === 'invalid-slug'
        ? 'Slug invalide'
        : errorType === 'not-found'
          ? 'Evenement introuvable'
          : 'Impossible de charger l evenement';

    const description =
      errorType === 'invalid-slug'
        ? 'Le lien de cet evenement est invalide. Verifiez le slug dans l URL puis reessayez.'
        : errorType === 'not-found'
          ? "Cet evenement n'existe pas ou a ete supprime."
          : 'Une erreur technique empeche le chargement de la fiche evenement pour le moment.';

    return (
      <main className="section-wrapper py-12">
        <section className="mx-auto max-w-2xl rounded-3xl border border-rose-300/35 bg-rose-500/12 p-6 text-center text-sm text-rose-100 shadow-soft light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          <h1 className="text-2xl font-bold">{heading}</h1>
          <p className="mt-2">{description}</p>
          {resolvedSlug ? <p className="mt-1 text-xs opacity-80">Slug: {resolvedSlug}</p> : null}

          {errorType === 'load-error' && errorMessage ? (
            <p className="mt-2 text-xs opacity-80">{errorMessage}</p>
          ) : null}

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:text-white light:border-slate-300 light:bg-white light:text-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour aux evenements
            </button>
          </div>
        </section>
      </main>
    );
  }

  const organizerName = getOrganizerName(eventData.organization);
  const organizerEmail = eventData.organization?.owner?.email || '';
  const organizerPhone = eventData.organization?.owner?.phone || '';
  const ticketTypes = Array.isArray(eventData.ticketTypes) ? eventData.ticketTypes : [];
  const hasSelectedTickets = Object.values(quantities).some((q) => Number(q || 0) > 0);
  const totalSelectedTickets = Object.values(quantities).reduce(
    (sum, q) => sum + Number(q || 0),
    0
  );
  const totalSelectedAmount = Object.entries(quantities).reduce((total, [ticketTypeId, qty]) => {
    const ticketType = ticketTypes.find((tt) => tt.id === ticketTypeId);
    return total + (Number(ticketType?.price || 0) * Number(qty || 0));
  }, 0);

  return (
    <main className="section-wrapper py-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white">
            <div className="relative h-[280px] sm:h-[340px]">
              <img
                src={image}
                alt={eventData?.title || 'Evenement'}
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
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              <h1 className="text-3xl font-bold text-white light:text-slate-900">{eventData?.title || 'Evenement'}</h1>

              <div className="grid gap-2.5 text-sm text-slate-300 light:text-slate-600 sm:grid-cols-2">
                <p className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-brand-300 light:text-brand-600" />
                  {formatEventDateLabel(eventData?.startAt, 'fr-FR')}
                </p>
                <p className="flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-brand-300 light:text-brand-600" />
                  {formatEventTimeLabel(eventData?.startAt, eventData?.endAt, 'fr-FR') || 'Horaire a confirmer'}
                </p>
                <p className="flex items-center gap-2 sm:col-span-2">
                  <MapPin className="h-4 w-4 text-brand-300 light:text-brand-600" />
                  {eventData?.location || 'Lieu a confirmer'}
                </p>
              </div>

              <p className="text-sm muted-text">{eventData?.shortDescription || 'Details a venir.'}</p>
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white sm:p-6">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">A propos de l'evenement</h2>
            <p className="mt-3 text-sm leading-7 muted-text">
              {eventData?.description || eventData?.shortDescription || 'La description detaillee sera ajoutee prochainement.'}
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">Galerie</h2>
            {galleryImages.length ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {galleryImages.map((galleryImage, index) => (
                  <article
                    key={`${galleryImage}-${index}`}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white"
                  >
                    <img
                      src={galleryImage}
                      alt={`Galerie ${index + 1}`}
                      className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm muted-text">Aucun media public pour cet evenement.</p>
            )}
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white sm:p-6">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">Organisateur</h2>
            <article className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/20 text-brand-100 light:bg-brand-100 light:text-brand-700">
                  <UserRound className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white light:text-slate-900">{organizerName}</h3>
                  <p className="mt-1 text-xs text-slate-400 light:text-slate-500">{eventData.organization?.name || 'Organisation evenement'}</p>
                  {organizerEmail ? (
                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-300 light:text-slate-600">
                      <Mail className="h-4 w-4 text-brand-300 light:text-brand-600" />
                      {organizerEmail}
                    </p>
                  ) : null}
                  {organizerPhone ? (
                    <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-300 light:text-slate-600">
                      <Phone className="h-4 w-4 text-brand-300 light:text-brand-600" />
                      {organizerPhone}
                    </p>
                  ) : null}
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

            <div className="space-y-2.5">
              <p className="text-xs text-slate-300 light:text-slate-600">
                Selectionnez un type de billet puis validez l'achat. Le ticket et son QR code sont crees en base en temps reel.
              </p>
              <input
                value={beneficiaryForm.beneficiaryName}
                onChange={(event) =>
                  setBeneficiaryForm((previous) => ({
                    ...previous,
                    beneficiaryName: event.target.value
                  }))
                }
                placeholder="Nom du beneficiaire (optionnel)"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <input
                value={beneficiaryForm.beneficiaryEmail}
                onChange={(event) =>
                  setBeneficiaryForm((previous) => ({
                    ...previous,
                    beneficiaryEmail: event.target.value
                  }))
                }
                placeholder="Email du beneficiaire (optionnel)"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
            </div>

            {purchaseErrorMessage ? (
              <div className="mt-3 rounded-2xl border border-rose-300/35 bg-rose-500/12 p-3 text-xs text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
                {purchaseErrorMessage}
              </div>
            ) : null}

            {purchaseMessage ? (
              <div className="mt-3 rounded-2xl border border-emerald-300/35 bg-emerald-500/12 p-3 text-xs text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                {purchaseMessage}
              </div>
            ) : null}

            <div className="mt-4 space-y-3">
              {ticketTypes.length ? (
                <>
                  {ticketTypes.map((ticketType) => {
                    const remainingCount = getRemainingTicketCount(ticketType);
                    const saleWindowOpen = isTicketSaleWindowOpen(ticketType);
                    const selectedQuantity = quantities[ticketType.id] || 0;
                    const subtotal = selectedQuantity * (ticketType.price || 0);

                    return (
                      <article key={ticketType.id} className="rounded-2xl border border-white/8 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-sm font-bold text-white light:text-slate-900">{ticketType.name}</h4>
                              <span className="rounded-full bg-slate-900/75 px-2 py-1 text-[10px] font-semibold text-slate-200 light:bg-slate-100 light:text-slate-600">
                                {getTicketAvailabilityLabel(ticketType)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-semibold text-brand-300 light:text-brand-700">
                              {formatMoney(ticketType.price, ticketType.currency)}
                            </p>
                            {ticketType.description ? (
                              <p className="mt-2 text-xs text-slate-300 light:text-slate-600">{ticketType.description}</p>
                            ) : null}
                            <div className="mt-2 flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
                              <span className="rounded-full bg-slate-900/75 px-2 py-1 light:bg-slate-100">
                                {remainingCount} disponibles
                              </span>
                              {ticketType.maxPerUser ? (
                                <span className="rounded-full bg-slate-900/75 px-2 py-1 light:bg-slate-100">
                                  Max {ticketType.maxPerUser}/pers.
                                </span>
                              ) : null}
                            </div>
                            {!saleWindowOpen ? (
                              <p className="mt-2 text-[11px] text-amber-200 light:text-amber-700">
                                Vente non ouverte pour ce billet.
                              </p>
                            ) : null}
                          </div>
                        </div>

                        {saleWindowOpen && remainingCount > 0 ? (
                          <div className="mt-4 flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(ticketType.id, selectedQuantity - 1)}
                              disabled={selectedQuantity === 0 || purchasing}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-slate-950/60 text-white transition disabled:opacity-50 disabled:cursor-not-allowed hover:border-white/25 light:border-slate-300 light:bg-white light:text-slate-800"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min="0"
                              max="20"
                              value={selectedQuantity || ''}
                              onChange={(e) => handleQuantityChange(ticketType.id, parseInt(e.target.value, 10) || 0)}
                              disabled={purchasing}
                              className="h-9 w-16 rounded-lg border border-white/10 bg-slate-950/60 text-center text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800 disabled:opacity-50"
                            />
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(ticketType.id, selectedQuantity + 1)}
                              disabled={selectedQuantity >= remainingCount || selectedQuantity >= 20 || purchasing}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-slate-950/60 text-white transition disabled:opacity-50 disabled:cursor-not-allowed hover:border-white/25 light:border-slate-300 light:bg-white light:text-slate-800"
                            >
                              +
                            </button>
                            {selectedQuantity > 0 ? (
                              <span className="flex-1 text-right text-xs font-semibold text-brand-300 light:text-brand-700">
                                {formatMoney(subtotal, ticketType.currency)}
                              </span>
                            ) : null}
                          </div>
                        ) : null}
                      </article>
                    );
                  })}

                  {/* Purchase Summary */}
                  {hasSelectedTickets ? (
                    <div className="mt-4 rounded-2xl border border-brand-500/50 bg-brand-500/10 p-4 light:border-brand-300 light:bg-brand-50">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-300 light:text-slate-600">Total billets</span>
                          <span className="font-semibold text-white light:text-slate-900">
                            {totalSelectedTickets}
                          </span>
                        </div>
                        <div className="border-t border-white/10 light:border-slate-200" />
                        <div className="flex items-center justify-between text-sm font-semibold">
                          <span className="text-brand-200 light:text-brand-700">Montant total</span>
                          <span className="text-lg text-brand-300 light:text-brand-700">
                            {formatMoney(totalSelectedAmount, 'XOF')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="rounded-2xl border border-amber-300/35 bg-amber-500/12 p-4 text-sm text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
                  <p className="font-semibold">Billetterie non active</p>
                  <p className="mt-1 text-xs">
                    Aucun type de billet public n'est actif pour cet evenement.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 light:border-slate-200 light:bg-slate-50">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white light:text-slate-900">Mes billets achetes</h3>
                <button
                  type="button"
                  onClick={() => {
                    window.location.href = '/tickets';
                  }}
                  className="inline-flex h-8 items-center rounded-lg border border-white/10 bg-white/5 px-2.5 text-[11px] font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
                >
                  Voir mes billets
                </button>
              </div>

              {loadingMyTickets ? (
                <p className="mt-2 inline-flex items-center gap-2 text-xs text-slate-300 light:text-slate-600">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Chargement de vos billets...
                </p>
              ) : displayMyTickets.length ? (
                <div className="mt-2 max-h-56 space-y-2 overflow-y-auto">
                  {displayMyTickets.map((ticket) => (
                    <article key={ticket.id} className="rounded-xl border border-white/10 bg-slate-950/45 p-3 light:border-slate-200 light:bg-white">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="rounded-full border border-emerald-300/50 bg-emerald-500/12 px-2 py-1 font-semibold text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                          {ticket.paymentStatusLabel}
                        </span>
                        <span className="rounded-full border border-brand-300/50 bg-brand-500/12 px-2 py-1 font-semibold text-brand-100 light:border-brand-300 light:bg-brand-100 light:text-brand-700">
                          {ticket.statusLabel}
                        </span>
                      </div>

                      <p className="mt-2 text-xs font-semibold text-white light:text-slate-900">
                        {ticket.ticketTypeName}
                      </p>

                      <div className="mt-1 grid gap-1 text-[11px] text-slate-300 light:text-slate-600">
                        <p>Ref. billet: {ticket.displayReference}</p>
                        <p>Reservation no {ticket.bookingNumber}</p>
                        <p>Detenteur: {ticket.holderName}</p>
                        <p>Date d'achat: {ticket.purchaseDateLabel}</p>
                        <p>Prix paye: {ticket.pricePaidLabel}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenTicketForScan(ticket)}
                        className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-600 px-2.5 text-[11px] font-semibold text-white transition hover:bg-brand-500"
                      >
                        Afficher le QR pour scan
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDownloadTicketPdf(ticket.id)}
                        disabled={downloadingTicketId === ticket.id}
                        className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 text-[11px] font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 light:border-slate-300 light:bg-white light:text-slate-700"
                      >
                        {downloadingTicketId === ticket.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        Telecharger le billet (PDF)
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-300 light:text-slate-600">
                  Aucun billet achete pour cet evenement.
                </p>
              )}
            </div>

            <p className="mt-3 flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
              <Info className="h-4 w-4" />
              Presentez simplement ce billet a l entree. Le QR code peut etre scanne depuis cette page ou via l espace Mes billets.
            </p>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => void handleBuyAllTickets()}
                disabled={purchasing || !hasSelectedTickets || !ticketTypes.length}
                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {purchasing ? 'Achat en cours...' : 'Achetez'}
              </button>
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
              >
                Retour aux evenements
              </button>
              {organizerEmail ? (
                <a
                  href={`mailto:${organizerEmail}`}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
                >
                  Contacter l'organisateur
                </a>
              ) : null}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
