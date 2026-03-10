import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Crown,
  Search,
  Share2,
  Ticket,
  Users,
  Vote
} from 'lucide-react';
import {
  formatCompactVotes,
  getContestDetails,
  getSelectedContestId,
  setSelectedCandidate
} from '../data/contestFlow';

const sortOptions = ['Par classement', 'Plus de votes', 'A-Z'];

export default function ContestDetailsPage() {
  const contest = useMemo(() => getContestDetails(getSelectedContestId()), []);
  const [activeTab, setActiveTab] = useState('candidats');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState('Par classement');

  const visibleCandidates = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = contest.candidates.filter((candidate) => {
      if (!normalizedQuery) {
        return true;
      }

      return candidate.name.toLowerCase().includes(normalizedQuery);
    });

    const sorted = [...filtered];

    if (sortMode === 'A-Z') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => b.votes - a.votes);
    }

    return sorted;
  }, [contest.candidates, query, sortMode]);

  const leaderboard = useMemo(() => [...contest.leaderboard].slice(0, 5), [contest.leaderboard]);

  const openCandidateDetails = (candidateId) => {
    setSelectedCandidate(contest.id, candidateId);
    window.location.href = '/candidate-details';
  };

  return (
    <main className="section-wrapper py-8">
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white">
        <div className="relative h-[320px] sm:h-[380px]">
          <img src={contest.banner} alt={contest.title} className="h-full w-full object-cover" loading="lazy" />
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
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-slate-950/70 text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
            aria-label="Partager"
          >
            <Share2 className="h-4.5 w-4.5" />
          </button>

          <div className="absolute bottom-5 left-5 right-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-300/40 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                {contest.status}
              </span>
              <span className="rounded-full border border-white/20 bg-slate-900/70 px-3 py-1 text-xs font-semibold text-slate-100 light:border-slate-300 light:bg-white/90 light:text-slate-700">
                {contest.category}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{contest.title}</h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-200/90 sm:text-base">{contest.subtitle}</p>
          </div>
        </div>

        <div className="grid gap-3 border-t border-white/10 bg-slate-900/50 p-4 sm:grid-cols-2 lg:grid-cols-4 light:border-slate-200 light:bg-slate-50">
          <article className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-white">
            <p className="text-xs text-slate-400 light:text-slate-500">Candidats</p>
            <p className="mt-1 text-lg font-bold text-white light:text-slate-900">{contest.candidatesCount}</p>
          </article>
          <article className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-white">
            <p className="text-xs text-slate-400 light:text-slate-500">Total votes</p>
            <p className="mt-1 text-lg font-bold text-white light:text-slate-900">{formatCompactVotes(contest.totalVotes)}</p>
          </article>
          <article className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-white">
            <p className="text-xs text-slate-400 light:text-slate-500">Prix du vote</p>
            <p className="mt-1 text-lg font-bold text-white light:text-slate-900">{contest.votePrice.toLocaleString('fr-FR')} XOF</p>
          </article>
          <article className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-white">
            <p className="text-xs text-slate-400 light:text-slate-500">Statut</p>
            <p className="mt-1 text-lg font-bold text-white light:text-slate-900">{contest.remainingLabel}</p>
          </article>
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_320px]">
        <section className="space-y-4">
          <div className="inline-flex rounded-2xl border border-white/10 bg-slate-900/60 p-1 light:border-slate-200 light:bg-white">
            <button
              type="button"
              onClick={() => setActiveTab('candidats')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === 'candidats'
                  ? 'bg-brand-500/20 text-brand-100 light:bg-brand-100 light:text-brand-700'
                  : 'text-slate-300 hover:text-white light:text-slate-600 light:hover:text-slate-900'
              }`}
            >
              candidats
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('about')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === 'about'
                  ? 'bg-brand-500/20 text-brand-100 light:bg-brand-100 light:text-brand-700'
                  : 'text-slate-300 hover:text-white light:text-slate-600 light:hover:text-slate-900'
              }`}
            >
              A propos
            </button>
          </div>

          {activeTab === 'candidats' ? (
            <>
              <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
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

                <select
                  value={sortMode}
                  onChange={(event) => setSortMode(event.target.value)}
                  className="h-10 rounded-xl border border-white/10 bg-slate-900/65 px-3 text-sm text-white focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                >
                  {sortOptions.map((item) => (
                    <option key={item} value={item} className="text-slate-900">
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visibleCandidates.map((candidate, index) => {
                  const rank = index + 1;

                  return (
                    <article
                      key={candidate.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => openCandidateDetails(candidate.id)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openCandidateDetails(candidate.id);
                        }
                      }}
                      className="group cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-slate-900/65 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-premium light:border-slate-200 light:bg-white"
                    >
                      <div className="relative h-44 overflow-hidden">
                        <img
                          src={candidate.image}
                          alt={candidate.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <span className="absolute left-3 top-3 rounded-full border border-amber-300/40 bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
                          #{rank}
                        </span>
                        <span className="absolute right-3 top-3 rounded-full border border-white/20 bg-slate-950/70 px-2.5 py-1 text-xs font-semibold text-slate-100 light:border-slate-300 light:bg-white/90 light:text-slate-700">
                          {formatCompactVotes(candidate.votes)}
                        </span>
                      </div>

                      <div className="space-y-3 p-4">
                        <h3 className="text-base font-bold text-white light:text-slate-900">{candidate.name}</h3>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            openCandidateDetails(candidate.id);
                          }}
                          className="inline-flex h-9 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500"
                        >
                          Voir
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <article className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
                <h3 className="text-xl font-bold text-white light:text-slate-900">Description</h3>
                <p className="mt-3 text-sm leading-7 muted-text">{contest.description}</p>
              </article>

              <article className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
                <h3 className="text-xl font-bold text-white light:text-slate-900">Dates importantes</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <p className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
                    <CalendarDays className="mb-2 h-4 w-4 text-brand-300 light:text-brand-600" />
                    Debut concours: {contest.startDate}
                  </p>
                  <p className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
                    <CalendarDays className="mb-2 h-4 w-4 text-brand-300 light:text-brand-600" />
                    Fin concours: {contest.endDate}
                  </p>
                  <p className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
                    <Clock3 className="mb-2 h-4 w-4 text-brand-300 light:text-brand-600" />
                    Debut votes: {contest.votesStart}
                  </p>
                  <p className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
                    <Clock3 className="mb-2 h-4 w-4 text-brand-300 light:text-brand-600" />
                    Fin votes: {contest.votesEnd}
                  </p>
                </div>
              </article>

              <article className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
                <h3 className="text-xl font-bold text-white light:text-slate-900">Reglement</h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-300 light:text-slate-600">
                  <li className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-slate-50">
                    <Ticket className="mb-1 h-4 w-4 text-brand-300 light:text-brand-600" />
                    Prix par vote: {contest.votePrice.toLocaleString('fr-FR')} XOF
                  </li>
                  <li className="rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-slate-50">
                    <Vote className="mb-1 h-4 w-4 text-brand-300 light:text-brand-600" />
                    Max. votes par compte: {contest.maxVotesPerAccount}
                  </li>
                </ul>
              </article>
            </div>
          )}
        </section>

        <aside className="xl:sticky xl:top-24 xl:h-fit">
          <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">Classement</h2>
            <div className="mt-4 space-y-2">
              {leaderboard.map((candidate, index) => {
                const rank = index + 1;
                const highlighted = rank <= 3;

                return (
                  <article
                    key={candidate.id}
                    className={`flex items-center gap-3 rounded-2xl border p-3 transition ${
                      highlighted
                        ? 'border-amber-300/35 bg-amber-500/10'
                        : 'border-white/8 bg-white/[0.04]'
                    } light:border-slate-200 light:bg-slate-50`}
                  >
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                        highlighted
                          ? 'bg-amber-500/25 text-amber-100 light:bg-amber-100 light:text-amber-700'
                          : 'bg-slate-700/70 text-slate-200 light:bg-slate-200 light:text-slate-700'
                      }`}
                    >
                      {rank}
                    </span>

                    <img
                      src={candidate.image}
                      alt={candidate.name}
                      className="h-9 w-9 rounded-full object-cover"
                      loading="lazy"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white light:text-slate-900">{candidate.name}</p>
                      <p className="text-xs text-slate-400 light:text-slate-500">{formatCompactVotes(candidate.votes)} votes</p>
                    </div>

                    {highlighted ? <Crown className="h-4 w-4 text-amber-300 light:text-amber-600" /> : null}
                  </article>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-400 light:text-slate-500">
              <p className="rounded-xl border border-white/8 bg-white/[0.04] p-2 text-center light:border-slate-200 light:bg-slate-50">
                <Users className="mx-auto mb-1 h-4 w-4 text-brand-300 light:text-brand-600" />
                {contest.candidatesCount} candidats
              </p>
              <p className="rounded-xl border border-white/8 bg-white/[0.04] p-2 text-center light:border-slate-200 light:bg-slate-50">
                <Vote className="mx-auto mb-1 h-4 w-4 text-brand-300 light:text-brand-600" />
                {formatCompactVotes(contest.totalVotes)} votes
              </p>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
