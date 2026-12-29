/**
 * Nigerian Payment Gateway Fee Calculator. Pure functions, unit-tested.
 * Fees are before VAT. When a provider changes its prices, update RATES and RATES_CHECKED.
 */

export const RATES_CHECKED = '30 December 2026';

export interface GatewayInput {
  monthlyVolume: number; // in NGN
  avgTicket: number; // in NGN
  transferPct: number; // 0-100 share of bank transfers / virtual accounts
  cardPct: number; // 0-100 share of local debit/credit cards
  intCardPct: number; // 0-100 share of international cards
}

type GatewayId = 'paystack' | 'flutterwave' | 'monnify' | 'interswitch';

interface Rate {
  id: GatewayId;
  name: string;
  /** false when we could not read the provider's own price page */
  confirmed: boolean;
  source: string;
  payoutSpeed: string;
  /** fee in naira for one transaction of this size */
  transfer: (amount: number) => number;
  card: (amount: number) => number;
  international: (amount: number) => number;
}

const RATES: Rate[] = [
  {
    id: 'paystack',
    name: 'Paystack',
    confirmed: true,
    source: 'https://paystack.com/pricing',
    payoutSpeed: 'Next working day',
    // Dedicated virtual accounts
    transfer: (a) => Math.min(a * 0.01, 300),
    card: (a) => Math.min(a * 0.015 + (a < 2500 ? 0 : 100), 2000),
    international: (a) => a * 0.039 + 100
  },
  {
    id: 'flutterwave',
    name: 'Flutterwave',
    confirmed: true,
    source: 'https://flutterwave.com/ng/pricing',
    payoutSpeed: 'Next day',
    transfer: (a) => a * 0.02,
    card: (a) => a * 0.02,
    international: (a) => a * 0.048
  },
  {
    id: 'monnify',
    name: 'Monnify',
    confirmed: true,
    source: 'https://monnify.com/pricing',
    payoutSpeed: 'Same day, by 10pm',
    transfer: (a) => Math.min(a * 0.015, 2000),
    card: (a) => Math.min(a * 0.015, 2000),
    international: (a) => a * 0.04
  },
  {
    id: 'interswitch',
    name: 'Interswitch',
    confirmed: false,
    source: 'https://www.interswitchgroup.com',
    payoutSpeed: 'Next day',
    transfer: (a) => Math.min(a * 0.015, 2000),
    card: (a) => Math.min(a * 0.015, 2000),
    international: (a) => a * 0.038
  }
];

export interface GatewayResultItem {
  id: GatewayId;
  name: string;
  confirmed: boolean;
  source: string;
  monthlyFee: number;
  annualFee: number;
  effectiveRatePct: number;
  payoutSpeed: string;
  /** fee on one payment of the average size */
  perPayment: { transfer: number; card: number; international: number };
}

export interface EngineResult {
  monthlyVolume: number;
  totalTransactionsPerMonth: number;
  gateways: GatewayResultItem[];
  cheapestGateway: GatewayResultItem;
  fastestGateway: GatewayResultItem;
  maxAnnualSavings: number;
  verdict: string;
  recommendations: string[];
}

export function calculateGateways(input: GatewayInput): EngineResult {
  const monthlyVolume = Math.max(0, input.monthlyVolume);
  const avgTicket = Math.max(500, input.avgTicket);
  const totalTx = monthlyVolume / avgTicket;

  const clamp = (n: number) => Math.max(0, Math.min(100, n));
  const transfer = clamp(input.transferPct);
  const card = clamp(input.cardPct);
  const international = clamp(input.intCardPct);
  // The sliders need not add up to 100.
  const sum = transfer + card + international;
  const [t, c, i] = sum > 0 ? [transfer / sum, card / sum, international / sum] : [0.5, 0.4, 0.1];

  const gateways: GatewayResultItem[] = RATES.map((r) => {
    const monthly = totalTx * (t * r.transfer(avgTicket) + c * r.card(avgTicket) + i * r.international(avgTicket));
    return {
      id: r.id,
      name: r.name,
      confirmed: r.confirmed,
      source: r.source,
      payoutSpeed: r.payoutSpeed,
      perPayment: {
        transfer: Math.round(r.transfer(avgTicket)),
        card: Math.round(r.card(avgTicket)),
        international: Math.round(r.international(avgTicket))
      },
      monthlyFee: Math.round(monthly),
      annualFee: Math.round(monthly * 12),
      effectiveRatePct: monthlyVolume > 0 ? Number(((monthly / monthlyVolume) * 100).toFixed(2)) : 0
    };
  }).sort((a, b) => a.annualFee - b.annualFee);

  // Only confirmed prices are recommended or used for savings.
  const confirmed = gateways.filter((g) => g.confirmed);
  const cheapest = confirmed[0];
  const maxSavings = confirmed[confirmed.length - 1].annualFee - cheapest.annualFee;
  const fastest = gateways.find((g) => g.id === 'monnify')!;
  const naira = (n: number) => `₦${n.toLocaleString('en-US')}`;

  return {
    monthlyVolume,
    totalTransactionsPerMonth: Math.round(totalTx),
    gateways,
    cheapestGateway: cheapest,
    fastestGateway: fastest,
    maxAnnualSavings: maxSavings,
    verdict: `For this mix, ${cheapest.name} has the lowest fees: up to ${naira(maxSavings)} a year less than the dearest option compared.`,
    recommendations: [
      'For bank transfers, compare virtual account pricing first: Paystack caps it at ₦300 a transaction.',
      'Confirm payments automatically with webhooks, so nobody checks them by hand.',
      'If you process large volumes, ask your provider for a negotiated rate.',
      'A second gateway as backup keeps checkout working when one has downtime.'
    ]
  };
}
