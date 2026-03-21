import { useEffect, useMemo, useState } from 'react';
import { Eye, Search, ShoppingCart } from 'lucide-react';
import { formatPriceXof } from '../lib/formatters';
import { getCartCount } from '../lib/shopState';
import { addItemToCart, listMarketplaceProducts, persistSelectedProduct } from '../lib/shopClient';

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Toutes');
  const [minInput, setMinInput] = useState('');
  const [maxInput, setMaxInput] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    category: 'Toutes',
    min: '',
    max: ''
  });
  const [cartCount, setCartCount] = useState(() => getCartCount());

  const allCategories = useMemo(
    () => ['Toutes', ...Array.from(new Set(products.map((product) => product.category)))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const normalizedSearch = filters.search.trim().toLowerCase();
      const matchesSearch =
        normalizedSearch.length === 0 ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.store.toLowerCase().includes(normalizedSearch);
      const matchesCategory = filters.category === 'Toutes' || product.category === filters.category;

      const minPrice = filters.min ? Number(filters.min) : null;
      const maxPrice = filters.max ? Number(filters.max) : null;
      const matchesMin = minPrice === null || product.price >= minPrice;
      const matchesMax = maxPrice === null || product.price <= maxPrice;

      return matchesSearch && matchesCategory && matchesMin && matchesMax;
    });
  }, [filters, products]);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoadingProducts(true);
      setLoadError('');

      try {
        const rows = await listMarketplaceProducts({ limit: 100, page: 1 });
        if (!active) {
          return;
        }

        setProducts(rows);
      } catch {
        if (!active) {
          return;
        }

        setLoadError('Impossible de charger les produits pour le moment.');
      } finally {
        if (active) {
          setLoadingProducts(false);
        }
      }
    }

    void loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const applyFilters = () => {
    setFilters({
      search: searchInput,
      category: categoryInput,
      min: minInput,
      max: maxInput
    });
  };

  const handleView = (product) => {
    persistSelectedProduct(product);
    window.location.href = `/shop-product?slug=${encodeURIComponent(product.slug)}`;
  };

  const handleBuy = async (productId) => {
    try {
      const nextCount = await addItemToCart(productId, 1);
      setCartCount(nextCount);
    } catch {
      setLoadError('Impossible d\'ajouter ce produit au panier.');
      return;
    }

    window.location.href = '/shop-checkout';
  };

  return (
    <main className="section-wrapper py-8">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#06142c] via-[#071939] to-[#0b1f46] p-6 shadow-[0_28px_80px_-38px_rgba(2,6,23,0.95)] light:border-slate-200 light:bg-white sm:p-8">
        <div className="pointer-events-none absolute -left-16 top-0 h-52 w-52 rounded-full bg-blue-500/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-52 w-52 rounded-full bg-cyan-500/16 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">Marketplace Envenflox</p>
            <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Produits premium</h1>
            <p className="mt-2 text-sm text-slate-300/90 sm:text-base">
              Explore les produits de plusieurs boutiques avec un checkout unifie.
            </p>
          </div>

          <a
            href="/shop-checkout"
            className="inline-flex items-center gap-2 rounded-xl border border-red-300/50 bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            <ShoppingCart className="h-4 w-4" />
            Panier ({cartCount})
          </a>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
          <h2 className="text-lg font-bold text-white light:text-slate-900">Filtres</h2>
          <p className="mt-1 text-sm muted-text">Recherche rapide par nom, boutique ou prix.</p>

          <div className="mt-5 space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-300 light:text-slate-600">
                Recherche
              </span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  type="search"
                  placeholder="Nom ou boutique"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-300/65 focus:ring-2 focus:ring-blue-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-300 light:text-slate-600">
                Categorie
              </span>
              <select
                value={categoryInput}
                onChange={(event) => setCategoryInput(event.target.value)}
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white focus:border-blue-300/65 focus:ring-2 focus:ring-blue-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
              >
                {allCategories.map((category) => (
                  <option key={category} value={category} className="text-slate-900">
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-300 light:text-slate-600">
                  Min
                </span>
                <input
                  value={minInput}
                  onChange={(event) => setMinInput(event.target.value)}
                  type="number"
                  placeholder="0"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-300/65 focus:ring-2 focus:ring-blue-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-300 light:text-slate-600">
                  Max
                </span>
                <input
                  value={maxInput}
                  onChange={(event) => setMaxInput(event.target.value)}
                  type="number"
                  placeholder="5000"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-300/65 focus:ring-2 focus:ring-blue-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={applyFilters}
              className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Appliquer
            </button>
          </div>
        </aside>

        <section className="space-y-4">
          <header className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">Shop list</h2>
            <p className="mt-1 text-sm muted-text">{filteredProducts.length} produit(s) trouve(s).</p>
            {loadError ? (
              <p className="mt-2 rounded-xl border border-rose-300/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-100 light:text-rose-700">
                {loadError}
              </p>
            ) : null}
          </header>

          {loadingProducts ? (
            <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
              Chargement des produits...
            </article>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => {
              const hasDiscount = Boolean(product.oldPrice && product.oldPrice > product.price);
              const discount = hasDiscount
                ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
                : null;

              return (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-900/65 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-premium light:border-slate-200 light:bg-white"
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    {hasDiscount ? (
                      <span className="absolute left-3 top-3 rounded-full border border-rose-300/35 bg-rose-500/22 px-3 py-1 text-xs font-semibold text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
                        -{discount}%
                      </span>
                    ) : null}
                  </div>

                  <div className="space-y-2.5 p-4">
                    <h3 className="line-clamp-2 text-base font-bold text-white light:text-slate-900">{product.name}</h3>
                    <p className="text-xs font-medium uppercase tracking-[0.08em] text-slate-400 light:text-slate-500">
                      {product.store}
                    </p>

                    <div className="flex items-end gap-2">
                      <p className="text-sm font-semibold text-cyan-200 light:text-cyan-700">{formatPriceXof(product.price)}</p>
                      {hasDiscount ? (
                        <p className="text-xs text-slate-400 line-through light:text-slate-500">{formatPriceXof(product.oldPrice)}</p>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleView(product)}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.03] text-sm font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
                      >
                        <Eye className="h-4 w-4" />
                        Voir
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBuy(product.id)}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
                      >
                        Acheter
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
