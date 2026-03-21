import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTicketBookingNumber,
  buildTicketDisplayReference,
  buildTicketShortCode,
  mapTicketForDisplay,
  groupTicketsByEvent
} from './ticketPresentation.js';

const SAMPLE_TICKET = {
  id: 'cmmuz2oh40007fn48hf9pl5uc',
  eventId: 'evt_01',
  status: 'ISSUED',
  beneficiaryName: 'Awa Kouassi',
  issuedAt: '2026-03-17T10:20:00.000Z',
  event: {
    id: 'evt_01',
    slug: 'concert-cotonou-2026',
    title: 'Concert Cotonou 2026',
    startAt: '2026-04-01T18:00:00.000Z',
    endAt: '2026-04-01T22:00:00.000Z',
    location: 'Palais des Congres'
  },
  eventTicketType: {
    name: 'VIP',
    price: '15000',
    currency: 'XOF'
  }
};

test('ticket display helpers generate stable short user references', () => {
  const bookingNumber = buildTicketBookingNumber(SAMPLE_TICKET);
  const shortCode = buildTicketShortCode(SAMPLE_TICKET);
  const displayReference = buildTicketDisplayReference(SAMPLE_TICKET);

  assert.match(bookingNumber, /^\d{4}$/);
  assert.match(shortCode, /^[A-Z0-9]{6}$/);
  assert.match(displayReference, /^VIP-2026-\d{4}$/);
  assert.equal(displayReference.includes(SAMPLE_TICKET.id), false);
});

test('mapTicketForDisplay hides technical identifiers from public labels', () => {
  const display = mapTicketForDisplay(SAMPLE_TICKET);

  assert.equal(display.statusLabel, 'Billet valide');
  assert.equal(display.paymentStatusLabel, 'Paiement confirme');
  assert.equal(display.displayReference.includes(SAMPLE_TICKET.id), false);
  assert.equal(display.bookingNumber.includes('cmmu'), false);
});

test('groupTicketsByEvent aggregates quantity and total per event', () => {
  const secondTicket = {
    ...SAMPLE_TICKET,
    id: 'cmmuz2oh40007fn48hf9pl5ud'
  };

  const groups = groupTicketsByEvent([SAMPLE_TICKET, secondTicket]);

  assert.equal(groups.length, 1);
  assert.equal(groups[0].quantity, 2);
  assert.equal(groups[0].totalPaid, 30000);
});
