import { useMemo, useState } from 'react';
import { CalendarDays, MapPin, Search } from 'lucide-react';

const categoryFilters = [
  'Toutes',
  'Concerts',
  'Festivals',
  'Soirees',
  'Sports',
  'Conferences',
  'Theatre',
  'Cinema',
  'Formations',
  'Gastronomie',
  'Lifestyle'
];

const events = [
  {
    id: 'evt-1',
    title: 'Afrobeat Night Experience',
    category: 'Soirees',
    date: '18 Avril 2026',
    location: 'Cotonou',
    price: '12 000 FCFA',
    featured: true,
    past: false,
    image:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'evt-2',
    title: 'Benin Food & Taste Festival',
    category: 'Gastronomie',
    date: '03 Mai 2026',
    location: 'Porto-Novo',
    price: 'Gratuit',
    featured: true,
    past: false,
    image:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'evt-3',
    title: 'Forum Digital Afrique',
    category: 'Conferences',
    date: '22 Mai 2026',
    location: 'Abidjan',
    price: '25 000 FCFA',
    featured: false,
    past: false,
    image:
      'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'evt-4',
    title: 'Grand Derby Coton Sport',
    category: 'Sports',
    date: '27 Mai 2026',
    location: 'Douala',
    price: '8 000 FCFA',
    featured: false,
    past: false,
    image:
      'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'evt-5',
    title: 'Masterclass Product Design',
    category: 'Formations',
    date: '30 Mai 2026',
    location: 'Lome',
    price: '15 000 FCFA',
    featured: false,
    past: false,
    image:
      'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'evt-6',
    title: 'Cinema Open Air Classics',
    category: 'Cinema',
    date: '05 Juin 2026',
    location: 'Dakar',
    price: '5 000 FCFA',
    featured: false,
    past: false,
    image:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'evt-7',
    title: 'Festival Urbain de Lagos',
    category: 'Festivals',
    date: '12 Fev 2026',
    location: 'Lagos',
    price: '18 000 FCFA',
    featured: false,
    past: true,
    image:
      'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'evt-8',
    title: 'Soiree Premium White Party',
    category: 'Lifestyle',
    date: '20 Jan 2026',
    location: 'Accra',
    price: '22 000 FCFA',
    featured: false,
    past: true,
    image:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'evt-9',
    title: 'Theatre d\'impro en direct',
    category: 'Theatre',
    date: '11 Mars 2026',
    location: 'Cotonou',
    price: '7 000 FCFA',
    featured: true,
    past: true,
    image:
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'evt-10',
    title: 'Live Concert Symphonique',
    category: 'Concerts',
    date: '15 Juin 2026',
    location: 'Kigali',
    price: '16 000 FCFA',
    featured: true,
    past: false,
    image:
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80'
  }
];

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

        <p className="text-sm font-semibold text-cyan-200 light:text-cyan-700">{event.price}</p>

        <button
          type="button"
          onClick={() => {
            window.location.href = '/event-details';
          }}
          className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10 hover:text-white light:border-slate-300 light:bg-white light:text-slate-700 light:hover:bg-slate-50"
        >
          Voir details
        </button>
      </div>
    </article>
  );
}

export default function EventsPage() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Toutes');

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesCategory = activeCategory === 'Toutes' || event.category === activeCategory;
      const matchesQuery =
        query.trim().length === 0 ||
        event.title.toLowerCase().includes(query.toLowerCase()) ||
        event.location.toLowerCase().includes(query.toLowerCase());

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  const featuredEvents = filteredEvents.filter((event) => event.featured);
  const pastEvents = filteredEvents.filter((event) => event.past);

  return (
    <main className="section-wrapper space-y-8 py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 text-center shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <h1 className="text-3xl font-bold text-white light:text-slate-900 sm:text-4xl">Tous les evenements</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm muted-text sm:text-base">
          Decouvrez les meilleurs evenements pres de chez vous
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
