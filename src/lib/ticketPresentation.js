import {
  formatEventDateLabel,
  formatEventTimeLabel,
  resolveEventImage
} from './eventPresentation.js';

function toDate(value) {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toAmount(value) {
  const amount = Number(value || 0);
  return Number.isFinite(amount) ? amount : 0;
}

function hashText(value) {
  const input = String(value || '');
  let hash = 5381;

  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 33) ^ input.charCodeAt(index);
  }

  return Math.abs(hash >>> 0);
}

function normalizeTicketPrefix(value) {
  const normalized = String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase();

  return (normalized.slice(0, 3) || 'TKT').padEnd(3, 'X');
}

function slugifySegment(value, fallback) {
  const segment = String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return segment || fallback;
}

export function formatTicketMoney(value, currency = 'XOF') {
  return `${new Intl.NumberFormat('fr-FR').format(toAmount(value))} ${currency}`;
}

export function getTicketStatusLabel(status) {
  const normalized = String(status || '').toUpperCase();

  if (normalized === 'ISSUED') {
    return 'Billet valide';
  }

  if (normalized === 'USED') {
    return 'Billet utilise';
  }

  if (normalized === 'CANCELLED') {
    return 'Billet annule';
  }

  if (normalized === 'REFUNDED') {
    return 'Billet rembourse';
  }

  if (normalized === 'EXPIRED') {
    return 'Billet expire';
  }

  return 'Billet en verification';
}

export function getTicketStatusTone(status) {
  const normalized = String(status || '').toUpperCase();

  if (normalized === 'ISSUED') {
    return 'positive';
  }

  if (normalized === 'USED' || normalized === 'EXPIRED') {
    return 'neutral';
  }

  return 'warning';
}

