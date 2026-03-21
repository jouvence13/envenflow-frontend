import { apiRequest } from './apiClient';
import { getAccessToken } from './session';
import { getCartCount, setCartCount, setSelectedShopProduct } from './shopState';

const fallbackCoverByIndex = [
  'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1200&q=80'
];

export const paymentMethods = [
  { id: 'SMOKE_KKIA', code: 'SMOKE_KKIA', label: 'Smoke Kkiapay', hint: 'Sandbox local' },
  { id: 'kkiapay-mobile', code: 'kkiapay-mobile', label: 'KKiaPay Mobile', hint: 'Instant' },
  { id: 'fedapay-card', code: 'fedapay-card', label: 'FedaPay Card', hint: 'Carte bancaire' },
  { id: 'stripe-card', code: 'stripe-card', label: 'Stripe Card', hint: 'Carte bancaire' }
];

function numberValue(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeProduct(raw, index = 0) {
  const media = Array.isArray(raw.media) ? raw.media : [];
  const cover = media.find((item) => item.isCover)?.url ||
    media[0]?.url ||
    fallbackCoverByIndex[index % fallbackCoverByIndex.length];

  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    store: raw.store?.name || 'Store',
    storeSlug: raw.store?.slug || '',
    category: raw.category?.name || 'General',
    productType: raw.productType || 'PHYSICAL',
    currency: raw.currency || 'XOF',
    price: numberValue(raw.price),
    oldPrice: raw.oldPrice == null ? null : numberValue(raw.oldPrice, null),
    stock: numberValue(raw.stock),
    isCustomizable: Boolean(raw.isCustomizable),
    metadata: raw.metadata || null,
    image: cover,
    images: media.map((item) => item?.url).filter(Boolean),
    description: raw.description || 'Aucune description disponible.'
  };
}

function normalizeCartItem(raw, index = 0) {
  return {
    id: raw.id,
    productId: raw.product.id,
    slug: raw.product.slug,
    name: raw.product.name,
    store: raw.product.store.name,
    storeSlug: raw.product.store.slug,
    price: numberValue(raw.unitPrice),
    oldPrice: null,
    quantity: numberValue(raw.quantity),
    lineTotal: numberValue(raw.lineTotal),
    image: fallbackCoverByIndex[index % fallbackCoverByIndex.length]
  };
}

function normalizePayment(raw) {
  return {
    id: raw.id,
    reference: raw.reference,
    status: raw.status || 'PENDING',
    provider: raw.provider || '',
    amount: numberValue(raw.amount),
    currency: raw.currency || 'XOF',
    createdAt: raw.createdAt || null,
    paymentUrl: raw.metadata?.paymentUrl || null
  };
}

function normalizeStoreOrder(raw, index = 0) {
  return {
    id: raw.id,
    reference: raw.reference,
    status: raw.status || 'PENDING',
    total: numberValue(raw.total),
    currency: raw.currency || 'XOF',
    storeName: raw.store?.name || `Boutique ${index + 1}`,
    storeSlug: raw.store?.slug || '',
    payments: Array.isArray(raw.payments) ? raw.payments.map((item) => normalizePayment(item)) : []
  };
}

function normalizeOrder(raw) {
  return {
    id: raw.id,
    reference: raw.reference,
    status: raw.status || 'PENDING',
    total: numberValue(raw.total),
    currency: raw.currency || 'XOF',
    createdAt: raw.createdAt || null,
    stores: Array.isArray(raw.storeOrders)
      ? raw.storeOrders.map((item, index) => normalizeStoreOrder(item, index))
      : [],
    payments: Array.isArray(raw.payments) ? raw.payments.map((item) => normalizePayment(item)) : []
  };
}

export async function listMarketplaceProducts({ limit = 100, page = 1, search = '', productType = '', storeSlug = '' } = {}) {
  const query = new URLSearchParams();
  query.set('limit', String(limit));
  query.set('page', String(page));

  if (search.trim()) {
    query.set('search', search.trim());
  }

  if (productType.trim()) {
    query.set('productType', productType.trim());
  }

  if (storeSlug.trim()) {
    query.set('storeSlug', storeSlug.trim());
  }

  const payload = await apiRequest(`/products?${query.toString()}`, { auth: false });
  const rows = Array.isArray(payload?.data) ? payload.data : [];

  return rows.map((product, index) => normalizeProduct(product, index));
}

export async function getMarketplaceProductBySlug(slug) {
  const payload = await apiRequest(`/products/${slug}`, { auth: false });
  return normalizeProduct(payload, 0);
}

export async function addItemToCart(productId, quantity = 1) {
  await apiRequest('/cart/items', {
    method: 'POST',
    body: {
      productId,
      quantity
    }
  });

  return refreshCartCount();
}

export async function removeCartItem(cartItemId) {
  await apiRequest(`/cart/items/${cartItemId}`, {
    method: 'DELETE'
  });

  return refreshCartCount();
}

export async function fetchCartItems() {
  const payload = await apiRequest('/cart');
  const items = Array.isArray(payload?.items) ? payload.items : [];
  const normalized = items.map((item, index) => normalizeCartItem(item, index));

  const count = normalized.reduce((sum, item) => sum + item.quantity, 0);
  setCartCount(count);

  return normalized;
}

export async function refreshCartCount() {
  if (!getAccessToken()) {
    setCartCount(0);
    return 0;
  }

  try {
    const payload = await apiRequest('/cart');
    const items = Array.isArray(payload?.items) ? payload.items : [];
    const nextCount = items.reduce((sum, item) => sum + numberValue(item.quantity), 0);

    setCartCount(nextCount);
    return nextCount;
  } catch {
    return getCartCount();
  }
}

export async function saveCheckoutContact(contact) {
  return apiRequest('/checkout/contact', {
    method: 'POST',
    body: {
      fullName: `${contact.firstName} ${contact.lastName}`.trim(),
      email: contact.email,
      phone: contact.phone
    }
  });
}

export async function saveCheckoutDelivery(input) {
  return apiRequest('/checkout/delivery', {
    method: 'POST',
    body: input
  });
}

export async function saveCheckoutSummary(summaryInput) {
  return apiRequest('/checkout/summary', {
    method: 'POST',
    body: summaryInput
  });
}

export async function confirmCheckout(paymentMethodCode) {
  return apiRequest('/checkout/confirm', {
    method: 'POST',
    body: {
      paymentMethodCode
    }
  });
}

export async function fetchOrderByReference(reference) {
  const payload = await apiRequest(`/orders/${reference}`);
  return normalizeOrder(payload || {});
}

export async function listUserOrders({ page = 1, limit = 20 } = {}) {
  const query = new URLSearchParams();
  query.set('page', String(page));
  query.set('limit', String(limit));

  const payload = await apiRequest(`/orders?${query.toString()}`);
  const rows = Array.isArray(payload?.data) ? payload.data : [];

  return {
    data: rows.map((item) => normalizeOrder(item)),
    meta: payload?.meta || {
      page,
      limit,
      total: rows.length,
      totalPages: 1
    }
  };
}

export async function initializeStoreOrderPayment(paymentMethodCode, storeOrderReference) {
  return apiRequest('/payments/initialize', {
    method: 'POST',
    body: {
      paymentMethodCode,
      storeOrderReference
    }
  });
}

export function persistSelectedProduct(product) {
  setSelectedShopProduct(product);
}
