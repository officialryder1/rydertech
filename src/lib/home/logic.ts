// Pure logic behind the homepage demos, kept apart from the UI so it can be tested.
// Everything here is a simulation with sample data; nothing is sent anywhere.

export const ORDERS = [
	{
		msg: 'Abeg, I want 2 cartons of malt for Saturday.',
		got: 'Malt, 2 cartons, Saturday',
		stock: 'Enough in stock',
		ok: true,
		reply: 'No wahala. 2 cartons of malt for Saturday. Here is your payment link.'
	},
	{
		msg: 'Good morning. Can you send 5 bags of rice tomorrow?',
		got: 'Rice, 5 bags, tomorrow',
		stock: 'Only 3 bags left',
		ok: false,
		reply: 'Good morning. We have only 3 bags of rice left. Should we send 3 tomorrow?'
	},
	{
		msg: 'Una still dey open? I need 1 crate of eggs today.',
		got: 'Eggs, 1 crate, today',
		stock: 'Enough in stock',
		ok: true,
		reply: 'We dey open. 1 crate of eggs for today. Here is your payment link.'
	}
];

export function orderSteps(order: (typeof ORDERS)[number]) {
	return [
		['Reads the message', 'English or Pidgin'],
		['Pulls out the order', order.got],
		['Checks stock', order.stock],
		order.ok
			? ['Creates a payment link', 'Sample link, ready to send']
			: ['Holds the payment link', 'No charge until the customer agrees'],
		['Writes it to the sales sheet', order.ok ? 'Logged as awaiting payment' : 'Logged as waiting for a reply']
	];
}

export type Verdict = 'ok' | 'used' | 'unknown';

/** A ticket gets in once. `inside` is never mutated. */
export function scanTicket(inside: string[], code: string): { verdict: Verdict; inside: string[] } {
	if (code === 'fake') return { verdict: 'unknown', inside };
	if (inside.includes(code)) return { verdict: 'used', inside };
	return { verdict: 'ok', inside: [...inside, code] };
}

export const LANES = [
	{ n: 3, time: 10.58 },
	{ n: 4, time: 10.41 },
	{ n: 5, time: 10.66 },
	{ n: 6, time: 10.8 }
];

export function raceStatus(phase: 'ready' | 'running' | 'done', approvals: number) {
	if (phase === 'ready') return 'Nothing is published until two officials agree.';
	if (phase === 'running') return 'Timing the finish.';
	if (approvals === 0) return 'Provisional. Lane 4 first. The public board shows nothing official yet.';
	if (approvals === 1) return 'One approval in. Still provisional.';
	return 'Official. Published to the public board.';
}

export const yearlyCost = (hoursPerWeek: number, hourlyRate: number) => hoursPerWeek * hourlyRate * 52;

export const naira = (n: number) => '₦' + Math.round(n).toLocaleString('en-NG');
