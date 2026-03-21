import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Minus,
  Plus,
  Shirt,
  ShoppingBag,
  ShoppingCart
} from 'lucide-react';
import { formatPriceXof } from '../lib/formatters';
import { getSelectedShopProduct } from '../lib/shopState';
import { addItemToCart, getMarketplaceProductBySlug, persistSelectedProduct } from '../lib/shopClient';

function getSlugFromLocation() {
  const search = new URLSearchParams(window.location.search);
  return search.get('slug') || '';
}

function readMetadataText(product, key, fallback = '-') {
  const value = product?.metadata?.[key];
  if (typeof value !== 'string' || !value.trim()) {
    return fallback;
  }

  return value.trim();
}

export default function JerseyDetailsPage() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mainIndex, setMainIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadJersey() {
      const selected = getSelectedShopProduct();
      const slug = getSlugFromLocation() || selected?.slug || '';

      if (!slug) {
        setError('Aucun maillot selectionne.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const payload = await getMarketplaceProductBySlug(slug);

        if (!active) {
          return;
        }

        if (!payload || payload.productType !== 'JERSEY') {
          setError('Ce produit n est pas un maillot public.');
          setProduct(null);
          return;
        }

        setProduct(payload);
        persistSelectedProduct(payload);
      } catch {
        if (!active) {
          return;
        }

        setError('Impossible de charger ce maillot.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadJersey();

    return () => {
      active = false;
    };
  }, []);

  const gallery = useMemo(() => {
    if (!product) {
      return [];
    }

    if (Array.isArray(product.images) && product.images.length) {
      return product.images;
    }

    return [product.image];
  }, [product]);

  const unitPrice = product?.price || 0;
  const totalPrice = unitPrice * quantity;
  const hasDiscount = Boolean(product?.oldPrice && product.oldPrice > product.price);

  const moveImage = (direction) => {
    setMainIndex((previous) => {
      const count = gallery.length;
      if (count <= 1) {
        return 0;
      }

      return (previous + direction + count) % count;
    });
  };

  const handleAddToCart = async (redirectToCheckout = false) => {
    if (!product) {
      return;
    }

    setSubmitting(true);
    setFeedback('');

    try {
      await addItemToCart(product.id, quantity);

      if (redirectToCheckout) {
        window.location.href = '/shop-checkout';
        return;
      }

      setFeedback('Produit ajoute au panier avec succes.');
    } catch {
      setFeedback('Connexion requise pour ajouter ce produit au panier.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="section-wrapper py-8">
        <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement du maillot...
          </p>
        </article>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="section-wrapper py-8 space-y-4">
        <article className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-5 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {error || 'Maillot indisponible.'}
        </article>
        <button
          type="button"
          onClick={() => (window.location.href = '/jerseys')}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:text-white light:border-slate-300 light:bg-white light:text-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux maillots
        </button>
      </main>
    );
  }

  const brand = readMetadataText(product, 'brand', product.store);
  const country = readMetadataText(product, 'country', '-');
  const material = readMetadataText(product, 'material', '-');

  return (
    <main className="section-wrapper py-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400 light:text-slate-600">
        <a href="/" className="transition hover:text-white light:hover:text-slate-900">
          Accueil
        </a>
        <span>/</span>
        <a href="/jerseys" className="transition hover:text-white light:hover:text-slate-900">
          Maillots
        </a>
        <span>/</span>
        <span className="font-semibold text-slate-200 light:text-slate-800">{product.name}</span>
      </div>

      <div className="mt-5 grid gap-6 xl:grid-cols-[1fr_430px]">
        <section className="space-y-4">
          <article className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white">
            <img
              src={gallery[mainIndex]}
              alt={product.name}
              className="h-[420px] w-full object-cover sm:h-[520px]"
              loading="lazy"
            />

            {gallery.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => moveImage(-1)}
                  className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl border border-white/20 bg-slate-950/70 text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
                  aria-label="Image precedente"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveImage(1)}
                  className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl border border-white/20 bg-slate-950/70 text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
                  aria-label="Image suivante"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            ) : null}
          </article>

          {gallery.length > 1 ? (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
              {gallery.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setMainIndex(index)}
                  className={`overflow-hidden rounded-xl border transition ${
                    mainIndex === index
                      ? 'border-brand-300/70'
                      : 'border-white/10 hover:border-white/25 light:border-slate-200 light:hover:border-slate-300'
                  }`}
                >
                  <img src={image} alt={`${product.name} ${index + 1}`} className="h-20 w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          ) : null}
        </section>

        <aside className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
          <button
            type="button"
            onClick={() => (window.location.href = '/jerseys')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-slate-50 light:text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </button>

          <header>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">
              {brand} • {country}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-white light:text-slate-900">{product.name}</h1>
          </header>

          <div className="flex items-end gap-2">
            {hasDiscount ? (
              <p className="text-sm text-slate-400 line-through light:text-slate-500">
                {formatPriceXof(product.oldPrice)}
              </p>
            ) : null}
            <p className="text-2xl font-bold text-cyan-200 light:text-cyan-700">{formatPriceXof(product.price)}</p>
          </div>

          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
            <h2 className="text-sm font-semibold text-white light:text-slate-900">Informations produit</h2>
            <div className="mt-3 space-y-2 text-sm text-slate-300 light:text-slate-600">
              <p className="flex items-center justify-between gap-3">
                <span>Boutique</span>
                <span className="font-semibold text-white light:text-slate-900">{product.store}</span>
              </p>
              <p className="flex items-center justify-between gap-3">
                <span>Categorie</span>
                <span className="font-semibold text-white light:text-slate-900">{product.category}</span>
              </p>
              <p className="flex items-center justify-between gap-3">
                <span>Matiere</span>
                <span className="font-semibold text-white light:text-slate-900">{material}</span>
              </p>
              <p className="flex items-center justify-between gap-3">
                <span>Stock disponible</span>
                <span className="font-semibold text-white light:text-slate-900">{product.stock} unites</span>
              </p>
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
            <h2 className="text-sm font-semibold text-white light:text-slate-900">Description</h2>
            <p className="mt-2 text-sm text-slate-300 light:text-slate-600">{product.description}</p>
          </article>

          <section>
            <p className="text-sm font-semibold text-white light:text-slate-900">Quantite</p>
            <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/65 px-2 py-1.5 light:border-slate-200 light:bg-white">
              <button
                type="button"
                onClick={() => setQuantity((previous) => Math.max(1, previous - 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-7 text-center text-sm font-semibold text-white light:text-slate-900">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((previous) => Math.min(99, previous + 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-300 light:text-slate-600">
              {quantity} x {formatPriceXof(unitPrice)} =
              <span className="ml-1.5 font-semibold text-white light:text-slate-900">{formatPriceXof(totalPrice)}</span>
            </p>
          </section>

          <div className="grid gap-2.5">
            <button
              type="button"
              onClick={() => handleAddToCart(true)}
              disabled={submitting || product.stock <= 0}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              <ShoppingBag className="h-4 w-4" />
              Acheter maintenant
            </button>

            <button
              type="button"
              onClick={() => handleAddToCart(false)}
              disabled={submitting || product.stock <= 0}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              <ShoppingCart className="h-4 w-4" />
              Ajouter au panier
            </button>
          </div>

          {feedback ? (
            <p className="rounded-xl border border-emerald-300/35 bg-emerald-500/10 p-3 text-xs text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
              {feedback}
            </p>
          ) : null}

          <p className="inline-flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
            <Shirt className="h-4 w-4" />
            Donnees produit chargees depuis la marketplace reelle.
          </p>
        </aside>
      </div>
    </main>
  );
}
