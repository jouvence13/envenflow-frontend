import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Loader2,
  Package,
  Pencil,
  ShoppingCart,
  Store,
  Trash2,
  Upload,
  Wallet
} from 'lucide-react';
import { ApiError } from '../lib/apiClient';
import {
  createSellerStore,
  deleteSellerProduct,
  fetchProfessionalContext,
  fetchSellerStoreProducts,
  publishSellerProduct,
  updateSellerProduct,
  updateSellerStore
} from '../lib/accountClient';

const STORE_STATUSES = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];
const PUBLICATION_STATUSES = ['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'ARCHIVED', 'REJECTED'];
const PRODUCT_TYPES = ['PHYSICAL', 'DIGITAL', 'JERSEY', 'MERCH', 'EVENT_MERCH'];

function MetricCard({ label, value, icon: Icon }) {
  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
      <p className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.03] text-blue-200 light:border-slate-300 light:bg-white light:text-blue-700">
        <Icon className="h-4 w-4" />
      </p>
      <p className="mt-2 text-xs uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-white light:text-slate-900">{value}</p>
    </article>
  );
}

function getErrorMessage(error, fallback) {
  if (error instanceof ApiError) {
    return error.message;
  }

  return fallback;
}

function formatMoney(value, currency = 'XOF') {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '-';
  }

  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(numeric);
}

