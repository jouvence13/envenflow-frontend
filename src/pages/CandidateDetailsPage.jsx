import { useMemo } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Facebook,
  Globe,
  Heart,
  Instagram,
  Share2,
  Trophy,
  Vote
} from 'lucide-react';
import {
  formatCompactVotes,
  getCandidateDetails,
  getSelectedCandidateSelection,
  getSelectedContestId
} from '../data/contestFlow';

export default function CandidateDetailsPage() {
  const selected = useMemo(() => getSelectedCandidateSelection(), []);
  const contestId = selected?.contestId || getSelectedContestId();
  const candidateId = selected?.candidateId || null;
  const { contest, candidate } = useMemo(
    () => getCandidateDetails(contestId, candidateId),
    [candidateId, contestId]
  );

  const isVotingOpen = contest.isVotingOpen;

  return (
    <main className="section-wrapper py-8">
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white">
        <div className="relative h-[320px] sm:h-[380px]">
          <img src={candidate.image} alt={candidate.name} className="h-full w-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

          <button
            type="button"
            onClick={() => (window.location.href = '/contest-details')}
            className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-slate-950/70 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </button>

          <button
            type="button"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-slate-950/70 text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
            aria-label="Partager"
          >
            <Share2 className="h-4.5 w-4.5" />
          </button>

          <div className="absolute bottom-5 left-5 right-5">
            <h1 className="text-3xl font-bold text-white sm:text-4xl">{candidate.name}</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-200/90 sm:text-base">{candidate.slogan}</p>
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-slate-950/70 px-3 py-1 text-sm font-semibold text-slate-100 light:border-slate-300 light:bg-white/90 light:text-slate-700">
              <Vote className="h-4 w-4 text-brand-300 light:text-brand-600" />
              {formatCompactVotes(candidate.votes)} votes
            </p>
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
                  src={contest.contestThumbnail}
                  alt={contest.title}
                  className="h-14 w-14 rounded-xl object-cover"
                  loading="lazy"
                />
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-slate-400 light:text-slate-500">Participe a</p>
                  <h3 className="mt-1 text-base font-bold text-white light:text-slate-900">{contest.title}</h3>
                </div>
              </div>
            </article>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Biographie</h2>
            <p className="mt-3 text-sm leading-7 muted-text">{candidate.biography}</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Galerie photos</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {candidate.gallery.map((image) => (
                <article
                  key={image}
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
          </section>
        </div>

        <aside className="xl:sticky xl:top-24 xl:h-fit">
          <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center light:border-slate-200 light:bg-slate-50">
              <p className="text-xs uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Votes actuels</p>
              <p className="mt-2 text-4xl font-bold text-white light:text-slate-900">{formatCompactVotes(candidate.votes)}</p>
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
              <p className="text-sm font-semibold text-white light:text-slate-900">Statut des votes</p>
              {isVotingOpen ? (
                <button
                  type="button"
                  className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500"
                >
                  Voter maintenant
                </button>
              ) : (
                <p className="mt-2 text-sm text-slate-400 light:text-slate-500">
                  Votes temporairement indisponibles
                </p>
              )}
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
              <p className="text-sm font-semibold text-white light:text-slate-900">Suivre ce candidat</p>
              <div className="mt-3 space-y-2">
                <a
                  href={candidate.social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
                >
                  <Instagram className="h-4 w-4" />
                  Instagram
                </a>
                <a
                  href={candidate.social.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
                >
                  <Facebook className="h-4 w-4" />
                  Facebook
                </a>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-emerald-300/35 bg-emerald-500/10 p-3 text-xs text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
              <p className="inline-flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Profil candidat verifie
              </p>
              <p className="mt-1">Participation validee par l'equipe concours Evenflow.</p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-400 light:text-slate-500">
              <p className="rounded-xl border border-white/8 bg-white/[0.04] p-2 text-center light:border-slate-200 light:bg-slate-50">
                <Trophy className="mx-auto mb-1 h-4 w-4 text-brand-300 light:text-brand-600" />
                {contest.category}
              </p>
              <p className="rounded-xl border border-white/8 bg-white/[0.04] p-2 text-center light:border-slate-200 light:bg-slate-50">
                <Heart className="mx-auto mb-1 h-4 w-4 text-brand-300 light:text-brand-600" />
                {contest.status}
              </p>
            </div>

            <p className="mt-3 inline-flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
              <Globe className="h-4 w-4" />
              Votes securises et traces en temps reel.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
