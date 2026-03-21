import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEventDetailsPath,
  formatEventPriceLabel,
  getEventCategoryMetadata,
  normalizeEventCardData
} from './eventPresentation.js';

test('buildEventDetailsPath encodes the slug in the query string', () => {
  assert.equal(buildEventDetailsPath('concert benin 2026'), '/event-details?slug=concert%20benin%202026');
});

test('getEventCategoryMetadata maps known labels and falls back safely', () => {
  assert.equal(getEventCategoryMetadata('Gastronomie').id, 'food');
  assert.equal(getEventCategoryMetadata('Inconnu').id, 'concerts');
});

test('formatEventPriceLabel returns a free label when there are no tickets', () => {
  assert.equal(formatEventPriceLabel([], 'fr-FR'), 'Gratuit');
});

test('normalizeEventCardData produces a real card model from API data', () => {
  const event = normalizeEventCardData({
    id: 'evt_1',
    slug: 'concert-porto-novo',
    title: 'Concert Porto-Novo',
    shortDescription: 'Concerts',
    location: 'Porto-Novo',
    startAt: '2026-04-14T18:00:00.000Z',
    endAt: '2026-04-14T20:00:00.000Z',
    isFeatured: true,
    ticketTypes: [{ price: '2500.00' }]
  });

  assert.equal(event.slug, 'concert-porto-novo');
  assert.equal(event.categoryId, 'concerts');
  assert.equal(event.href, '/event-details?slug=concert-porto-novo');
  assert.equal(event.price.fr, 'A partir de 2 500 FCFA');
});
