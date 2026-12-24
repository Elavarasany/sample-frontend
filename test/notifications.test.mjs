import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeNotifications } from '../src/notifications.js';

test('providers receive new requests and cancellations once', () => {
  const requests = [{ id: 'a', status: 'PENDING', serviceTitle: 'Taxi' }];
  const first = mergeNotifications([], 'provider', requests, 10);
  assert.equal(first.length, 1);
  assert.equal(first[0].receivedAt, 10);
  const read = first.map(item => ({ ...item, read: true }));
  assert.deepEqual(mergeNotifications(read, 'provider', requests, 20), read);
  const cancelled = mergeNotifications(read, 'provider', [{ id: 'a', status: 'CANCELLED' }], 30);
  assert.equal(cancelled.length, 2);
  assert.equal(cancelled[0].status, 'CANCELLED');
});

test('customers receive status updates and no duplicate pending notification', () => {
  assert.equal(mergeNotifications([], 'customer', [{ id: 'a', status: 'PENDING' }]).length, 0);
  const confirmed = mergeNotifications([], 'customer', [{ id: 'a', status: 'ACCEPTED' }], 10);
  assert.equal(confirmed[0].role, 'customer');
  assert.equal(mergeNotifications(confirmed, 'customer', [{ id: 'a', status: 'ACCEPTED' }]).length, 1);
  assert.equal(mergeNotifications(confirmed, 'customer', [{ id: 'b', status: 'DECLINED' }]).length, 2);
});
