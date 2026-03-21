import { Trophy } from 'lucide-react';
import SectionHeader from '../ui/SectionHeader';
import ContestCard from '../ui/ContestCard';

export default function ContestSection({ contests, language, t }) {
  return (
    <section className="section-wrapper py-16 md:py-20">
      <SectionHeader
        icon={Trophy}
        title={t.contestSection.title}
        subtitle={t.contestSection.subtitle}
        cta={t.contestSection.cta}
      />

      {contests.length ? (
        <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {contests.map((contest) => (
            <ContestCard
              key={contest.id}
              contest={contest}
              language={language}
              voteLabel={t.labels.voteInProgress}
              discoverLabel={t.labels.discover}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-red-100 bg-white p-6 text-sm text-black/75 shadow-soft">
          Aucun concours public a afficher pour le moment.
        </div>
      )}
    </section>
  );
}
