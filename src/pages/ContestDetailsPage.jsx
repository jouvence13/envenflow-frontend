import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Loader2,
  Search,
  Share2,
  Ticket,
  Users,
  Vote
} from 'lucide-react';
import { fetchPublicContestBySlug } from '../lib/accountClient';
import { contestStatusLabel, getContestCardImage } from '../lib/publicContentPresentation';
import { formatCompactNumber, formatDateTime, formatPriceXof } from '../lib/formatters';

function getSlugFromLocation() {
  const search = new URLSearchParams(window.location.search);
  return search.get('slug') || '';
}

function buildCandidatePath(contestSlug, candidateSlug) {
  const search = new URLSearchParams();
  search.set('contestSlug', contestSlug);
  search.set('candidateSlug', candidateSlug);
  return `/candidate-details?${search.toString()}`;
}

export default function ContestDetailsPage() {
  const [contest, setContest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;

    async function loadContest() {
      const slug = getSlugFromLocation();

      if (!slug) {
        setError('Aucun concours selectionne.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const payload = await fetchPublicContestBySlug(slug);

        if (!active) {
          return;
        }

        setContest(payload || null);
      } catch {
        if (!active) {
          return;
        }

        setError('Impossible de charger ce concours.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadContest();

    return () => {
      active = false;
    };
  }, []);

  const visibleCandidates = useMemo(() => {
    const candidates = Array.isArray(contest?.candidates) ? contest.candidates : [];
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return candidates;
    }

    return candidates.filter((candidate) => {
      const name = (candidate.name || '').toLowerCase();
      const slogan = (candidate.slogan || '').toLowerCase();
      return name.includes(normalized) || slogan.includes(normalized);
    });
  }, [contest, query]);

  const handleShare = async () => {
    const shareData = {
      title: contest?.title || 'Concours',
      text: contest?.subtitle || contest?.description || 'Concours public',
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

  const openCandidateDetails = (candidateSlug) => {
    if (!contest?.slug || !candidateSlug) {
      return;
    }

    window.location.href = buildCandidatePath(contest.slug, candidateSlug);
  };

  if (loading) {
    return (
      <main className="section-wrapper py-8">
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement du concours...
          </p>
        </section>
      </main>
    );
  }

  if (error || !contest) {
    return (
      <main className="section-wrapper py-8 space-y-4">
        <section className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-5 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {error || 'Concours introuvable.'}
        </section>
        <button
          type="button"
          onClick={() => (window.location.href = '/contests')}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:text-white light:border-slate-300 light:bg-white light:text-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux concours
        </button>
      </main>
    );
  }

  const cover = getContestCardImage(contest);
  const votePrice = Number(contest.votePrice || 0);

  return (
    <main className="section-wrapper py-8">
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white">
        <div className="relative h-[320px] sm:h-[380px]">
          <img src={cover} alt={contest.title} className="h-full w-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />

          <button
            type="button"
            onClick={() => (window.location.href = '/contests')}
            className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-slate-950/70 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-slate-950/70 text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
            aria-label="Partager"
          >
            <Share2 className="h-4.5 w-4.5" />
          </button>

          <div className="absolute bottom-5 left-5 right-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-300/40 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                {contestStatusLabel(contest.status)}
              </span>
              <span className="rounded-full border border-white/20 bg-slate-900/70 px-3 py-1 text-xs font-semibold text-slate-100 light:border-slate-300 light:bg-white/90 light:text-slate-700">
                {contest.category || 'Concours'}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{contest.title}</h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-200/90 sm:text-base">
              {contest.subtitle || contest.description || 'Concours public'}
            </p>
          </div>
        </div>

        <div className="grid gap-3 border-t border-white/10 bg-slate-900/50 p-4 sm:grid-cols-2 lg:grid-cols-4 light:border-slate-200 light:bg-slate-50">
          <article className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-white">
            <p className="text-xs text-slate-400 light:text-slate-500">Candidats</p>
            <p className="mt-1 text-lg font-bold text-white light:text-slate-900">{(contest.candidates || []).length}</p>
          </article>
          <article className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-white">
            <p className="text-xs text-slate-400 light:text-slate-500">Prix du vote</p>
            <p className="mt-1 text-lg font-bold text-white light:text-slate-900">{formatPriceXof(votePrice)}</p>
          </article>
          <article className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-white">
            <p className="text-xs text-slate-400 light:text-slate-500">Ouverture votes</p>
            <p className="mt-1 text-sm font-bold text-white light:text-slate-900">{formatDateTime(contest.votesStart)}</p>
          </article>
          <article className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-white">
            <p className="text-xs text-slate-400 light:text-slate-500">Fin votes</p>
            <p className="mt-1 text-sm font-bold text-white light:text-slate-900">{formatDateTime(contest.votesEnd)}</p>
          </article>
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_320px]">
        <section className="space-y-4">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Rechercher un candidat..."
              className="h-10 w-full rounded-xl border border-white/10 bg-slate-900/65 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
            />
          </label>

          {visibleCandidates.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleCandidates.map((candidate) => (
                <article
                  key={candidate.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openCandidateDetails(candidate.slug)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openCandidateDetails(candidate.slug);
                    }
                  }}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-slate-900/65 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-premium light:border-slate-200 light:bg-white"
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={candidate.imageUrl || cover}
                      alt={candidate.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  <div className="space-y-3 p-4">
                    <h3 className="text-base font-bold text-white light:text-slate-900">{candidate.name}</h3>
                    <p className="line-clamp-2 text-xs text-slate-400 light:text-slate-500">{candidate.slogan || 'Candidat du concours'}</p>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        openCandidateDetails(candidate.slug);
                      }}
                      className="inline-flex h-9 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500"
                    >
                      Voir profil
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
              Aucun candidat public pour ce concours.
            </article>
          )}
        </section>

        <aside className="xl:sticky xl:top-24 xl:h-fit">
          <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">Infos concours</h2>
            <div className="mt-4 space-y-2 text-sm text-slate-300 light:text-slate-600">
              <p className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" /> Debut: {formatDateTime(contest.startAt)}</p>
              <p className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" /> Fin: {formatDateTime(contest.endAt)}</p>
              <p className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4" /> Votes: {formatDateTime(contest.votesStart)} {'->'} {formatDateTime(contest.votesEnd)}</p>
              <p className="inline-flex items-center gap-2"><Users className="h-4 w-4" /> Candidats: {(contest.candidates || []).length}</p>
              <p className="inline-flex items-center gap-2"><Vote className="h-4 w-4" /> Max votes/compte: {contest.maxVotesPerAccount || 'Non limite'}</p>
              <p className="inline-flex items-center gap-2"><Ticket className="h-4 w-4" /> Prix: {formatPriceXof(votePrice)}</p>
            </div>

            <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.04] p-3 text-xs text-slate-400 light:border-slate-200 light:bg-slate-50 light:text-slate-500">
              Votes comptabilises: {formatCompactNumber(contest?._count?.votes || 0)}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
