import { UsersRound, Vote } from 'lucide-react';
import Button from './Button';

export default function ContestCard({ contest, language, voteLabel, discoverLabel }) {
  return (
    <article className="group surface-card border-white/5 light:border-slate-200/45 flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-premium">
      <div className="relative h-52 overflow-hidden">
        <img
          src={contest.image}
          alt={contest.title[language]}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex gap-2 text-[11px] font-semibold">
          <span className="rounded-full border border-red-300/40 bg-red-500/20 px-3 py-1 text-red-100">
            {contest.category[language]}
          </span>
          <span className="rounded-full border border-brand-300/40 bg-brand-500/20 px-3 py-1 text-brand-100">
            {voteLabel}
          </span>
        </div>
        <div className="absolute bottom-3 right-3 rounded-full border border-amber-300/40 bg-amber-500/20 px-3 py-1 text-[11px] font-semibold text-amber-100">
          {contest.votePrice}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <h3 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold text-white light:text-slate-900">
          {contest.title[language]}
        </h3>
        <p className="line-clamp-2 min-h-[2.5rem] text-sm muted-text">{contest.description[language]}</p>

        <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-300 light:text-slate-700">
          <p className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 light:border-slate-200 light:bg-slate-50">
            <UsersRound className="h-3.5 w-3.5 text-brand-300" />
            {contest.candidates} candidats
          </p>
          <p className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 light:border-slate-200 light:bg-slate-50">
            <Vote className="h-3.5 w-3.5 text-brand-300 light:text-brand-600" />
            {contest.votes.toLocaleString('fr-FR')} votes
          </p>
        </div>

        <Button size="sm" className="mt-auto w-full bg-red-600 hover:bg-red-700">
          {discoverLabel}
        </Button>
      </div>
    </article>
  );
}