export function formatTicketPurchaseDate(value) {
  const date = toDate(value);

  if (!date) {
    return 'Date d\'achat non disponible';
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

export function buildTicketBookingNumber(ticket) {
  const source = `${ticket?.id || ''}|${ticket?.issuedAt || ticket?.createdAt || ''}`;
  const number = (hashText(source) % 9000) + 1000;

  return String(number).padStart(4, '0');
}

export function buildTicketShortCode(ticket) {
  const source = `${ticket?.id || ''}|${ticket?.eventId || ticket?.event?.id || ''}|${ticket?.issuedAt || ''}`;
  return hashText(source).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
}

export function buildTicketDisplayReference(ticket) {
  const issuedAt = toDate(ticket?.issuedAt || ticket?.createdAt) || new Date();
  const prefix = normalizeTicketPrefix(ticket?.eventTicketType?.name || 'Billet');
  const year = issuedAt.getFullYear();
  const bookingNumber = buildTicketBookingNumber(ticket);

  return `${prefix}-${year}-${bookingNumber}`;
}

export function buildEventReference(ticket) {
  const eventSlug = String(ticket?.event?.slug || '').trim();

  if (eventSlug) {
    return eventSlug;
  }

  const seed = hashText(`${ticket?.event?.title || ''}|${ticket?.event?.startAt || ''}|${ticket?.event?.location || ''}`)
    .toString(36)
    .slice(0, 8);

  return `evt-${seed || 'ticket'}`;
}

export function buildTicketPathReference(ticket) {
  const displayReference = buildTicketDisplayReference(ticket);
  const shortCode = buildTicketShortCode(ticket);

  return `${slugifySegment(displayReference, 'billet')}-${shortCode.toLowerCase()}`;
}

export function mapTicketForDisplay(ticket) {
  const event = ticket?.event || {};
  const ticketType = ticket?.eventTicketType || {};
  const status = String(ticket?.status || 'ISSUED').toUpperCase();
  const pricePaid = toAmount(ticketType?.price || 0);
  const currency = String(ticketType?.currency || 'XOF').toUpperCase();
  const eventRef = buildEventReference(ticket);
  const displayReference = buildTicketDisplayReference(ticket);
  const bookingNumber = buildTicketBookingNumber(ticket);
  const shortTicketCode = buildTicketShortCode(ticket);

  return {
    id: ticket?.id || '',
    eventId: ticket?.eventId || event?.id || '',
    eventRef,
    ticketRef: buildTicketPathReference(ticket),
    eventSlug: String(event?.slug || '').trim(),
    eventName: event?.title || 'Evenement',
    eventDateLabel: formatEventDateLabel(event?.startAt, 'fr-FR'),
    eventTimeLabel: formatEventTimeLabel(event?.startAt, event?.endAt, 'fr-FR') || 'Horaire a confirmer',
    eventLocation: event?.location || 'Lieu a confirmer',
    eventImage: resolveEventImage(event, 0),
    ticketTypeName: ticketType?.name || 'Billet',
    quantity: 1,
    status,
    statusLabel: getTicketStatusLabel(status),
    statusTone: getTicketStatusTone(status),
    paymentStatusLabel: 'Paiement confirme',
    holderName: String(ticket?.beneficiaryName || '').trim() || 'Detenteur non renseigne',
    purchaseDateLabel: formatTicketPurchaseDate(ticket?.issuedAt || ticket?.createdAt),
    issuedAt: ticket?.issuedAt || ticket?.createdAt || null,
    pricePaid,
    currency,
    pricePaidLabel: formatTicketMoney(pricePaid, currency),
    displayReference,
    shortTicketCode,
    bookingNumber,
    trustMessage: 'Presentez simplement ce billet a l entree.',
    scanMessage: 'Le QR code peut etre scanne directement depuis cette page.',
    raw: ticket
  };
}

export function groupTicketsByEvent(rawTickets) {
  const displayTickets = Array.isArray(rawTickets) ? rawTickets.map(mapTicketForDisplay) : [];
  const groupsByEvent = new Map();

  for (const ticket of displayTickets) {
    const key = ticket.eventRef;
    const existingGroup = groupsByEvent.get(key);

    if (existingGroup) {
      existingGroup.tickets.push(ticket);
      existingGroup.quantity += 1;
      existingGroup.totalPaid += ticket.pricePaid;
      existingGroup.ticketTypeNames.add(ticket.ticketTypeName);
      continue;
    }

    groupsByEvent.set(key, {
      eventRef: key,
      eventId: ticket.eventId,
      eventSlug: ticket.eventSlug,
      eventName: ticket.eventName,
      eventDateLabel: ticket.eventDateLabel,
      eventTimeLabel: ticket.eventTimeLabel,
      eventLocation: ticket.eventLocation,
      eventImage: ticket.eventImage,
      quantity: 1,
      totalPaid: ticket.pricePaid,
      ticketTypeNames: new Set([ticket.ticketTypeName]),
      tickets: [ticket]
    });
  }

  const groups = Array.from(groupsByEvent.values()).map((group) => ({
    ...group,
    ticketTypeLabel: Array.from(group.ticketTypeNames.values()).join(', '),
    statusTone: group.tickets.some((ticket) => ticket.statusTone === 'warning')
      ? 'warning'
      : group.tickets.some((ticket) => ticket.statusTone === 'neutral')
        ? 'neutral'
        : 'positive',
    statusLabel: group.tickets.some((ticket) => ticket.statusTone === 'warning')
      ? 'Statut a verifier'
      : group.tickets.some((ticket) => ticket.statusTone === 'neutral')
        ? 'Billet confirme'
        : 'Billet valide',
    totalPaidLabel: formatTicketMoney(group.totalPaid, group.tickets[0]?.currency || 'XOF')
  }));

  groups.sort((left, right) => {
    const leftTime = toDate(left.tickets[0]?.issuedAt)?.getTime() || 0;
    const rightTime = toDate(right.tickets[0]?.issuedAt)?.getTime() || 0;
    return rightTime - leftTime;
  });

  return groups;
}