export default function SellerSpacePage() {
  const [context, setContext] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submittingStore, setSubmittingStore] = useState(false);
  const [submittingAction, setSubmittingAction] = useState('');

  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);

  const [editingProductId, setEditingProductId] = useState('');
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    productType: 'PHYSICAL',
    price: '',
    oldPrice: '',
    stock: '',
    currency: 'XOF'
  });

  const [storeForm, setStoreForm] = useState({
    name: '',
    phone: '',
    whatsappNumber: '',
    description: ''
  });

  const [storeUpdateForm, setStoreUpdateForm] = useState({
    name: '',
    phone: '',
    whatsappNumber: '',
    description: '',
    status: 'ACTIVE',
    publicationStatus: 'DRAFT'
  });

  const stores = useMemo(
    () => (Array.isArray(context?.resources?.sellerStores) ? context.resources.sellerStores : []),
    [context]
  );

  const selectedStore = useMemo(
    () => stores.find((item) => item.id === selectedStoreId) || null,
    [stores, selectedStoreId]
  );

  async function loadContext({ silent = false } = {}) {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setErrorMessage('');

    try {
      const payload = await fetchProfessionalContext();
      setContext(payload);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Impossible de charger votre espace vendeur.'));
    } finally {
      if (silent) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }

  async function loadStoreProducts(storeId, { silent = false } = {}) {
    if (!storeId) {
      setProducts([]);
      return;
    }

    if (!silent) {
      setProductsLoading(true);
    }

    try {
      const payload = await fetchSellerStoreProducts(storeId);
      setProducts(payload);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Impossible de charger les produits de la boutique.'));
    } finally {
      if (!silent) {
        setProductsLoading(false);
      }
    }
  }

  useEffect(() => {
    void loadContext();
  }, []);

  useEffect(() => {
    if (!stores.length) {
      setSelectedStoreId('');
      setProducts([]);
      return;
    }

    setSelectedStoreId((previous) => {
      if (previous && stores.some((store) => store.id === previous)) {
        return previous;
      }

      return stores[0].id;
    });
  }, [stores]);

  useEffect(() => {
    if (!selectedStoreId) {
      setStoreUpdateForm({
        name: '',
        phone: '',
        whatsappNumber: '',
        description: '',
        status: 'ACTIVE',
        publicationStatus: 'DRAFT'
      });
      setProducts([]);
      return;
    }

    setStoreUpdateForm({
      name: selectedStore?.name || '',
      phone: '',
      whatsappNumber: '',
      description: '',
      status: selectedStore?.status || 'ACTIVE',
      publicationStatus: selectedStore?.publicationStatus || 'DRAFT'
    });

    void loadStoreProducts(selectedStoreId);
  }, [selectedStoreId, selectedStore?.name, selectedStore?.status, selectedStore?.publicationStatus]);

  function clearMessages() {
    setErrorMessage('');
    setSuccessMessage('');
  }

  const enabled = Boolean(context?.spaces?.seller?.enabled);
  const stats = context?.resources?.sellerStats || {
    productsCount: 0,
    ordersCount: 0,
    paymentsCount: 0
  };

  const handleCreateStore = async (event) => {
    event.preventDefault();
    clearMessages();

    if (storeForm.name.trim().length < 2) {
      setErrorMessage('Le nom de boutique est requis.');
      return;
    }

    setSubmittingStore(true);

    try {
      const created = await createSellerStore({
        name: storeForm.name.trim(),
        phone: storeForm.phone.trim() || undefined,
        whatsappNumber: storeForm.whatsappNumber.trim() || undefined,
        description: storeForm.description.trim() || undefined
      });

      setSuccessMessage('Boutique creee avec succes.');
      setStoreForm({ name: '', phone: '', whatsappNumber: '', description: '' });
      await loadContext({ silent: true });
      if (created?.id) {
        setSelectedStoreId(created.id);
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Impossible de creer la boutique pour le moment.'));
    } finally {
      setSubmittingStore(false);
    }
  };

  const handleUpdateStore = async (event) => {
    event.preventDefault();
    clearMessages();

    if (!selectedStoreId) {
      setErrorMessage('Selectionnez une boutique.');
      return;
    }

    if (storeUpdateForm.name.trim().length < 2) {
      setErrorMessage('Le nom de boutique est requis.');
      return;
    }

    setSubmittingAction('update-store');

    try {
      await updateSellerStore(selectedStoreId, {
        name: storeUpdateForm.name.trim(),
        phone: storeUpdateForm.phone.trim() || undefined,
        whatsappNumber: storeUpdateForm.whatsappNumber.trim() || undefined,
        description: storeUpdateForm.description.trim() || undefined,
        status: storeUpdateForm.status,
        publicationStatus: storeUpdateForm.publicationStatus
      });

      setSuccessMessage('Boutique modifiee avec succes.');
      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Impossible de modifier la boutique.'));
    } finally {
      setSubmittingAction('');
    }
  };

  function handleStartProductEdit(item) {
    setEditingProductId(item.id);
    setProductForm({
      name: item.name || '',
      description: item.description || '',
      productType: item.productType || 'PHYSICAL',
      price: item.price != null ? String(item.price) : '',
      oldPrice: item.oldPrice != null ? String(item.oldPrice) : '',
      stock: item.stock != null ? String(item.stock) : '',
      currency: item.currency || 'XOF'
    });
    setSuccessMessage('Mode modification active pour ce produit.');
  }

  function handleCancelProductEdit() {
    setEditingProductId('');
    setProductForm({
      name: '',
      description: '',
      productType: 'PHYSICAL',
      price: '',
      oldPrice: '',
      stock: '',
      currency: 'XOF'
    });
  }

  const handleUpdateProduct = async (event) => {
    event.preventDefault();
    clearMessages();

    if (!editingProductId) {
      setErrorMessage('Aucun produit en cours de modification.');
      return;
    }

    if (productForm.name.trim().length < 2) {
      setErrorMessage('Le nom produit est requis.');
      return;
    }

    const parsedPrice = Number(productForm.price);
    const parsedOldPrice = productForm.oldPrice.trim() === '' ? undefined : Number(productForm.oldPrice);
    const parsedStock = Number(productForm.stock);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage('Le prix doit etre superieur a 0.');
      return;
    }

    if (parsedOldPrice !== undefined && (!Number.isFinite(parsedOldPrice) || parsedOldPrice <= 0)) {
      setErrorMessage('L ancien prix doit etre superieur a 0.');
      return;
    }

    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setErrorMessage('Le stock doit etre un nombre positif.');
      return;
    }

    setSubmittingAction(`update-product-${editingProductId}`);

    try {
      await updateSellerProduct(editingProductId, {
        name: productForm.name.trim(),
        description: productForm.description.trim() || undefined,
        productType: productForm.productType,
        price: parsedPrice,
        oldPrice: parsedOldPrice,
        stock: parsedStock,
        currency: (productForm.currency || 'XOF').toUpperCase()
      });

      setSuccessMessage('Produit modifie avec succes.');
      handleCancelProductEdit();
      await loadStoreProducts(selectedStoreId, { silent: true });
      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Impossible de modifier ce produit.'));
    } finally {
      setSubmittingAction('');
    }
  };

  const handlePublishProduct = async (productId) => {
    clearMessages();
    setSubmittingAction(`publish-product-${productId}`);

    try {
      await publishSellerProduct(productId);
      setSuccessMessage('Produit publie avec succes.');
      await loadStoreProducts(selectedStoreId, { silent: true });
      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Publication produit impossible.'));
    } finally {
      setSubmittingAction('');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Voulez-vous vraiment archiver ce produit ?')) {
      return;
    }

    clearMessages();
    setSubmittingAction(`delete-product-${productId}`);

    try {
      await deleteSellerProduct(productId);
      if (editingProductId === productId) {
        handleCancelProductEdit();
      }

      setSuccessMessage('Produit supprime avec succes.');
      await loadStoreProducts(selectedStoreId, { silent: true });
      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Suppression produit impossible.'));
    } finally {
      setSubmittingAction('');
    }
  };

  if (loading) {
    return (
      <main className="section-wrapper py-8">
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement de l espace vendeur...
          </p>
        </section>
      </main>
    );
  }

  if (!enabled) {
    return (
      <main className="section-wrapper py-8">
        <section className="rounded-2xl border border-amber-300/35 bg-amber-500/12 p-5 text-sm text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
          Cet espace n est pas encore actif pour votre compte. Faites la demande depuis <a className="underline" href="/profile">votre tableau de bord</a>.
        </section>
      </main>
    );
  }

  return (
    <main className="section-wrapper space-y-6 py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <h1 className="text-3xl font-bold text-white light:text-slate-900">Espace vendeur</h1>
        <p className="mt-2 text-sm text-slate-300 light:text-slate-600">
          Modifier et supprimer vos produits, publier votre catalogue et gerer vos boutiques.
        </p>
        {refreshing ? (
          <p className="mt-2 inline-flex items-center gap-2 text-xs text-blue-200 light:text-blue-700">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Actualisation en cours...
          </p>
        ) : null}
      </section>

      {errorMessage ? (
        <section className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-4 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {errorMessage}
        </section>
      ) : null}

      {successMessage ? (
        <section className="rounded-2xl border border-emerald-300/35 bg-emerald-500/12 p-4 text-sm text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
          {successMessage}
        </section>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Produits" value={stats.productsCount} icon={Package} />
        <MetricCard label="Commandes" value={stats.ordersCount} icon={ShoppingCart} />
        <MetricCard label="Paiements" value={stats.paymentsCount} icon={Wallet} />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_420px]">
        <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
          <h2 className="text-lg font-bold text-white light:text-slate-900">Mes boutiques</h2>

          <div className="mt-3">
            <label className="text-xs uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Boutique active</label>
            <select
              value={selectedStoreId}
              onChange={(event) => {
                setSelectedStoreId(event.target.value);
                setEditingProductId('');
              }}
              className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
            >
              <option value="">Selectionner boutique</option>
              {stores.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </div>

          <div className="mt-4 space-y-2">
            {stores.length === 0 ? (
              <p className="text-sm text-slate-300 light:text-slate-600">Aucune boutique pour le moment.</p>
            ) : (
              stores.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-xl border p-3 ${
                    selectedStoreId === item.id
                      ? 'border-blue-400/60 bg-blue-500/10'
                      : 'border-white/10 bg-white/[0.03] light:border-slate-200 light:bg-slate-50'
                  }`}
                >
                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-white light:text-slate-900">
                    <Store className="h-4 w-4 text-blue-200 light:text-blue-700" />
                    {item.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-400 light:text-slate-500">Slug: {item.slug}</p>
                  <p className="text-xs text-slate-400 light:text-slate-500">Statut: {item.status}</p>
                  <p className="text-xs text-slate-400 light:text-slate-500">Publication: {item.publicationStatus}</p>
                  <button
                    type="button"
                    onClick={() => setSelectedStoreId(item.id)}
                    className="mt-2 h-8 rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    Gerer
                  </button>
                </article>
              ))
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
          <h2 className="text-lg font-bold text-white light:text-slate-900">Creer une boutique</h2>
          <form className="mt-4 space-y-2.5" onSubmit={handleCreateStore}>
            <input
              value={storeForm.name}
              onChange={(event) => setStoreForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Nom boutique"
              className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
            />
            <input
              value={storeForm.phone}
              onChange={(event) => setStoreForm((prev) => ({ ...prev, phone: event.target.value }))}
              placeholder="Telephone"
              className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
            />
            <input
              value={storeForm.whatsappNumber}
              onChange={(event) =>
                setStoreForm((prev) => ({ ...prev, whatsappNumber: event.target.value }))
              }
              placeholder="WhatsApp"
              className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
            />
            <textarea
              value={storeForm.description}
              onChange={(event) => setStoreForm((prev) => ({ ...prev, description: event.target.value }))}
              rows={3}
              placeholder="Description"
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
            />
            <button
              type="submit"
              disabled={submittingStore}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submittingStore ? 'Creation...' : 'Creer'}
            </button>
          </form>

          <h2 className="mt-6 text-lg font-bold text-white light:text-slate-900">Modifier la boutique active</h2>
          <form className="mt-3 space-y-2.5" onSubmit={handleUpdateStore}>
            <input
              value={storeUpdateForm.name}
              onChange={(event) => setStoreUpdateForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Nom boutique"
              className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
            />
            <input
              value={storeUpdateForm.phone}
              onChange={(event) => setStoreUpdateForm((prev) => ({ ...prev, phone: event.target.value }))}
              placeholder="Telephone"
              className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
            />
            <input
              value={storeUpdateForm.whatsappNumber}
              onChange={(event) => setStoreUpdateForm((prev) => ({ ...prev, whatsappNumber: event.target.value }))}
              placeholder="WhatsApp"
              className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
            />
            <textarea
              value={storeUpdateForm.description}
              onChange={(event) => setStoreUpdateForm((prev) => ({ ...prev, description: event.target.value }))}
              rows={3}
              placeholder="Description"
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <select
                value={storeUpdateForm.status}
                onChange={(event) => setStoreUpdateForm((prev) => ({ ...prev, status: event.target.value }))}
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              >
                {STORE_STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <select
                value={storeUpdateForm.publicationStatus}
                onChange={(event) =>
                  setStoreUpdateForm((prev) => ({ ...prev, publicationStatus: event.target.value }))
                }
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              >
                {PUBLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={!selectedStoreId || submittingAction === 'update-store'}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submittingAction === 'update-store' ? 'Mise a jour...' : 'Mettre a jour'}
            </button>
          </form>

          <div className="mt-4 space-y-2 text-xs text-slate-300 light:text-slate-600">
            <a className="block underline" href="/shop">Ajouter/gerer produits</a>
            <a className="block underline" href="/orders">Suivre commandes</a>
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
        <h2 className="text-lg font-bold text-white light:text-slate-900">
          Produits de la boutique: {selectedStore?.name || '-'}
        </h2>
        <p className="mt-1 text-xs text-slate-300 light:text-slate-600">
          Modifier, publier ou supprimer les produits depuis cette liste.
        </p>

        {productsLoading ? (
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-slate-300 light:text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement des produits...
          </p>
        ) : null}

        {!productsLoading && selectedStoreId && products.length === 0 ? (
          <p className="mt-3 text-sm text-slate-300 light:text-slate-600">Aucun produit dans cette boutique.</p>
        ) : null}

        {!productsLoading && !selectedStoreId ? (
          <p className="mt-3 text-sm text-slate-300 light:text-slate-600">Selectionnez une boutique pour afficher les produits.</p>
        ) : null}

        <div className="mt-4 space-y-3">
          {products.map((item) => (
            <article key={item.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-white light:text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-400 light:text-slate-500">Type: {item.productType}</p>
                  <p className="text-xs text-slate-400 light:text-slate-500">Prix: {formatMoney(item.price, item.currency)}</p>
                  <p className="text-xs text-slate-400 light:text-slate-500">Stock: {item.stock}</p>
                  <p className="text-xs text-slate-400 light:text-slate-500">Statut: {item.status} | Publication: {item.publicationStatus}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartProductEdit(item)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => void handlePublishProduct(item.id)}
                    disabled={submittingAction === `publish-product-${item.id}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-70"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {submittingAction === `publish-product-${item.id}` ? 'Publication...' : 'Publier'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteProduct(item.id)}
                    disabled={submittingAction === `delete-product-${item.id}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-70"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {submittingAction === `delete-product-${item.id}` ? 'Suppression...' : 'Supprimer'}
                  </button>
                </div>
              </div>

              {editingProductId === item.id ? (
                <form className="mt-3 space-y-2.5" onSubmit={handleUpdateProduct}>
                  <input
                    value={productForm.name}
                    onChange={(event) => setProductForm((prev) => ({ ...prev, name: event.target.value }))}
                    placeholder="Nom produit"
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                  <textarea
                    value={productForm.description}
                    onChange={(event) =>
                      setProductForm((prev) => ({ ...prev, description: event.target.value }))
                    }
                    rows={3}
                    placeholder="Description"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                  <div className="grid gap-2 md:grid-cols-2">
                    <select
                      value={productForm.productType}
                      onChange={(event) =>
                        setProductForm((prev) => ({ ...prev, productType: event.target.value }))
                      }
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                    >
                      {PRODUCT_TYPES.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    <input
                      value={productForm.currency}
                      onChange={(event) =>
                        setProductForm((prev) => ({ ...prev, currency: event.target.value.toUpperCase() }))
                      }
                      maxLength={3}
                      placeholder="Devise"
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                    />
                  </div>
                  <div className="grid gap-2 md:grid-cols-3">
                    <input
                      value={productForm.price}
                      onChange={(event) => setProductForm((prev) => ({ ...prev, price: event.target.value }))}
                      placeholder="Prix"
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                    />
                    <input
                      value={productForm.oldPrice}
                      onChange={(event) => setProductForm((prev) => ({ ...prev, oldPrice: event.target.value }))}
                      placeholder="Ancien prix"
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                    />
                    <input
                      value={productForm.stock}
                      onChange={(event) => setProductForm((prev) => ({ ...prev, stock: event.target.value }))}
                      placeholder="Stock"
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submittingAction === `update-product-${item.id}`}
                      className="h-9 rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-70"
                    >
                      {submittingAction === `update-product-${item.id}` ? 'Mise a jour...' : 'Enregistrer'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelProductEdit}
                      className="h-9 rounded-lg border border-white/15 bg-white/[0.03] px-3 text-xs font-semibold text-white hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-white light:text-slate-900">
          <Box className="h-4 w-4 text-blue-200 light:text-blue-700" />
          Architecture vendeur
        </p>
        <p className="mt-1 text-xs text-slate-300 light:text-slate-600">
          L espace vendeur est separe de l inscription utilisateur classique: activation via role seller/admin + rattachement boutique.
        </p>
      </section>
    </main>
  );
}
