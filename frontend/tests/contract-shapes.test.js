import test from 'node:test';
import assert from 'node:assert/strict';
import { normHead, normPassage } from '../src/lib/contract.js';

test('head carries the concurrency revision', () => {
  const head = normHead(new Map([['seeded', true], ['title', 'North Door'], ['headId', 'p-3'], ['length', 3]]));
  assert.equal(head.headId, 'p-3');
  assert.equal(head.length, 3);
});

test('passage exposes source head and validator audit', () => {
  const row = normPassage({ id: 'p-2', basedOn: 'p-1', validatorAudit: { thresholds: 'checked' } });
  assert.equal(row.basedOn, 'p-1');
  assert.equal(row.validatorAudit.thresholds, 'checked');
});
