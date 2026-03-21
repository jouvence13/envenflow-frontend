export const SHOP_CART_UPDATED_EVENT = 'envenflox-cart-updated';

const SHOP_CART_COUNT_KEY = 'envenflox-shop-cart-count';
const SHOP_SELECTED_PRODUCT_KEY = 'envenflox-selected-product';
const DEFAULT_WHATSAPP_NUMBER = '2290100000000';

function canUseStorage() {
  return typeof window !== 'undefined' && Boolean(window.localStorage);
}

function emitCartUpdate() {
  if (typeof window === 'undefined') {
    return;
  }

  window.dispatchEvent(new Event(SHOP_CART_UPDATED_EVENT));
}

export function setCartCount(count) {
  if (!canUseStorage()) {
    return;
  }

  const safeCount = Math.max(0, Number(count) || 0);
  window.localStorage.setItem(SHOP_CART_COUNT_KEY, String(safeCount));
  emitCartUpdate();
}

export function getCartCount() {
  if (!canUseStorage()) {
    return 0;
  }

  const value = Number(window.localStorage.getItem(SHOP_CART_COUNT_KEY));
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export function setSelectedShopProduct(product) {
  if (!canUseStorage() || !product || typeof product !== 'object') {
    return;
  }

  window.localStorage.setItem(SHOP_SELECTED_PRODUCT_KEY, JSON.stringify(product));
}

export function getSelectedShopProduct() {
  if (!canUseStorage()) {
    return null;
  }

  const raw = window.localStorage.getItem(SHOP_SELECTED_PRODUCT_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function groupItemsByStore(items) {
  const grouped = items.reduce((acc, item) => {
    const key = item.store;

    if (!acc[key]) {
      acc[key] = [];
    }

    acc[key].push(item);
    return acc;
  }, {});

  return Object.entries(grouped).map(([store, storeItems]) => ({
    store,
    items: storeItems,
    subtotal: storeItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }));
}

export function buildWhatsAppUrl(productName, quantity = 1) {
  const message = encodeURIComponent(
    `Bonjour Envenflow, je souhaite commander ${quantity} x ${productName}.`
  );

  return `https://wa.me/${DEFAULT_WHATSAPP_NUMBER}?text=${message}`;
}
