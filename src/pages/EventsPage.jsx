import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Loader2, MapPin, Search } from 'lucide-react';
import { listPublicEvents } from '../lib/accountClient';

const categoryFilters = [
  'Toutes',
  'Concerts',
  'Festivals',
  'Soirees',
  'Sportif',
  'Conferences',
  'Theatre',
  'Cinema',
  'Formations',
  'Gastronomie',
  'Style de vie'
];

const ADMIN_EVENTS_ORGANIZATION_SLUG = 'admin-event-hub';

const fallbackImages = [
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80'
];

function formatDate(input) {
  if (!input) {
    return 'Date a confirmer';
  }

  const value = new Date(input);

  if (Number.isNaN(value.getTime())) {
    return 'Date a confirmer';
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(value);
}

function normalizeCategory(input) {
  if (!input || typeof input !== 'string') {
    return 'Concerts';
  }

  const normalized = input.trim();
  return categoryFilters.includes(normalized) ? normalized : 'Concerts';
}

function numberValue(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatPrice(rawEvent) {
  if (!Array.isArray(rawEvent.ticketTypes) || rawEvent.ticketTypes.length === 0) {
    return 'Gratuit';
  }

  const prices = rawEvent.ticketTypes
    .map((item) => numberValue(item.price, NaN))
    .filter((value) => Number.isFinite(value));

  if (!prices.length) {
    return 'Gratuit';
  }

  const minPrice = Math.min(...prices);
  return `${new Intl.NumberFormat('fr-FR').format(minPrice)} FCFA`;
}

function normalizeEvent(rawEvent, index = 0) {
  const startsAt = rawEvent.startAt ? new Date(rawEvent.startAt) : null;
  const now = new Date();

  return {
    id: rawEvent.id,
    slug: rawEvent.slug,
    title: rawEvent.title,
    category: normalizeCategory(rawEvent.shortDescription),
    date: formatDate(rawEvent.startAt),
    location: rawEvent.location || 'Lieu a confirmer',
    price: formatPrice(rawEvent),
    featured: Boolean(rawEvent.isFeatured),
    past: rawEvent.status === 'COMPLETED' || (startsAt ? startsAt < now : false),
    image: fallbackImages[index % fallbackImages.length]
  };
}

function EventCard({ event }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-900/65 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-premium light:border-slate-200 light:bg-white">
      <div className="relative h-44 overflow-hidden">
        <img
          src={event.image}
          alt={event.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-slate-950/70 px-3 py-1 text-xs font-semibold text-slate-100 light:border-slate-300 light:bg-white/90 light:text-slate-700">
          {event.category}
        </span>
      </div>

      <div className="space-y-3 p-4">
        <h3 className="line-clamp-2 text-base font-bold text-white light:text-slate-900">{event.title}</h3>

        <div className="space-y-2 text-sm text-slate-300 light:text-slate-600">
          <p className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-brand-300 light:text-brand-600" />
            {event.date}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-300 light:text-brand-600" />
            {event.location}
          </p>
        </div>

        <p className="text-sm font-semibold text-brand-300 light:text-brand-700">{event.price}</p>

        <button
          type="button"
          onClick={() => {
            window.location.href = '/event-details';
          }}
          className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          Voir details
        </button>
      </div>
    </article>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Toutes');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      setLoading(true);
      setErrorMessage('');

      try {
        const payload = await listPublicEvents({
          page: 1,
          limit: 200,
          organizationSlug: ADMIN_EVENTS_ORGANIZATION_SLUG
        });

        if (!active) {
          return;
        }

        const rows = Array.isArray(payload?.data) ? payload.data : [];
        setEvents(rows.map((item, index) => normalizeEvent(item, index)));
      } catch {
        if (!active) {
          return;
        }

        setErrorMessage('Impossible de charger les evenements pour le moment.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadEvents();

    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesCategory = activeCategory === 'Toutes' || event.category === activeCategory;
      const matchesQuery =
        query.trim().length === 0 ||
        event.title.toLowerCase().includes(query.toLowerCase()) ||
        event.location.toLowerCase().includes(query.toLowerCase());

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query, events]);

  const featuredEvents = filteredEvents.filter((event) => event.featured);
  const pastEvents = filteredEvents.filter((event) => event.past);

  return (
    <main className="section-wrapper space-y-8 py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 text-center shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <h1 className="text-3xl font-bold text-white light:text-slate-900 sm:text-4xl">Tous les evenements</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm muted-text sm:text-base">
          Evenements charges depuis votre organisation admin.
        </p>

        <div className="mx-auto mt-6 max-w-2xl">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Rechercher un evenement"
              className="h-12 w-full rounded-2xl border border-white/10 bg-slate-950/65 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {categoryFilters.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                activeCategory === category
                  ? 'border-brand-300/60 bg-brand-500/20 text-brand-100 light:border-brand-300 light:bg-brand-100 light:text-brand-700'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:text-white light:border-slate-300 light:bg-white light:text-slate-700'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {errorMessage ? (
        <section className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-4 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {errorMessage}
        </section>
      ) : null}

      {loading ? (
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement des evenements...
          </p>
        </section>
      ) : null}

      <section className="space-y-4">
        <header className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-white light:text-slate-900">Tous les evenements</h2>
          <p className="text-xs font-semibold text-slate-400 light:text-slate-600">{filteredEvents.length} resultats</p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-white light:text-slate-900">Evenements a la une</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {featuredEvents.length ? (
            featuredEvents.map((event) => <EventCard key={event.id} event={event} />)
          ) : (
            <p className="text-sm muted-text">Aucun evenement a la une pour ce filtre.</p>
          )}
        </div>
      </section>

      <section className="space-y-4 pb-4">
        <h2 className="text-2xl font-bold text-white light:text-slate-900">Evenements passes</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pastEvents.length ? (
            pastEvents.map((event) => <EventCard key={event.id} event={event} />)
          ) : (
            <p className="text-sm muted-text">Aucun evenement passe pour ce filtre.</p>
          )}
        </div>
      </section>
    </main>
  );
}
