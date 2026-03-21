import { formatPriceXof, toPercentDiscount } from './formatters.js';

const fallbackContestImage =
  'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1400&q=80';
const fallbackLiveImage =
  'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1700&q=80';

export function contestStatusLabel(status) {
  const map = {
    UPCOMING: 'A venir',
    VOTING_OPEN: 'Vote en cours',
    CLOSED: 'Termine',
    ARCHIVED: 'Archive'
  };

  return map[status] || status || 'Inconnu';
}

export function liveStatusLabel(status) {
  const map = {
    UPCOMING: 'A venir',
    LIVE: 'En direct',
    ENDED: 'Termine',
    CANCELLED: 'Annule'
  };

  return map[status] || status || 'Inconnu';
}

export function mapProductToHomeCard(product) {
  const discount = toPercentDiscount(product.oldPrice, product.price);

  return {
    id: product.id,
    image: product.image,
    discount: discount ? `-${discount}%` : 'Nouveau',
    title: {
      fr: product.name,
      en: product.name
    },
    category: {
      fr: product.category,
      en: product.category
    },
    type: {
      fr: product.store,
      en: product.store
    },
    oldPrice: product.oldPrice ? formatPriceXof(product.oldPrice) : '',
    newPrice: formatPriceXof(product.price)
  };
}

export function mapContestToHomeCard(contest) {
  const votePrice = Number(contest?.votePrice || 0);

  return {
    id: contest.id,
    image: contest.bannerImageUrl || fallbackContestImage,
    title: {
      fr: contest.title,
      en: contest.title
    },
    category: {
      fr: contest.category || 'Concours',
      en: contest.category || 'Contest'
    },
    votePrice: `${new Intl.NumberFormat('fr-FR').format(votePrice)} XOF / vote`,
    description: {
      fr: contest.subtitle || contest.description || 'Concours public',
      en: contest.subtitle || contest.description || 'Public contest'
    },
    candidates: Number(contest?._count?.candidates || 0),
    votes: Number(contest?._count?.votes || 0)
  };
}

export function getContestCardImage(contest) {
  return contest?.bannerImageUrl || fallbackContestImage;
}

export function getLiveCover(live) {
  return live?.bannerImageUrl || fallbackLiveImage;
}
