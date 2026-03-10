export const BOOKING_STORAGE_KEY = 'evenflow-booking';
export const CHECKOUT_STORAGE_KEY = 'evenflow-checkout';

export const EVENT_DETAILS = {
  id: 'gala-leaders-2026',
  title: 'Gala des Leaders',
  date: 'Samedi 4 Avril 2026',
  time: 'Debut: 20:00 - Portes: 18:00',
  location: 'Palais des Congres, Cotonou',
  shortDescription:
    'Une soiree prestige qui rassemble entrepreneurs, innovateurs et acteurs publics pour celebrer le leadership africain.',
  about:
    'Le Gala des Leaders est un rendez-vous annuel qui met en lumiere les talents et initiatives qui transforment l\'Afrique. Cette edition 2026 propose une experience immersive avec conference d\'ouverture, remise de prix et moments de networking premium. Le programme est pense pour les entrepreneurs, porteurs de projets, investisseurs et institutions qui souhaitent creer des connexions strategiques. L\'objectif est de valoriser les reussites, encourager la collaboration regionale et accelerer l\'impact des leaders de demain.',
  image:
    'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=80',
  gallery: [
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1464375117522-1311dd6a6c32?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1521336575822-6da63fb45455?auto=format&fit=crop&w=900&q=80'
  ],
  organizer: {
    name: 'Association des Jeunes Leaders pour le Developpement',
    email: 'contact@ajld.org',
    phone: '+229 01 96 45 12 33'
  }
};

export const EVENT_TICKETS = [
  {
    id: 'ticket-leader',
    title: 'Ticket Leader',
    price: 20000,
    description: ['Participation au gala', 'Cocktail dinatoire'],
    available: 100
  },
  {
    id: 'ticket-premium',
    title: 'Ticket Premium',
    price: 65000,
    description: ['Acces zone premium', 'Cocktail + photo call'],
    available: 40
  },
  {
    id: 'ticket-vip-stand',
    title: 'Stand Tokp\'art VIP',
    price: 400000,
    description: ['Stand VIP exposant', 'Visibilite premium sur place'],
    available: 12
  }
];

export function formatXof(value) {
  return `${value.toLocaleString('fr-FR')} XOF`;
}

export function buildDefaultBooking() {
  return {
    event: EVENT_DETAILS,
    tickets: EVENT_TICKETS.map((ticket, index) => ({
      id: ticket.id,
      title: ticket.title,
      price: ticket.price,
      description: ticket.description,
      available: ticket.available,
      quantity: index === 0 ? 1 : 0
    }))
  };
}

export function readStoredBooking() {
  try {
    const raw = window.localStorage.getItem(BOOKING_STORAGE_KEY);

    if (!raw) {
      return buildDefaultBooking();
    }

    const parsed = JSON.parse(raw);

    if (!parsed?.event || !Array.isArray(parsed?.tickets)) {
      return buildDefaultBooking();
    }

    return parsed;
  } catch {
    return buildDefaultBooking();
  }
}

export function readStoredCheckout() {
  try {
    const raw = window.localStorage.getItem(CHECKOUT_STORAGE_KEY);

    if (!raw) {
      return null;
    }

    return JSON.parse(raw);
  } catch {
    return null;
  }
}
