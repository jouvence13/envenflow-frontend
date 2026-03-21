export function formatPriceXof(value) {
  const amount = Number(value || 0);
  return `${new Intl.NumberFormat('fr-FR').format(amount)} XOF`;
}

export function formatDateTime(value, locale = 'fr-FR') {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

export function formatCompactNumber(value) {
  const amount = Number(value || 0);

  if (!Number.isFinite(amount)) {
    return '0';
  }

  if (amount >= 1000000) {
    return `${(amount / 1000000).toFixed(1).replace('.0', '')}M`;
  }

  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(1).replace('.0', '')}K`;
  }

  return String(amount);
}

export function toPercentDiscount(oldPrice, price) {
  const oldAmount = Number(oldPrice || 0);
  const amount = Number(price || 0);

  if (!Number.isFinite(oldAmount) || !Number.isFinite(amount) || oldAmount <= amount || oldAmount <= 0) {
    return null;
  }

  return Math.round(((oldAmount - amount) / oldAmount) * 100);
}
