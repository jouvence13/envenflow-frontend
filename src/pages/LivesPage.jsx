import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Loader2,
  Radio,
  Share2,
  Ticket,
  Users
} from 'lucide-react';
import { fetchPublicLiveBySlug, joinLiveEvent, listPublicLives } from '../lib/accountClient';
import { formatDateTime, formatPriceXof } from '../lib/formatters';
import { getLiveCover, liveStatusLabel } from '../lib/publicContentPresentation';

function getSlugFromLocation() {
  const search = new URLSearchParams(window.location.search);
  return search.get('slug') || '';
}

function setSlugInLocation(slug) {
  if (!slug) {
    return;
  }

  const search = new URLSearchParams(window.location.search);
  search.set('slug', slug);
  const nextPath = `/lives?${search.toString()}`;
  window.history.replaceState({}, '', nextPath);
}

export default function LivesPage() {
  const [lives, setLives] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [selectedLive, setSelectedLive] = useState(null);
  const [selectedTicketTypeId, setSelectedTicketTypeId] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingLive, setLoadingLive] = useState(false);
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinFeedback, setJoinFeedback] = useState('');

  useEffect(() => {
    let active = true;

    async function loadLives() {
      setLoadingList(true);
      setError('');

      try {
        const payload = await listPublicLives({ page: 1, limit: 100 });
        const rows = Array.isArray(payload?.data) ? payload.data : [];

        if (!active) {
          return;
        }

        setLives(rows);

        const slugFromUrl = getSlugFromLocation();
        const defaultSlug = rows[0]?.slug || '';
        const nextSlug = slugFromUrl || defaultSlug;

        setSelectedSlug(nextSlug);
        if (nextSlug) {
          setSlugInLocation(nextSlug);
        }
      } catch {
        if (!active) {
          return;
        }

        setError('Impossible de charger les lives publics.');
      } finally {
        if (active) {
          setLoadingList(false);
        }
      }
    }

    void loadLives();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadLiveDetails() {
      if (!selectedSlug) {
        setSelectedLive(null);
        setSelectedTicketTypeId('');
        return;
      }

      setLoadingLive(true);
      setError('');
      setJoinFeedback('');

      try {
        const payload = await fetchPublicLiveBySlug(selectedSlug);

        if (!active) {
          return;
        }

        setSelectedLive(payload || null);

        const ticketTypes = Array.isArray(payload?.ticketTypes) ? payload.ticketTypes : [];
        setSelectedTicketTypeId(ticketTypes[0]?.id || '');
      } catch {
        if (!active) {
          return;
        }

        setError('Impossible de charger ce live.');
        setSelectedLive(null);
        setSelectedTicketTypeId('');
      } finally {
        if (active) {
          setLoadingLive(false);
        }
      }
    }

    void loadLiveDetails();

    return () => {
      active = false;
    };
  }, [selectedSlug]);

  const selectedTicket = useMemo(() => {
    const rows = Array.isArray(selectedLive?.ticketTypes) ? selectedLive.ticketTypes : [];
    return rows.find((item) => item.id === selectedTicketTypeId) || rows[0] || null;
  }, [selectedLive, selectedTicketTypeId]);

  const canJoin = Boolean(selectedLive && ['UPCOMING', 'LIVE'].includes(selectedLive.status));

  const handleSelectLive = (slug) => {
    if (!slug) {
      return;
    }

    setSelectedSlug(slug);
    setSlugInLocation(slug);
  };

  const handleShare = async () => {
    const shareData = {
      title: selectedLive?.title || 'Live',
      text: selectedLive?.description || 'Live public',
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard fallback is optional.
    }
  };

  const handleJoinLive = async () => {
    if (!selectedLive || !canJoin) {
      return;
    }

    setJoining(true);
    setJoinFeedback('');

    try {
      const result = await joinLiveEvent(selectedLive.id, selectedTicket?.id || undefined);

      if (result?.streamUrl) {
        window.open(result.streamUrl, '_blank', 'noopener,noreferrer');
      }

      setJoinFeedback(result?.streamUrl
        ? 'Acces live autorise. Le stream a ete ouvert dans un nouvel onglet.'
        : 'Acces live autorise, mais aucun streamUrl public n est configure.');
    } catch {
      setJoinFeedback('Impossible de rejoindre ce live (acces payant ou permissions insuffisantes).');
    } finally {
      setJoining(false);
    }
  };

  return (
    <main className="section-wrapper py-8 space-y-6">
      <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 light:border-slate-300 light:bg-slate-50 light:text-slate-700">
            <Radio className="h-3.5 w-3.5" />
            Lives publics
          </span>
          <h1 className="mt-4 text-3xl font-bold text-white light:text-slate-900 sm:text-4xl">Lives en direct et a venir</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm muted-text sm:text-base">
            Cette page charge uniquement les lives reels publies par les organisateurs.
          </p>
        </div>
      </section>

      {error ? (
        <section className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-4 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {error}
        </section>
      ) : null}

      {loadingList ? (
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement des lives...
          </p>
        </section>
      ) : null}

      {!loadingList && !lives.length ? (
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          Aucun live public disponible pour le moment.
        </section>
      ) : null}

      {!loadingList && lives.length ? (
        <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
          <aside className="space-y-3">
            {lives.map((live) => {
              const active = live.slug === selectedSlug;

              return (
                <button
                  key={live.id}
                  type="button"
                  onClick={() => handleSelectLive(live.slug)}
                  className={`w-full rounded-2xl border p-3 text-left transition ${
                    active
                      ? 'border-brand-300/55 bg-brand-500/16'
                      : 'border-white/10 bg-slate-900/60 hover:border-white/25 light:border-slate-200 light:bg-white'
                  }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400 light:text-slate-500">
                    {liveStatusLabel(live.status)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white light:text-slate-900">{live.title}</p>
                  <p className="mt-1 text-xs text-slate-400 light:text-slate-500">{formatDateTime(live.startAt)}</p>
                </button>
              );
            })}
          </aside>

          <section className="space-y-4">
            {loadingLive ? (
              <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
                <p className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Chargement du live selectionne...
                </p>
              </article>
            ) : null}

            {!loadingLive && selectedLive ? (
              <>
                <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-soft light:border-slate-200 light:bg-white">
                  <div className="relative h-[340px] sm:h-[400px]">
                    <img src={getLiveCover(selectedLive)} alt={selectedLive.title} className="h-full w-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

                    <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => (window.location.href = '/events')}
                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-slate-950/70 px-3 text-sm font-semibold text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Back
                      </button>

                      <button
                        type="button"
                        onClick={handleShare}
                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-slate-950/70 px-3 text-sm font-semibold text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
                      >
                        <Share2 className="h-4 w-4" />
                        Share
                      </button>
                    </div>

                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="inline-flex items-center gap-2 rounded-full border border-rose-300/40 bg-rose-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-rose-100">
                        <Radio className="h-3.5 w-3.5" />
                        {liveStatusLabel(selectedLive.status)}
                      </p>

                      <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{selectedLive.title}</h1>

                      <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-100">
                        <p className="rounded-full border border-white/20 bg-slate-950/65 px-3 py-1">{formatDateTime(selectedLive.startAt)}</p>
                        <p className="rounded-full border border-white/20 bg-slate-950/65 px-3 py-1">Fin: {formatDateTime(selectedLive.endAt)}</p>
                      </div>
                    </div>
                  </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
                  <section className="space-y-4">
                    <article className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-soft light:border-slate-200 light:bg-white">
                      <h2 className="text-xl font-bold text-white light:text-slate-900">A propos de ce live</h2>
                      <p className="mt-2 text-sm leading-7 muted-text">
                        {selectedLive.description || 'Aucune description publique pour ce live.'}
                      </p>
                    </article>

                    <article className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-soft light:border-slate-200 light:bg-white">
                      <h2 className="text-xl font-bold text-white light:text-slate-900">Informations</h2>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
                          <CalendarDays className="mb-1 h-4 w-4 text-violet-300 light:text-violet-600" />
                          Debut: {formatDateTime(selectedLive.startAt)}
                        </p>
                        <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
                          <Clock3 className="mb-1 h-4 w-4 text-violet-300 light:text-violet-600" />
                          Fin: {formatDateTime(selectedLive.endAt)}
                        </p>
                        <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
                          <Users className="mb-1 h-4 w-4 text-violet-300 light:text-violet-600" />
                          Organisateur: {selectedLive.organization?.name || 'Organisation'}
                        </p>
                        <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
                          <Ticket className="mb-1 h-4 w-4 text-violet-300 light:text-violet-600" />
                          Type: {selectedLive.isPaid ? 'Payant' : 'Gratuit'}
                        </p>
                      </div>
                    </article>
                  </section>

                  <aside className="xl:sticky xl:top-24 xl:h-fit">
                    <section className="rounded-3xl border border-violet-300/25 bg-slate-900/75 p-5 shadow-premium light:border-slate-200 light:bg-white">
                      <h2 className="text-xl font-bold text-white light:text-slate-900">Acces live</h2>

                      <article className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
                        {selectedTicket ? (
                          <>
                            <p className="text-sm font-semibold text-white light:text-slate-900">{selectedTicket.name}</p>
                            <p className="mt-2 text-lg font-bold text-cyan-200 light:text-cyan-700">
                              {formatPriceXof(Number(selectedTicket.price || 0))}
                            </p>
                            <p className="mt-1 text-xs text-slate-400 light:text-slate-500">
                              Stock: {selectedTicket.stock == null ? 'Illimite' : selectedTicket.stock}
                            </p>
                          </>
                        ) : (
                          <p className="text-sm text-slate-300 light:text-slate-600">Aucun ticket public pour ce live.</p>
                        )}

                        <button
                          type="button"
                          onClick={handleJoinLive}
                          disabled={!canJoin || joining}
                          className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {joining ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}
                          {joining ? 'Connexion...' : 'Rejoindre le live'}
                        </button>
                      </article>

                      {joinFeedback ? (
                        <article className="mt-4 rounded-2xl border border-emerald-300/35 bg-emerald-500/12 p-4 text-sm text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                          <p className="inline-flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4" />
                            {joinFeedback}
                          </p>
                        </article>
                      ) : null}
                    </section>
                  </aside>
                </div>
              </>
            ) : null}
          </section>
        </div>
      ) : null}
    </main>
  );
}
