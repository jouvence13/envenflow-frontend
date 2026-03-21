import { History } from 'lucide-react';
import SectionHeader from '../ui/SectionHeader';
import EventCard from '../ui/EventCard';

export default function PastEventsSection({ events, language, t }) {
  return (
    <section className="section-wrapper py-16 md:py-20">
      <SectionHeader
        icon={History}
        title={t.pastSection.title}
        subtitle={t.pastSection.subtitle}
        cta={t.pastSection.cta}
      />

      {events.length ? (
        <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {events.map((event) => (
            <EventCard key={event.id} event={event} language={language} labels={t.labels} mode="past" />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-red-100 bg-white p-6 text-sm text-black/75 shadow-soft">
          Aucun evenement passe a afficher pour le moment.
        </div>
      )}
    </section>
  );
}
