// Run with: node --test src/lib/home/logic.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-ignore: node --test needs the .ts extension
import { ORDERS, orderSteps, scanTicket, raceStatus, yearlyCost } from './logic.ts';

test('a ticket gets in once', () => {
	const first = scanTicket([], 'ada');
	assert.equal(first.verdict, 'ok');
	const again = scanTicket(first.inside, 'ada');
	assert.equal(again.verdict, 'used');
	assert.equal(again.inside.length, 1);
	assert.equal(scanTicket(first.inside, 'fake').verdict, 'unknown');
});

test('a short order never gets a payment link', () => {
	assert.equal(orderSteps(ORDERS[1])[3][0], 'Holds the payment link');
	assert.equal(orderSteps(ORDERS[0])[3][0], 'Creates a payment link');
});

test('results are official only after two approvals', () => {
	assert.match(raceStatus('done', 0), /^Provisional/);
	assert.match(raceStatus('done', 1), /Still provisional/);
	assert.match(raceStatus('done', 2), /^Official/);
});

test('yearly cost is 52 weeks', () => {
	assert.equal(yearlyCost(20, 2000), 2_080_000);
});
