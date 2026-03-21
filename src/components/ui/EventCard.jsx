import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import Button from './Button';

export default function EventCard({ event, language, labels, mode = 'featured' }) {
  const isPast = mode === 'past';
  const title = event.title?.[language] || event.title?.fr || event.title || 'Evenement';
  const location = event.location?.[language] || event.location?.fr || event.location || 'Lieu a confirmer';

  const handleDiscover = () => {
    if (!event.href) {
      return;
    }

    window.location.href = event.href;
  };

  return (
    <article className="group surface-card border-white/5 light:border-slate-200/45 flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-premium">
      <div className="relative h-52 overflow-hidden">
        <img
          src={event.image}
          alt={title}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent" />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full border border-white/20 bg-slate-950/65 px-3 py-1 text-[11px] font-semibold text-slate-100 backdrop-blur-sm">
            {event.categoryLabel[language]}
          </span>
          {isPast ? (
            <span className="rounded-full border border-red-300/50 bg-red-500/20 px-3 py-1 text-[11px] font-semibold text-red-100">
              {labels.ended}
            </span>
          ) : (
            <span className="rounded-full border border-brand-300/50 bg-brand-500/25 px-3 py-1 text-[11px] font-semibold text-brand-100">
              {labels.featured}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <h3 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold text-white light:text-slate-900">
          {title}
        </h3>

        <div className="space-y-2 text-sm muted-text">
          <p className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-brand-300 light:text-brand-600" aria-hidden="true" />
            <span className="line-clamp-1">
              {event.date}
              {event.time ? ` - ${event.time}` : ''}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-300" aria-hidden="true" />
            <span className="line-clamp-1">{location}</span>
          </p>
          <p className="flex items-center gap-2">
            <Ticket className="h-4 w-4 text-brand-300" aria-hidden="true" />
            <span className="line-clamp-1">{event.price[language]}</span>
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          {isPast ? <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">{labels.pastEvent}</span> : null}
          <Button variant="primary" size="sm" className="ml-auto bg-red-600 hover:bg-red-700" onClick={handleDiscover}>
            {labels.discover}
          </Button>
        </div>
      </div>
    </article>
  );
}
