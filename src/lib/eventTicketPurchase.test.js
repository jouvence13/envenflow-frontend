import test from 'node:test';
import assert from 'node:assert/strict';
import { getRemainingTicketCount, isTicketSaleWindowOpen } from './eventTicketPurchase.js';

test('getRemainingTicketCount computes available quantity safely', () => {
  assert.equal(getRemainingTicketCount({ stock: 100, reserved: 5, sold: 8 }), 87);
  assert.equal(getRemainingTicketCount({ stock: 10, reserved: 5, sold: 20 }), 0);
  assert.equal(getRemainingTicketCount(null), 0);
});

test('isTicketSaleWindowOpen validates sales window bounds', () => {
  const now = new Date('2026-03-16T12:00:00.000Z');

  assert.equal(
    isTicketSaleWindowOpen(
      {
        salesStart: '2026-03-16T10:00:00.000Z',
        salesEnd: '2026-03-16T13:00:00.000Z'
      },
      now
    ),
    true
  );

  assert.equal(
    isTicketSaleWindowOpen(
      {
        salesStart: '2026-03-16T12:01:00.000Z'
      },
      now
    ),
    false
  );

  assert.equal(
    isTicketSaleWindowOpen(
      {
        salesEnd: '2026-03-16T11:59:59.000Z'
      },
      now
    ),
    false
  );
});
