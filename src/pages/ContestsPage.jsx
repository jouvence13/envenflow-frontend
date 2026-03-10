import { useMemo, useState } from 'react';
import { Crown, Search, Trophy, Vote } from 'lucide-react';
import { contestsCatalog, setSelectedContestId } from '../data/contestFlow';

function ContestCard({ contest, onOpen }) {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(contest.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(contest.id);
        }
      }}
      className="group cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-slate-900/65 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-premium light:border-slate-200 light:bg-white"
    >
      <div className="relative h-52 overflow-hidden">
        <img
          src={contest.image}
          alt={contest.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/20 bg-slate-950/70 px-3 py-1 text-xs font-semibold text-emerald-200 light:border-slate-300 light:bg-white/90 light:text-emerald-700">
          <Vote className="h-3.5 w-3.5" />
          {contest.status}
        </div>

        <div className="absolute left-3 bottom-3 rounded-full border border-white/20 bg-slate-950/70 px-3 py-1 text-xs font-semibold text-slate-100 light:border-slate-300 light:bg-white/90 light:text-slate-700">
          {contest.category}
        </div>

        <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-amber-300/40 bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
          <Crown className="h-3.5 w-3.5" />
          {contest.rank}
        </div>
      </div>

      <div className="space-y-3 p-4">
        <h3 className="text-base font-bold text-white light:text-slate-900">{contest.title}</h3>
        <p className="text-sm text-slate-300 light:text-slate-600">Candidat: {contest.candidate}</p>
        <p className="text-xs text-slate-400 light:text-slate-500">{contest.short}</p>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpen(contest.id);
          }}
          className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500"
        >
          Voir details
        </button>
      </div>
    </article>
  );
}

export default function ContestsPage() {
  const [query, setQuery] = useState('');

  const openContestDetails = (contestId) => {
    setSelectedContestId(contestId);
    window.location.href = '/contest-details';
  };

  const filteredContests = useMemo(() => {
    return contestsCatalog.filter((contest) => {
      if (!query.trim()) {
        return true;
      }

      const normalizedQuery = query.toLowerCase();
      return (
        contest.title.toLowerCase().includes(normalizedQuery) ||
        contest.candidate.toLowerCase().includes(normalizedQuery) ||
        contest.category.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [query]);

  return (
    <main className="section-wrapper space-y-8 py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 text-center shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 light:border-slate-300 light:bg-slate-50 light:text-slate-700">
          <Trophy className="h-3.5 w-3.5" />
          Concours & Votes
        </span>

        <h1 className="mt-4 text-3xl font-bold text-white light:text-slate-900 sm:text-4xl">Votez pour vos favoris</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm muted-text sm:text-base">
          Participez aux plus grands concours et soutenez vos candidats preferes.
        </p>

        <div className="mx-auto mt-6 max-w-2xl">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Rechercher un concours"
              className="h-12 w-full rounded-2xl border border-white/10 bg-slate-950/65 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
            />
          </label>
        </div>
      </section>

      <section className="space-y-4 pb-4">
        <header className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-white light:text-slate-900">Concours actifs</h2>
          <p className="text-xs font-semibold text-slate-400 light:text-slate-600">{filteredContests.length} concours</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredContests.map((contest) => (
            <ContestCard key={contest.id} contest={contest} onOpen={openContestDetails} />
          ))}
        </div>
      </section>
    </main>
  );
}
