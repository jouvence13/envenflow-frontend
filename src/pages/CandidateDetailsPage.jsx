import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Facebook,
  Globe,
  Instagram,
  Loader2,
  Share2,
  Trophy,
  Vote
} from 'lucide-react';
import { fetchPublicContestBySlug } from '../lib/accountClient';
import { contestStatusLabel, getContestCardImage } from '../lib/publicContentPresentation';
import { formatPriceXof } from '../lib/formatters';

function getParams() {
  const search = new URLSearchParams(window.location.search);
  return {
    contestSlug: search.get('contestSlug') || '',
    candidateSlug: search.get('candidateSlug') || ''
  };
}

function safeSocialLink(socialLinks, key) {
  if (!socialLinks || typeof socialLinks !== 'object') {
    return '';
  }

  const value = socialLinks[key];
  return typeof value === 'string' ? value : '';
}

export default function CandidateDetailsPage() {
  const [contest, setContest] = useState(null);
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCandidate() {
      const { contestSlug, candidateSlug } = getParams();

      if (!contestSlug || !candidateSlug) {
        setError('Selection candidat invalide.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const payload = await fetchPublicContestBySlug(contestSlug);
        const rows = Array.isArray(payload?.candidates) ? payload.candidates : [];
        const resolvedCandidate = rows.find((item) => item.slug === candidateSlug) || null;

        if (!active) {
          return;
        }

        if (!payload || !resolvedCandidate) {
          setError('Candidat introuvable pour ce concours.');
          setContest(payload || null);
          setCandidate(null);
          return;
        }

        setContest(payload);
        setCandidate(resolvedCandidate);
      } catch {
        if (!active) {
          return;
        }

        setError('Impossible de charger ce profil candidat.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadCandidate();

    return () => {
      active = false;
    };
  }, []);

  const gallery = useMemo(() => {
    const media = Array.isArray(candidate?.media)
      ? candidate.media.map((item) => item?.url).filter(Boolean)
      : [];

    if (!media.length && candidate?.imageUrl) {
      return [candidate.imageUrl];
    }

    return media;
  }, [candidate]);

  const contestCover = getContestCardImage(contest);
  const instagram = safeSocialLink(candidate?.socialLinks, 'instagram');
  const facebook = safeSocialLink(candidate?.socialLinks, 'facebook');

  const handleShare = async () => {
    const shareData = {
      title: candidate?.name || 'Candidat',
      text: candidate?.slogan || 'Profil candidat',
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

  if (loading) {
    return (
      <main className="section-wrapper py-8">
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement du profil candidat...
          </p>
        </section>
      </main>
    );
  }

  if (error || !contest || !candidate) {
    return (
      <main className="section-wrapper py-8 space-y-4">
        <section className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-5 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {error || 'Profil candidat indisponible.'}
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

  return (
    <main className="section-wrapper py-8">
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white">
        <div className="relative h-[320px] sm:h-[380px]">
          <img src={candidate.imageUrl || contestCover} alt={candidate.name} className="h-full w-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

          <button
            type="button"
            onClick={() => (window.location.href = `/contest-details?slug=${encodeURIComponent(contest.slug)}`)}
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
            <h1 className="text-3xl font-bold text-white sm:text-4xl">{candidate.name}</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-200/90 sm:text-base">{candidate.slogan || 'Candidat officiel'}</p>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Participation</h2>
            <article className="mt-3 rounded-2xl border border-white/8 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
              <div className="flex items-start gap-3">
                <img
                  src={contestCover}
                  alt={contest.title}
                  className="h-14 w-14 rounded-xl object-cover"
                  loading="lazy"
                />
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-slate-400 light:text-slate-500">Participe a</p>
                  <h3 className="mt-1 text-base font-bold text-white light:text-slate-900">{contest.title}</h3>
                  <p className="mt-1 text-xs text-slate-400 light:text-slate-500">{contestStatusLabel(contest.status)} • {formatPriceXof(Number(contest.votePrice || 0))} / vote</p>
                </div>
              </div>
            </article>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Biographie</h2>
            <p className="mt-3 text-sm leading-7 muted-text">{candidate.biography || 'Biographie non renseignee pour ce candidat.'}</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Galerie photos</h2>
            {gallery.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {gallery.map((image, index) => (
                  <article
                    key={`${image}-${index}`}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white"
                  >
                    <img
                      src={image}
                      alt={candidate.name}
                      className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </article>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
                Aucun media public disponible pour ce candidat.
              </p>
            )}
          </section>
        </div>

        <aside className="xl:sticky xl:top-24 xl:h-fit">
          <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center light:border-slate-200 light:bg-slate-50">
              <p className="text-xs uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Concours</p>
              <p className="mt-2 text-lg font-bold text-white light:text-slate-900">{contest.title}</p>
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
              <p className="text-sm font-semibold text-white light:text-slate-900">Profil public</p>
              <p className="mt-2 text-xs text-slate-400 light:text-slate-500">
                Les votes et classements en temps reel ne sont pas exposes sur cet ecran pour le moment.
              </p>
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
              <p className="text-sm font-semibold text-white light:text-slate-900">Suivre ce candidat</p>
              <div className="mt-3 space-y-2">
                {instagram ? (
                  <a
                    href={instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
                  >
                    <Instagram className="h-4 w-4" />
                    Instagram
                  </a>
                ) : null}
                {facebook ? (
                  <a
                    href={facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
                  >
                    <Facebook className="h-4 w-4" />
                    Facebook
                  </a>
                ) : null}
                {!instagram && !facebook ? (
                  <p className="text-xs text-slate-400 light:text-slate-500">Aucun lien social public.</p>
                ) : null}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-400 light:text-slate-500">
              <p className="rounded-xl border border-white/8 bg-white/[0.04] p-2 text-center light:border-slate-200 light:bg-slate-50">
                <Trophy className="mx-auto mb-1 h-4 w-4 text-brand-300 light:text-brand-600" />
                {contest.category || 'Concours'}
              </p>
              <p className="rounded-xl border border-white/8 bg-white/[0.04] p-2 text-center light:border-slate-200 light:bg-slate-50">
                <Vote className="mx-auto mb-1 h-4 w-4 text-brand-300 light:text-brand-600" />
                {contestStatusLabel(contest.status)}
              </p>
            </div>

            <p className="mt-3 inline-flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
              <Globe className="h-4 w-4" />
              Profil candidat issu des donnees concours publiees.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
