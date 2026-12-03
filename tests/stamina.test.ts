import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseProfile } from '../src/shared/player';
import {
  HEART_REGEN_MS,
  MAX_HEARTS,
  addHearts,
  fullStamina,
  nextHeartAt,
  parseStamina,
  settleStamina,
  spendHeart,
} from '../src/shared/stamina';

const T0 = Date.UTC(2026, 11, 3, 12);

test('new players start with five hearts and no countdown', () => {
  assert.equal(parseProfile(undefined).stamina.hearts, MAX_HEARTS);
  assert.equal(nextHeartAt(fullStamina(), T0), null);
});

test('spending from a full bar starts the 30 minute refill clock', () => {
  const spent = spendHeart(fullStamina(), T0);
  assert.ok(spent);
  assert.equal(spent.hearts, 4);
  assert.equal(nextHeartAt(spent, T0), T0 + HEART_REGEN_MS);
  assert.equal(settleStamina(spent, T0 + HEART_REGEN_MS - 1).hearts, 4);
  assert.equal(settleStamina(spent, T0 + HEART_REGEN_MS).hearts, 5);
});

test('hearts refill one at a time and keep partial progress', () => {
  let stamina = fullStamina();
  for (let i = 0; i < 5; i += 1) {
    const next = spendHeart(stamina, T0);
    assert.ok(next);
    stamina = next;
  }
  assert.equal(stamina.hearts, 0);
  assert.equal(spendHeart(stamina, T0), null, 'cannot spend at zero');

  const later = T0 + 2 * HEART_REGEN_MS + 10 * 60_000;
  const settled = settleStamina(stamina, later);
  assert.equal(settled.hearts, 2);
  // 10 minutes into the third heart: 20 minutes left.
  assert.equal(nextHeartAt(stamina, later), T0 + 3 * HEART_REGEN_MS);

  // Spending below full doesn't reset progress on the heart that is refilling.
  const spent = spendHeart(stamina, later);
  assert.ok(spent);
  assert.equal(spent.hearts, 1);
  assert.equal(nextHeartAt(spent, later), T0 + 3 * HEART_REGEN_MS);
});

test('refills stop at the maximum', () => {
  const empty = { hearts: 0, regenFrom: T0 };
  assert.equal(settleStamina(empty, T0 + 100 * HEART_REGEN_MS).hearts, MAX_HEARTS);
  assert.equal(addHearts(empty, 5, T0).hearts, 5);
  assert.equal(addHearts({ hearts: 3, regenFrom: T0 }, 5, T0).hearts, 5);
  assert.equal(addHearts({ hearts: 3, regenFrom: T0 }, 1, T0).hearts, 4);
});

test('stored stamina is sanitised', () => {
  assert.deepEqual(parseStamina({ hearts: 99, regenFrom: 5 }), { hearts: MAX_HEARTS, regenFrom: 5 });
  assert.deepEqual(parseStamina({ hearts: -3, regenFrom: -1 }), { hearts: 0, regenFrom: 0 });
  assert.deepEqual(parseStamina('junk'), fullStamina());
});
