import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exactPattern } from './emailPattern.ts';
import { LIMITS, memoryTake } from './usageLimit.ts';

test('an address is matched literally when checking for duplicates', () => {
	assert.equal(exactPattern('a_b%c@x.com'), 'a\\_b\\%c@x.com');
});

test('one visitor is stopped, and welcome emails are capped for everyone together', () => {
	const now = Date.now();
	for (let i = 0; i < LIMITS.email.short; i++) assert.equal(memoryTake('email', 'v', LIMITS.email, now), 'ok');
	assert.equal(memoryTake('email', 'v', LIMITS.email, now), 'short');
	assert.equal(memoryTake('email', 'other', LIMITS.email, now), 'ok');
	for (let i = 0; i < LIMITS.welcome.total; i++) assert.equal(memoryTake('welcome', 'all', LIMITS.welcome, now), 'ok');
	assert.notEqual(memoryTake('welcome', 'all', LIMITS.welcome, now), 'ok');
});
