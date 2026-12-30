import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paysForReport } from './clauseScanPayment.ts';
import { LIMITS, memoryTake } from './usageLimit.ts';

const now = Date.parse('2027-01-01T12:00:00Z');
const good = {
	status: 'success',
	amount: 250_000,
	currency: 'NGN',
	reference: 'clausescan-abc',
	paid_at: '2027-01-01T11:00:00Z',
	metadata: { product: 'clausescan' }
};

test('accepts a recent, fully paid ClauseScan payment', () => {
	assert.equal(paysForReport(good, now), true);
	assert.equal(paysForReport({ ...good, metadata: JSON.stringify(good.metadata) }, now), true);
});

test('rejects anything else', () => {
	for (const bad of [
		{ status: 'failed' },
		{ amount: 100 },
		{ currency: 'USD' },
		{ reference: 'ryd_course_1' },
		{ metadata: { product: 'course' } },
		{ metadata: null },
		{ paid_at: '2026-12-25T00:00:00Z' },
		{ paid_at: undefined }
	])
		assert.equal(paysForReport({ ...good, ...bad }, now), false, JSON.stringify(bad));
	assert.equal(paysForReport(undefined, now), false);
});

test('one payment reference stops after its limit, and buckets are separate', () => {
	const limit = LIMITS.paidReference;
	for (let i = 0; i < limit.short; i++) assert.equal(memoryTake('paidReference', 'ref', limit, now), 'ok');
	assert.equal(memoryTake('paidReference', 'ref', limit, now), 'short');
	assert.equal(memoryTake('scan', 'ref', LIMITS.scan, now), 'ok');
});
