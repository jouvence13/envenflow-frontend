import { useMemo, useState } from 'react';
import { Search, Shirt } from 'lucide-react';
import {
  formatPriceXof,
  jerseyBrands,
  jerseyCategories,
  jerseyProducts,
  setSelectedJerseyId
} from '../data/jerseyFlow';

export default function JerseysPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Toutes');
  const [brand, setBrand] = useState('Toutes les marques');

  const openJerseyDetails = (jerseyId) => {
    setSelectedJerseyId(jerseyId);
    window.location.href = '/jersey-details';
  };

  const filteredJerseys = useMemo(() => {
    return jerseyProducts.filter((jersey) => {
      const matchesCategory = category === 'Toutes' || jersey.category === category;
      const matchesBrand = brand === 'Toutes les marques' || jersey.brand === brand;
      const matchesQuery =
        query.trim().length === 0 || jersey.name.toLowerCase().includes(query.toLowerCase());

      return matchesCategory && matchesBrand && matchesQuery;
    });
  }, [brand, category, query]);

  return (
    <main className="section-wrapper space-y-8 py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 light:border-slate-300 light:bg-slate-50 light:text-slate-700">
            <Shirt className="h-3.5 w-3.5" />
            Maillots officiels
          </span>
          <h1 className="mt-4 text-3xl font-bold text-white light:text-slate-900 sm:text-4xl">Nos Maillots</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm muted-text sm:text-base">
            Decouvrez notre collection de maillots officiels et repliques.
          </p>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <label className="relative block md:col-span-2">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Rechercher un maillot"
              className="h-11 w-full rounded-xl border border-white/10 bg-slate-950/65 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
            />
          </label>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-11 rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
          >
            {jerseyCategories.map((item) => (
              <option key={item} value={item} className="text-slate-900">
                {item}
              </option>
            ))}
          </select>

          <select
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
            className="h-11 rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
          >
            {jerseyBrands.map((item) => (
              <option key={item} value={item} className="text-slate-900">
                {item}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="space-y-4 pb-4">
        <header className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-white light:text-slate-900">Catalogue maillots</h2>
          <p className="text-xs font-semibold text-slate-400 light:text-slate-600">{filteredJerseys.length} produits</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredJerseys.map((jersey) => {
            const hasDiscount = Boolean(jersey.oldPrice && jersey.oldPrice > jersey.price);

            return (
              <article
                key={jersey.id}
                role="button"
                tabIndex={0}
                onClick={() => openJerseyDetails(jersey.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openJerseyDetails(jersey.id);
                  }
                }}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-slate-900/65 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-premium light:border-slate-200 light:bg-white"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={jersey.image}
                    alt={jersey.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {hasDiscount ? (
                    <span className="absolute left-3 top-3 rounded-full border border-rose-300/40 bg-rose-500/25 px-3 py-1 text-xs font-semibold text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
                      Promo
                    </span>
                  ) : null}
                </div>

                <div className="space-y-3 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 light:text-slate-500">
                    {jersey.brand}
                  </p>
                  <h3 className="text-base font-bold text-white light:text-slate-900">{jersey.name}</h3>

                  <div className="flex items-end gap-2">
                    <p className="text-sm font-semibold text-cyan-200 light:text-cyan-700">
                      {formatPriceXof(jersey.price)}
                    </p>
                    {hasDiscount ? (
                      <p className="text-xs text-slate-400 line-through light:text-slate-500">
                        {formatPriceXof(jersey.oldPrice)}
                      </p>
                    ) : null}
                  </div>

                  <p className="text-xs text-slate-400 light:text-slate-500">{jersey.country}</p>

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      openJerseyDetails(jersey.id);
                    }}
                    className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500"
                  >
                    Voir details
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
