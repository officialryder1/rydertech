import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml } from './escapeHtml.ts';
import { computeRevLeak, USD_NGN } from './revLeak.ts';

test('escapes HTML in lead fields', () => {
	assert.equal(escapeHtml('<a href="x">&'), '&#60;a href=&#34;x&#34;&#62;&#38;');
});

test('the same leak gets the same severity in USD and NGN', () => {
	const base = { monthlyVisitors: 2000, conversionRate: 2, loadTimeSeconds: 3 };
	const ngn = computeRevLeak({ ...base, avgOrderValue: 100 * USD_NGN, currency: 'NGN' });
	const usd = computeRevLeak({ ...base, avgOrderValue: 100, currency: 'USD' });
	assert.equal(usd.severity, ngn.severity);
});
