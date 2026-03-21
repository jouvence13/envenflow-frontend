import test from 'node:test';
import assert from 'node:assert/strict';
import {
  contestStatusLabel,
  liveStatusLabel,
  mapContestToHomeCard,
  mapProductToHomeCard
} from './publicContentPresentation.js';

test('contestStatusLabel maps known statuses', () => {
  assert.equal(contestStatusLabel('VOTING_OPEN'), 'Vote en cours');
  assert.equal(contestStatusLabel('CLOSED'), 'Termine');
});

test('liveStatusLabel maps known statuses', () => {
  assert.equal(liveStatusLabel('LIVE'), 'En direct');
  assert.equal(liveStatusLabel('ENDED'), 'Termine');
});

test('mapProductToHomeCard transforms marketplace product to legacy home card format', () => {
  const card = mapProductToHomeCard({
    id: 'p1',
    name: 'Maillot Test',
    category: 'JERSEY',
    store: 'Shop Test',
    image: 'https://example.com/img.jpg',
    price: 10000,
    oldPrice: 12000
  });

  assert.equal(card.id, 'p1');
  assert.equal(card.title.fr, 'Maillot Test');
  assert.equal(card.discount, '-17%');
  assert.equal(card.newPrice, '10 000 XOF');
});

test('mapContestToHomeCard transforms API contest with counts', () => {
  const card = mapContestToHomeCard({
    id: 'c1',
    title: 'Concours Test',
    category: 'Talent',
    votePrice: '500.00',
    subtitle: 'Description',
    bannerImageUrl: 'https://example.com/banner.jpg',
    _count: {
      candidates: 3,
      votes: 25
    }
  });

  assert.equal(card.id, 'c1');
  assert.equal(card.title.fr, 'Concours Test');
  assert.equal(card.votePrice, '500 XOF / vote');
  assert.equal(card.candidates, 3);
  assert.equal(card.votes, 25);
});
