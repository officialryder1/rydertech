import { CLAUSESCAN_PRICE_NGN, CLAUSESCAN_PRODUCT } from './clauseScan.ts';

export const REFERENCE_PREFIX = 'clausescan-';
const VALID_FOR_MS = 86_400_000;

type Transaction = {
	status?: string;
	amount?: number;
	currency?: string;
	reference?: string;
	paid_at?: string;
	metadata?: { product?: string } | string | null;
};

/** Is this Paystack transaction a recent, fully paid ClauseScan report? */
export function paysForReport(tx: Transaction | undefined, now = Date.now()): boolean {
	if (!tx || tx.status !== 'success' || tx.currency !== 'NGN') return false;
	// At least the price: Paystack adds its fee to the amount when the customer bears it.
	if (!(Number(tx.amount) >= CLAUSESCAN_PRICE_NGN * 100)) return false;
	if (!tx.reference?.startsWith(REFERENCE_PREFIX)) return false;
	const metadata = typeof tx.metadata === 'string' ? safeParse(tx.metadata) : tx.metadata;
	if (metadata?.product !== CLAUSESCAN_PRODUCT) return false;
	const age = now - Date.parse(tx.paid_at ?? '');
	return age >= -600_000 && age <= VALID_FOR_MS;
}

function safeParse(value: string): { product?: string } | null {
	try {
		return JSON.parse(value);
	} catch {
		return null;
	}
}
