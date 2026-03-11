export const SHOP_CART_STORAGE_KEY = 'envenflox-shop-cart';
export const SHOP_SELECTED_PRODUCT_KEY = 'envenflox-selected-product';
export const SHOP_ORDERS_STORAGE_KEY = 'envenflox-shop-orders';
export const SHOP_CART_UPDATED_EVENT = 'envenflox-cart-updated';
const SHOP_CART_COUNT_KEY = 'envenflox-shop-cart-count';

const DEFAULT_WHATSAPP_NUMBER = '2290100000000';

export const shopProducts = [
  {
    id: 'sf-1',
    name: 'Gari au lait de coco',
    store: 'CITE SISKA',
    category: 'Epicerie',
    price: 1300,
    oldPrice: 2000,
    stock: 48,
    image:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80',
    description:
      'Melange premium gari + lait de coco, pret a deguster, ideal pour les pauses rapides.'
  },
  {
    id: 'sf-2',
    name: 'Pack eau minerale 6x1.5L',
    store: 'CITE SISKA',
    category: 'Epicerie',
    price: 2500,
    oldPrice: null,
    stock: 110,
    image:
      'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=1200&q=80',
    description: 'Pack eau minerale selectionnee pour evenements et livraisons express.'
  },
  {
    id: 'sf-3',
    name: 'Jus ananas gingembre 1L',
    store: 'REHOBOTHSERVICE',
    category: 'Boissons',
    price: 1800,
    oldPrice: 2300,
    stock: 23,
    image:
      'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=1200&q=80',
    description: 'Jus artisanal sans colorant, saveur naturelle ananas + gingembre.'
  },
  {
    id: 'sf-4',
    name: 'Huile rouge locale 1L',
    store: 'REHOBOTHSERVICE',
    category: 'Cuisine',
    price: 2300,
    oldPrice: null,
    stock: 37,
    image:
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1200&q=80',
    description: 'Huile rouge locale de qualite, ideale pour sauce et plats traditionnels.'
  },
  {
    id: 'sf-5',
    name: 'Cafe torrefie premium 250g',
    store: 'NOVA MARKET',
    category: 'Boissons',
    price: 3200,
    oldPrice: 3900,
    stock: 15,
    image:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80',
    description: 'Cafe torrefie aux notes chocolat/noisette, conditionne pour fraicheur max.'
  },
  {
    id: 'sf-6',
    name: 'Miel naturel 500ml',
    store: 'NOVA MARKET',
    category: 'Bien-etre',
    price: 2900,
    oldPrice: null,
    stock: 61,
    image:
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1200&q=80',
    description: 'Miel naturel filtre, sans sucre ajoute, recolte locale certifiee.'
  }
];

function canUseStorage() {
  return typeof window !== 'undefined' && Boolean(window.localStorage);
}

function emitCartUpdate() {
  if (typeof window === 'undefined') {
    return;
  }

  window.dispatchEvent(new Event(SHOP_CART_UPDATED_EVENT));
}

function parseJsonArray(value) {
  try {
    const parsed = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function formatPriceXof(value) {
  return `${Number(value || 0).toLocaleString('fr-FR')} XOF`;
}

export function getShopProductById(productId) {
  return shopProducts.find((item) => item.id === productId) || shopProducts[0];
}

export function setSelectedShopProduct(productOrId) {
  if (!canUseStorage()) {
    return;
  }

  if (typeof productOrId === 'string') {
    const fallback = getShopProductById(productOrId);
    window.localStorage.setItem(SHOP_SELECTED_PRODUCT_KEY, JSON.stringify(fallback));
    return;
  }

  if (productOrId && typeof productOrId === 'object') {
    window.localStorage.setItem(SHOP_SELECTED_PRODUCT_KEY, JSON.stringify(productOrId));
  }
}

export function getSelectedShopProduct() {
  if (!canUseStorage()) {
    return shopProducts[0];
  }

  const raw = window.localStorage.getItem(SHOP_SELECTED_PRODUCT_KEY);

  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object') {
      return parsed;
    }
  } catch {
    // Keep fallback for old serialized values.
  }

  return shopProducts[0];
}

export function setCartCount(count) {
  if (!canUseStorage()) {
    return;
  }

  const safeCount = Math.max(0, Number(count) || 0);
  window.localStorage.setItem(SHOP_CART_COUNT_KEY, String(safeCount));
  emitCartUpdate();
}

export function getCartItems() {
  if (!canUseStorage()) {
    return [];
  }

  return parseJsonArray(window.localStorage.getItem(SHOP_CART_STORAGE_KEY));
}

export function saveCartItems(items) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(SHOP_CART_STORAGE_KEY, JSON.stringify(items));
  emitCartUpdate();
}

export function addToCart(productOrId, quantity = 1) {
  const product =
    typeof productOrId === 'string' ? getShopProductById(productOrId) : getShopProductById(productOrId?.id);
  const safeQuantity = Math.max(1, Number(quantity) || 1);
  const currentItems = getCartItems();
  const existingItem = currentItems.find((item) => item.id === product.id);

  if (existingItem) {
    const updatedItems = currentItems.map((item) =>
      item.id === product.id
        ? {
            ...item,
            quantity: item.quantity + safeQuantity
          }
        : item
    );
    saveCartItems(updatedItems);
    return;
  }

  const newItem = {
    id: product.id,
    name: product.name,
    store: product.store,
    price: product.price,
    oldPrice: product.oldPrice,
    image: product.image,
    quantity: safeQuantity
  };

  saveCartItems([...currentItems, newItem]);
}

export function getCartCount() {
  if (!canUseStorage()) {
    return 0;
  }

  const directCount = Number(window.localStorage.getItem(SHOP_CART_COUNT_KEY));
  if (Number.isFinite(directCount) && directCount >= 0) {
    return directCount;
  }

  return getCartItems().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

export function getCheckoutItems() {
  const cartItems = getCartItems();

  if (cartItems.length > 0) {
    return cartItems;
  }

  const first = shopProducts[0];
  return [
    {
      id: first.id,
      name: first.name,
      store: first.store,
      price: first.price,
      oldPrice: first.oldPrice,
      image: first.image,
      quantity: 1
    }
  ];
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

export function createOrderCards(storeGroups) {
  const timeSeed = Date.now().toString().slice(-6);

  return storeGroups.map((group, index) => {
    const serial = String(index + 1).padStart(2, '0');

    return {
      id: `${group.store.toLowerCase().replace(/\s+/g, '-')}-${serial}`,
      store: group.store,
      reference: `ENV-${timeSeed}-${serial}`,
      status: 'En attente',
      total: group.subtotal
    };
  });
}

export function saveOrders(orders) {
  if (!canUseStorage()) {
    return;
  }

  const previousOrders = parseJsonArray(window.localStorage.getItem(SHOP_ORDERS_STORAGE_KEY));
  const mergedOrders = [...orders, ...previousOrders].slice(0, 20);
  window.localStorage.setItem(SHOP_ORDERS_STORAGE_KEY, JSON.stringify(mergedOrders));
}

export function buildWhatsAppUrl(productName, quantity = 1) {
  const message = encodeURIComponent(
    `Bonjour Envenflox, je souhaite commander ${quantity} x ${productName}.`
  );
  return `https://wa.me/${DEFAULT_WHATSAPP_NUMBER}?text=${message}`;
}