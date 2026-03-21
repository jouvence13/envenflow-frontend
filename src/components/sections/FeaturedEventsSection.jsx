import { Sparkles } from 'lucide-react';
import SectionHeader from '../ui/SectionHeader';
import EventCard from '../ui/EventCard';

export default function FeaturedEventsSection({ events, language, t }) {
  return (
    <section className="section-wrapper py-16 md:py-20">
      <SectionHeader
        icon={Sparkles}
        title={t.featuredSection.title}
        subtitle={t.featuredSection.subtitle}
        cta={t.featuredSection.cta}
      />

      {events.length ? (
        <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              language={language}
              labels={t.labels}
              mode="featured"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-red-100 bg-white p-6 text-sm text-black/75 shadow-soft">
          Aucun evenement a la une pour le moment.
        </div>
      )}
    </section>
  );
}
