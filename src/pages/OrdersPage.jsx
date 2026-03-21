import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Loader2, PackageSearch, RefreshCcw, Store } from 'lucide-react';
import { formatPriceXof } from '../lib/formatters';
import { fetchOrderByReference, listUserOrders } from '../lib/shopClient';

const statusClassByCode = {
  PENDING:
    'border-amber-300/35 bg-amber-500/18 text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700',
  PROCESSING:
    'border-blue-300/35 bg-blue-500/18 text-blue-100 light:border-blue-300 light:bg-blue-100 light:text-blue-700',
  SHIPPED:
    'border-cyan-300/35 bg-cyan-500/18 text-cyan-100 light:border-cyan-300 light:bg-cyan-100 light:text-cyan-700',
  DELIVERED:
    'border-emerald-300/35 bg-emerald-500/18 text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700',
  CANCELLED:
    'border-rose-300/35 bg-rose-500/18 text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700'
};

function formatDate(value) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

function statusLabel(status) {
  const labels = {
    PENDING: 'En attente',
    PROCESSING: 'En traitement',
    SHIPPED: 'Expediee',
    DELIVERED: 'Livree',
    CANCELLED: 'Annulee'
  };

  return labels[status] || status || 'Inconnu';
}

function StatusPill({ status }) {
  const className =
    statusClassByCode[status] ||
    'border-white/20 bg-white/10 text-slate-100 light:border-slate-300 light:bg-slate-100 light:text-slate-700';

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${className}`}>
      {statusLabel(status)}
    </span>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedReference, setExpandedReference] = useState('');
  const [detailCache, setDetailCache] = useState({});
  const [loadingDetailReference, setLoadingDetailReference] = useState('');

  const totalAmount = useMemo(
    () => orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0),
    [orders]
  );

  async function loadOrders(page = 1) {
    setLoading(true);
    setError('');

    try {
      const payload = await listUserOrders({ page, limit: 20 });
      setOrders(payload.data || []);
      setMeta(payload.meta || { page: 1, limit: 20, total: 0, totalPages: 1 });
    } catch {
      setError('Impossible de charger vos commandes pour le moment.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOrders(1);
  }, []);

  const handleToggleDetails = async (reference) => {
    if (!reference) {
      return;
    }

    if (expandedReference === reference) {
      setExpandedReference('');
      return;
    }

    setExpandedReference(reference);

    if (detailCache[reference]) {
      return;
    }

    setLoadingDetailReference(reference);

    try {
      const detail = await fetchOrderByReference(reference);
      setDetailCache((previous) => ({
        ...previous,
        [reference]: detail
      }));
    } catch {
      setError('Impossible de charger le detail de cette commande.');
    } finally {
      setLoadingDetailReference('');
    }
  };

  return (
    <main className="section-wrapper space-y-6 py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400 light:text-slate-500">
              Commandes client
            </p>
            <h1 className="mt-2 text-3xl font-bold text-white light:text-slate-900">Mes commandes</h1>
            <p className="mt-2 text-sm text-slate-300 light:text-slate-600">
              {meta.total} commande(s) | Total: {formatPriceXof(totalAmount)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadOrders(meta.page || 1)}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/[0.08] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
          >
            <RefreshCcw className="h-4 w-4" />
            Rafraichir
          </button>
        </div>
      </section>

      {error ? (
        <article className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-4 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {error}
        </article>
      ) : null}

      {loading ? (
        <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement des commandes...
          </p>
        </section>
      ) : null}

      {!loading && orders.length === 0 ? (
        <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-8 text-center light:border-slate-200 light:bg-white">
          <p className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 light:border-slate-300 light:bg-slate-50 light:text-slate-700">
            <PackageSearch className="h-5 w-5" />
          </p>
          <h2 className="mt-3 text-xl font-bold text-white light:text-slate-900">Aucune commande</h2>
          <p className="mt-1 text-sm text-slate-300 light:text-slate-600">
            Votre historique est vide. Parcourez la boutique pour lancer votre premiere commande.
          </p>
        </section>
      ) : null}

      {!loading ? (
        <section className="space-y-3">
          {orders.map((order) => {
            const isExpanded = expandedReference === order.reference;
            const detail = detailCache[order.reference] || order;
            const detailIsLoading = loadingDetailReference === order.reference;

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-white/10 bg-slate-900/65 p-4 shadow-soft light:border-slate-200 light:bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">
                      Reference
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white light:text-slate-900">{order.reference}</p>
                    <p className="text-xs text-slate-400 light:text-slate-500">{formatDate(order.createdAt)}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={order.status} />
                    <p className="text-sm font-bold text-cyan-200 light:text-cyan-700">
                      {formatPriceXof(order.total)}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleToggleDetails(order.reference)}
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/15 bg-white/[0.03] px-3 text-xs font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/[0.08] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
                    >
                      Voir details
                      <ChevronDown className={`h-4 w-4 transition ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                {isExpanded ? (
                  <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
                    {detailIsLoading ? (
                      <p className="inline-flex items-center gap-2 text-xs text-slate-300 light:text-slate-600">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Chargement du detail...
                      </p>
                    ) : null}

                    <div className="space-y-2">
                      {(detail.stores || []).map((storeOrder) => (
                        <div
                          key={storeOrder.id}
                          className="rounded-xl border border-white/10 bg-slate-950/35 p-3 light:border-slate-300 light:bg-white"
                        >
                          <p className="inline-flex items-center gap-2 text-sm font-semibold text-white light:text-slate-900">
                            <Store className="h-4 w-4 text-blue-300 light:text-blue-700" />
                            {storeOrder.storeName}
                          </p>
                          <p className="mt-1 text-xs text-slate-400 light:text-slate-500">
                            Ref boutique: {storeOrder.reference}
                          </p>
                          <p className="mt-1 text-xs text-slate-400 light:text-slate-500">
                            Statut: {statusLabel(storeOrder.status)}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-white light:text-slate-900">
                            Total: {formatPriceXof(storeOrder.total)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => loadOrders(Math.max(1, (meta.page || 1) - 1))}
              disabled={(meta.page || 1) <= 1 || loading}
              className="inline-flex h-10 items-center rounded-xl border border-white/15 bg-white/[0.03] px-3 text-xs font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50 light:border-slate-300 light:bg-slate-50 light:text-slate-700"
            >
              Precedent
            </button>
            <p className="text-xs text-slate-400 light:text-slate-500">
              Page {meta.page || 1} / {meta.totalPages || 1}
            </p>
            <button
              type="button"
              onClick={() => loadOrders(Math.min(meta.totalPages || 1, (meta.page || 1) + 1))}
              disabled={(meta.page || 1) >= (meta.totalPages || 1) || loading}
              className="inline-flex h-10 items-center rounded-xl border border-white/15 bg-white/[0.03] px-3 text-xs font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50 light:border-slate-300 light:bg-slate-50 light:text-slate-700"
            >
              Suivant
            </button>
          </div>
        </section>
      ) : null}
    </main>
  );
}
