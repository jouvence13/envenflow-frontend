import { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, Shirt } from 'lucide-react';
import { formatPriceXof } from '../lib/formatters';
import { listMarketplaceProducts, persistSelectedProduct } from '../lib/shopClient';

function getProductBrand(product) {
  const metadataBrand = product?.metadata?.brand;
  return typeof metadataBrand === 'string' && metadataBrand.trim() ? metadataBrand.trim() : product.store;
}

export default function JerseysPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Toutes');
  const [brand, setBrand] = useState('Toutes les marques');
  const [jerseys, setJerseys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadJerseys() {
      setLoading(true);
      setError('');

      try {
        const products = await listMarketplaceProducts({ page: 1, limit: 200 });

        if (!active) {
          return;
        }

        const onlyJerseys = products.filter((item) => item.productType === 'JERSEY');
        setJerseys(onlyJerseys);
      } catch {
        if (!active) {
          return;
        }

        setError('Impossible de charger les maillots publics.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadJerseys();

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => ['Toutes', ...Array.from(new Set(jerseys.map((item) => item.category).filter(Boolean)))],
    [jerseys]
  );

  const brands = useMemo(
    () => ['Toutes les marques', ...Array.from(new Set(jerseys.map((item) => getProductBrand(item)).filter(Boolean)))],
    [jerseys]
  );

  const filteredJerseys = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return jerseys.filter((jersey) => {
      const matchesCategory = category === 'Toutes' || jersey.category === category;
      const jerseyBrand = getProductBrand(jersey);
      const matchesBrand = brand === 'Toutes les marques' || jerseyBrand === brand;
      const matchesQuery =
        normalized.length === 0 ||
        jersey.name.toLowerCase().includes(normalized) ||
        jerseyBrand.toLowerCase().includes(normalized);

      return matchesCategory && matchesBrand && matchesQuery;
    });
  }, [brand, category, jerseys, query]);

  const openJerseyDetails = (jersey) => {
    persistSelectedProduct(jersey);
    window.location.href = `/jersey-details?slug=${encodeURIComponent(jersey.slug)}`;
  };

  return (
    <main className="section-wrapper space-y-8 py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 light:border-slate-300 light:bg-slate-50 light:text-slate-700">
            <Shirt className="h-3.5 w-3.5" />
            Maillots reels
          </span>
          <h1 className="mt-4 text-3xl font-bold text-white light:text-slate-900 sm:text-4xl">Catalogue maillots</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm muted-text sm:text-base">
            Cette page affiche uniquement les produits de type maillot publies par les boutiques.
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
            {categories.map((item) => (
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
            {brands.map((item) => (
              <option key={item} value={item} className="text-slate-900">
                {item}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error ? (
        <section className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-4 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {error}
        </section>
      ) : null}

      {loading ? (
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement des maillots...
          </p>
        </section>
      ) : null}

      {!loading ? (
        <section className="space-y-4 pb-4">
          <header className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">Produits maillots</h2>
            <p className="text-xs font-semibold text-slate-400 light:text-slate-600">{filteredJerseys.length} produits</p>
          </header>

          {filteredJerseys.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredJerseys.map((jersey) => {
                const hasDiscount = Boolean(jersey.oldPrice && jersey.oldPrice > jersey.price);

                return (
                  <article
                    key={jersey.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openJerseyDetails(jersey)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        openJerseyDetails(jersey);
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
                        {getProductBrand(jersey)}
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

                      <p className="text-xs text-slate-400 light:text-slate-500">Boutique: {jersey.store}</p>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          openJerseyDetails(jersey);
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
          ) : (
            <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
              Aucun maillot public disponible pour le moment.
            </article>
          )}
        </section>
      ) : null}
    </main>
  );
}
