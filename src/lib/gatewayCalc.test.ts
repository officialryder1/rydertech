import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateGateways } from './gatewayCalc.ts';

// Monthly fee per gateway for 100 transactions of one size and one channel.
function fees(avgTicket: number, channel: 'transferPct' | 'cardPct' | 'intCardPct') {
  const input = { monthlyVolume: avgTicket * 100, avgTicket, transferPct: 0, cardPct: 0, intCardPct: 0, [channel]: 100 };
  return Object.fromEntries(calculateGateways(input).gateways.map((g) => [g.id, g.monthlyFee]));
}

test('local card rates, caps and the small-payment waiver', () => {
  assert.deepEqual(fees(10_000, 'cardPct'), { paystack: 25_000, flutterwave: 20_000, monnify: 15_000, interswitch: 15_000 });
  assert.equal(fees(500_000, 'cardPct').paystack, 200_000); // capped at 2,000 each
  assert.equal(fees(500_000, 'cardPct').monnify, 200_000);
  assert.equal(fees(500_000, 'cardPct').flutterwave, 1_000_000); // no cap published
  assert.equal(fees(2_000, 'cardPct').paystack, 3_000); // flat ₦100 waived
});

test('transfer and international rates', () => {
  assert.equal(fees(100_000, 'transferPct').paystack, 30_000); // capped at 300 each
  assert.equal(fees(10_000, 'intCardPct').paystack, 49_000);
  assert.equal(fees(10_000, 'intCardPct').flutterwave, 48_000);
  assert.equal(fees(10_000, 'intCardPct').monnify, 40_000);
});

test('an unconfirmed price is never recommended', () => {
  const r = calculateGateways({ monthlyVolume: 10_000_000, avgTicket: 25_000, transferPct: 0, cardPct: 50, intCardPct: 50 });
  assert.equal(r.gateways[0].id, 'interswitch');
  assert.equal(r.cheapestGateway.confirmed, true);
});
