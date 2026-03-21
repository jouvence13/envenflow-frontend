import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, ShoppingCart } from 'lucide-react';
import { formatPriceXof } from '../lib/formatters';
import { buildWhatsAppUrl, getSelectedShopProduct } from '../lib/shopState';
import {
  addItemToCart,
  getMarketplaceProductBySlug,
  listMarketplaceProducts,
  persistSelectedProduct
} from '../lib/shopClient';

export default function ShopProductDetailsPage() {
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrateProduct() {
      setLoadingProduct(true);
      setLoadError('');

      const selected = getSelectedShopProduct();
      const slugFromUrl = new URLSearchParams(window.location.search).get('slug') || selected?.slug || '';

      try {
        const products = await listMarketplaceProducts({ limit: 12, page: 1 });
        let resolved = null;

        if (slugFromUrl) {
          try {
            resolved = await getMarketplaceProductBySlug(slugFromUrl);
          } catch {
            resolved = null;
          }
        }

        if (!resolved) {
          resolved =
            products.find((item) => item.slug && item.slug === selected?.slug) ||
            products.find((item) => item.id === selected?.id) ||
            products[0] ||
            null;
        }

        if (!resolved || !active) {
          if (active) {
            setLoadError('Produit introuvable pour le moment.');
          }
          return;
        }

        setProduct(resolved);
        persistSelectedProduct(resolved);
        setRelatedProducts(products.filter((item) => item.id !== resolved.id).slice(0, 3));
      } catch {
        if (active) {
          setLoadError('Impossible de charger ce produit.');
        }
      } finally {
        if (active) {
          setLoadingProduct(false);
        }
      }
    }

    void hydrateProduct();

    return () => {
      active = false;
    };
  }, []);

  const unitPrice = product?.price || 0;
  const totalPrice = unitPrice * quantity;
  const hasDiscount = useMemo(
    () => Boolean(product?.oldPrice && product.oldPrice > product.price),
    [product]
  );

  const handleBuyNow = async () => {
    if (!product) {
      return;
    }

    setSubmitting(true);
    setFeedback('');

    try {
      await addItemToCart(product.id, quantity);
    } catch {
      setFeedback('Connexion requise pour finaliser cet achat.');
      setSubmitting(false);
      return;
    }

    window.location.href = '/shop-checkout';
  };

  const handleAddToCart = async () => {
    if (!product) {
      return;
    }

    setSubmitting(true);
    setFeedback('');

    try {
      await addItemToCart(product.id, quantity);
      setFeedback('Produit ajoute au panier avec succes.');
    } catch {
      setFeedback('Connexion requise pour ajouter ce produit au panier.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppOrder = () => {
    if (!product) {
      return;
    }

    const url = buildWhatsAppUrl(product.name, quantity);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (loadingProduct) {
    return (
      <main className="section-wrapper py-8">
        <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          Chargement du produit...
        </article>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="section-wrapper py-8">
        <article className="rounded-2xl border border-rose-300/35 bg-rose-500/15 p-5 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {loadError || 'Produit indisponible.'}
        </article>
      </main>
    );
  }

  return (
    <main className="section-wrapper py-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400 light:text-slate-600">
        <a href="/shop" className="transition hover:text-white light:hover:text-slate-900">
          Boutique
        </a>
        <span>/</span>
        <span className="font-semibold text-slate-200 light:text-slate-800">{product.name}</span>
      </div>

      <div className="mt-5 grid gap-6 xl:grid-cols-[1fr_440px]">
        <section className="space-y-4">
          <article className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white">
            <img
              src={product.image}
              alt={product.name}
              className="h-[400px] w-full object-cover sm:h-[520px]"
              loading="lazy"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
          </article>

          <div className="grid gap-3 sm:grid-cols-3">
            {relatedProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    persistSelectedProduct(item);
                    window.location.href = `/shop-product?slug=${encodeURIComponent(item.slug)}`;
                  }}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 transition hover:border-blue-300/50 light:border-slate-200 light:bg-white"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-full object-cover transition duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <p className="p-2 text-left text-xs font-semibold text-slate-200 light:text-slate-700">{item.name}</p>
                </button>
              ))}
          </div>
        </section>

        <aside className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
          <button
            type="button"
            onClick={() => (window.location.href = '/shop')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour boutique
          </button>

          <header>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">
              {product.store}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-white light:text-slate-900">{product.name}</h1>
          </header>

          <div className="flex items-end gap-2">
            <p className="text-2xl font-bold text-cyan-200 light:text-cyan-700">{formatPriceXof(product.price)}</p>
            {hasDiscount ? (
              <p className="text-sm text-slate-400 line-through light:text-slate-500">{formatPriceXof(product.oldPrice)}</p>
            ) : null}
          </div>

          <span
            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
              product.stock > 0
                ? 'border-emerald-300/40 bg-emerald-500/20 text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700'
                : 'border-rose-300/40 bg-rose-500/20 text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700'
            }`}
          >
            {product.stock > 0 ? 'En stock' : 'Rupture'}
          </span>

          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
            <h2 className="text-sm font-semibold text-white light:text-slate-900">Description</h2>
            <p className="mt-2 text-sm text-slate-300 light:text-slate-600">{product.description}</p>
          </article>

          {loadError ? (
            <p className="rounded-xl border border-rose-300/35 bg-rose-500/12 p-3 text-xs text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
              {loadError}
            </p>
          ) : null}

          <section>
            <p className="text-sm font-semibold text-white light:text-slate-900">Quantite</p>
            <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/65 px-2 py-1.5 light:border-slate-200 light:bg-white">
              <button
                type="button"
                onClick={() => setQuantity((previous) => Math.max(1, previous - 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/30 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-semibold text-white light:text-slate-900">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((previous) => Math.min(99, previous + 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/30 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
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
              onClick={handleBuyNow}
              disabled={submitting || product.stock <= 0}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              <ShoppingBag className="h-4 w-4" />
              Acheter maintenant
            </button>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={submitting || product.stock <= 0}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              <ShoppingCart className="h-4 w-4" />
              Ajouter au panier
            </button>

            <button
              type="button"
              onClick={handleWhatsAppOrder}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-300/35 bg-emerald-500/18 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Commander via WhatsApp
            </button>
          </div>

          {feedback ? (
            <p className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/35 bg-emerald-500/12 p-3 text-xs text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {feedback}
            </p>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
