const FALLBACK_EVENT_IMAGES = [
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80'
];

const CATEGORY_METADATA = {
  Concerts: { id: 'concerts', label: { fr: 'Concerts', en: 'Concerts' } },
  Festivals: { id: 'festivals', label: { fr: 'Festivals', en: 'Festivals' } },
  Soirees: { id: 'parties', label: { fr: 'Soirees', en: 'Parties' } },
  Sportif: { id: 'sports', label: { fr: 'Sportif', en: 'Sports' } },
  Conferences: { id: 'conferences', label: { fr: 'Conferences', en: 'Conferences' } },
  Theatre: { id: 'theatre', label: { fr: 'Theatre', en: 'Theater' } },
  Cinema: { id: 'cinema', label: { fr: 'Cinema', en: 'Cinema' } },
  Formations: { id: 'trainings', label: { fr: 'Formations', en: 'Trainings' } },
  Gastronomie: { id: 'food', label: { fr: 'Gastronomie', en: 'Food' } },
  'Style de vie': { id: 'lifestyle', label: { fr: 'Style de vie', en: 'Lifestyle' } }
};

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function buildEventDetailsPath(slug) {
  const normalizedSlug = typeof slug === 'string' ? slug.trim() : '';
  return normalizedSlug ? `/event-details?slug=${encodeURIComponent(normalizedSlug)}` : '/events';
}

export function getEventCategoryMetadata(rawCategory) {
  const normalized = typeof rawCategory === 'string' ? rawCategory.trim() : '';
  return CATEGORY_METADATA[normalized] || CATEGORY_METADATA.Concerts;
}

export function formatEventDateLabel(input, locale = 'fr-FR') {
  if (!input) {
    return locale === 'fr-FR' ? 'Date a confirmer' : 'Date to be confirmed';
  }

  const value = new Date(input);
  if (Number.isNaN(value.getTime())) {
    return locale === 'fr-FR' ? 'Date a confirmer' : 'Date to be confirmed';
  }

  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(value);
}

export function formatEventTimeLabel(startAt, endAt, locale = 'fr-FR') {
  const start = startAt ? new Date(startAt) : null;
  const end = endAt ? new Date(endAt) : null;

  if (!start || Number.isNaN(start.getTime())) {
    return '';
  }

  const formatter = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit'
  });

  const startLabel = formatter.format(start);

  if (!end || Number.isNaN(end.getTime())) {
    return startLabel;
  }

  return `${startLabel} - ${formatter.format(end)}`;
}

export function formatEventPriceLabel(ticketTypes = [], locale = 'fr-FR') {
  if (!Array.isArray(ticketTypes) || ticketTypes.length === 0) {
    return locale === 'fr-FR' ? 'Gratuit' : 'Free';
  }

  const prices = ticketTypes
    .map((item) => toNumber(item?.price, NaN))
    .filter((value) => Number.isFinite(value));

  if (!prices.length) {
    return locale === 'fr-FR' ? 'Gratuit' : 'Free';
  }

  const minimum = Math.min(...prices);
  const formattedAmount = new Intl.NumberFormat(locale).format(minimum);
  return locale === 'fr-FR' ? `A partir de ${formattedAmount} FCFA` : `From ${formattedAmount} FCFA`;
}

export function resolveEventImage(rawEvent, index = 0) {
  const mediaImage = Array.isArray(rawEvent?.media)
    ? rawEvent.media.find((item) => item?.url)?.url
    : null;

  return rawEvent?.bannerImageUrl || mediaImage || FALLBACK_EVENT_IMAGES[index % FALLBACK_EVENT_IMAGES.length];
}

export function normalizeEventCardData(rawEvent, index = 0) {
  const category = getEventCategoryMetadata(rawEvent?.shortDescription);
  const startsAt = rawEvent?.startAt ? new Date(rawEvent.startAt) : null;
  const now = new Date();

  return {
    id: rawEvent.id,
    slug: rawEvent.slug,
    href: buildEventDetailsPath(rawEvent.slug),
    title: {
      fr: rawEvent.title || 'Evenement',
      en: rawEvent.title || 'Event'
    },
    categoryId: category.id,
    categoryLabel: category.label,
    date: formatEventDateLabel(rawEvent.startAt, 'fr-FR'),
    time: formatEventTimeLabel(rawEvent.startAt, rawEvent.endAt, 'fr-FR'),
    location: {
      fr: rawEvent.location || 'Lieu a confirmer',
      en: rawEvent.location || 'Location to be confirmed'
    },
    price: {
      fr: formatEventPriceLabel(rawEvent.ticketTypes, 'fr-FR'),
      en: formatEventPriceLabel(rawEvent.ticketTypes, 'en-US')
    },
    image: resolveEventImage(rawEvent, index),
    featured: Boolean(rawEvent.isFeatured),
    past: rawEvent.status === 'COMPLETED' || (startsAt ? startsAt < now : false)
  };
}
