import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memoryTake, LIMITS } from './raterLimit.ts';

test('limits one visitor in a short burst and over a day, and everyone together', () => {
	const t0 = 1_000_000;
	for (let i = 0; i < LIMITS.short; i++) assert.equal(memoryTake('a', t0), 'ok');
	assert.equal(memoryTake('a', t0 + 1), 'short');
	assert.equal(memoryTake('b', t0 + 1), 'ok');

	// Ten-minute steps free the burst limit until the daily one is reached.
	let now = t0;
	for (let taken = LIMITS.short; taken < LIMITS.day; taken++) assert.equal(memoryTake('a', (now += 600_000)), 'ok');
	assert.equal(memoryTake('a', (now += 600_000)), 'day');

	const next = now + 86_400_000;
	for (let i = 0; i < LIMITS.total; i++) assert.equal(memoryTake(`v${i}`, next), 'ok');
	assert.equal(memoryTake('new', next), 'total');
});
