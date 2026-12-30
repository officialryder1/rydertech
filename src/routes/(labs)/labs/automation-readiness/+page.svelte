<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { sendLeadEmail } from '$lib/email';
	import { USD_NGN } from '$lib/revLeak';
	import {
		computeDrain,
		formatMoney,
		recommendStack,
		type TaskInput,
		type EngineResult
	} from '$lib/opsDrain';
	import { scoreLead } from '$lib/leadScore';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { tick } from 'svelte';
	import { reveal, reducedMotion } from '$lib/home/motion';
	import '$lib/styles/brand.css';

// ---- Nigerian SMB Workflow Presets by Category ----
interface WorkflowPreset extends Omit<TaskInput, 'id'> {
	category: 'finance' | 'operations' | 'sales' | 'support' | 'hr' | 'logistics';
	description: string;
	nigerianContext: string;
}

const WORKFLOW_PRESETS: WorkflowPreset[] = [
	// Finance
	{ label: 'Invoice generation & dispatch', people: 2, minutesEach: 25, frequency: 'daily', errorRatePct: 15, automatablePct: 90, category: 'finance', description: 'Creating PDF invoices, emailing clients, tracking payment status', nigerianContext: 'Paystack/Flutterwave webhooks can auto-generate & send invoices' },
	{ label: 'Expense recording & categorization', people: 1, minutesEach: 45, frequency: 'weekly', errorRatePct: 12, automatablePct: 85, category: 'finance', description: 'Manual entry of receipts, bank statements, categorizing for tax', nigerianContext: 'OCR + bank API integration eliminates keystroke entry' },
	{ label: 'Monthly reconciliation', people: 2, minutesEach: 180, frequency: 'monthly', errorRatePct: 20, automatablePct: 80, category: 'finance', description: 'Matching bank statements to invoices, chasing discrepancies', nigerianContext: 'Auto-reconciliation via Paystack/Monnify APIs + accounting sync' },
	{ label: 'Payroll processing', people: 1, minutesEach: 120, frequency: 'monthly', errorRatePct: 8, automatablePct: 75, category: 'finance', description: 'Calculating salaries, deductions, generating payslips, statutory filings', nigerianContext: 'Pension (PenCom), NHF, PAYE calculations can be fully automated' },

	// Operations
	{ label: 'Client onboarding & KYC', people: 2, minutesEach: 90, frequency: 'weekly', errorRatePct: 18, automatablePct: 80, category: 'operations', description: 'Collecting documents, verification, contract signing, account setup', nigerianContext: 'Self-serve portal + BVN/NIN verification API + DocuSign' },
	{ label: 'Inventory tracking & stock alerts', people: 3, minutesEach: 60, frequency: 'daily', errorRatePct: 15, automatablePct: 85, category: 'operations', description: 'Manual counts, low-stock alerts, reorder PO creation', nigerianContext: 'POS/ERP integration with auto-reorder thresholds' },
	{ label: 'Quality checks & compliance logging', people: 2, minutesEach: 40, frequency: 'daily', errorRatePct: 10, automatablePct: 70, category: 'operations', description: 'Checklist completion, photo evidence, regulatory log entries', nigerianContext: 'Mobile forms + auto-submit to regulatory portals (NAFDAC, SON)' },
	{ label: 'Vendor invoice processing', people: 1, minutesEach: 30, frequency: 'daily', errorRatePct: 12, automatablePct: 90, category: 'operations', description: 'Receiving, matching to PO, approval routing, payment scheduling', nigerianContext: '3-way match automation + approval workflow' },

	// Sales
	{ label: 'Lead qualification & routing', people: 2, minutesEach: 30, frequency: 'daily', errorRatePct: 25, automatablePct: 85, category: 'sales', description: 'Scoring inbound leads, assigning to reps, CRM enrichment', nigerianContext: 'AI triage on WhatsApp/email + auto-assign by territory/skill' },
	{ label: 'Proposal & quote generation', people: 1, minutesEach: 60, frequency: 'weekly', errorRatePct: 15, automatablePct: 80, category: 'sales', description: 'Customizing templates, pricing calc, approval, sending', nigerianContext: 'CPQ engine with Nigerian tax/VAT rules built-in' },
	{ label: 'Follow-up sequences & nurture', people: 2, minutesEach: 45, frequency: 'daily', errorRatePct: 30, automatablePct: 90, category: 'sales', description: 'Manual WhatsApp/email follow-ups, meeting scheduling', nigerianContext: 'WhatsApp Business API sequences + Calendly auto-book' },
	{ label: 'Pipeline reporting & forecasting', people: 1, minutesEach: 90, frequency: 'weekly', errorRatePct: 10, automatablePct: 75, category: 'sales', description: 'CRM data cleanup, stage probabilities, forecast roll-up', nigerianContext: 'Auto-sync from WhatsApp/email → CRM → dashboard' },

	// Support
	{ label: 'Support ticket triage & routing', people: 3, minutesEach: 20, frequency: 'daily', errorRatePct: 20, automatablePct: 85, category: 'support', description: 'Reading, categorizing, prioritizing, assigning tickets', nigerianContext: 'AI classification + auto-reply for FAQs, escalate exceptions' },
	{ label: 'Customer onboarding & training', people: 2, minutesEach: 60, frequency: 'weekly', errorRatePct: 15, automatablePct: 70, category: 'support', description: 'Welcome calls, demo scheduling, guide sharing, check-ins', nigerianContext: 'Automated email/WhatsApp drip + video library + progress tracking' },
	{ label: 'Refund & dispute handling', people: 1, minutesEach: 45, frequency: 'weekly', errorRatePct: 18, automatablePct: 75, category: 'support', description: 'Verifying claims, processing refunds, communicating outcomes', nigerianContext: 'Rules engine + Paystack/Flutterwave refund API + auto-notify' },

	// HR
	{ label: 'Leave & attendance tracking', people: 1, minutesEach: 30, frequency: 'daily', errorRatePct: 8, automatablePct: 90, category: 'hr', description: 'Timesheet review, leave balance calc, approval workflows', nigerianContext: 'Biometric/geofence clock-in + auto-accrual + Slack/WhatsApp approvals' },
	{ label: 'Employee onboarding checklist', people: 1, minutesEach: 120, frequency: 'monthly', errorRatePct: 12, automatablePct: 80, category: 'hr', description: 'Offer letter, contracts, asset assignment, system access, orientation', nigerianContext: 'Pension (PenCom) enrollment, HMO, tax registration automation' },
	{ label: 'Performance review cycles', people: 2, minutesEach: 180, frequency: 'monthly', errorRatePct: 10, automatablePct: 60, category: 'hr', description: 'Form distribution, reminder chasing, calibration, documentation', nigerianContext: 'Automated cycle + 360° collection + OKR tracking' },

	// Logistics
	{ label: 'Order processing & fulfillment', people: 3, minutesEach: 40, frequency: 'daily', errorRatePct: 15, automatablePct: 85, category: 'logistics', description: 'Order verification, picking, packing, courier booking, tracking', nigerianContext: 'Shopify/WooCommerce → courier API (GIG, Kwik, SendBox) auto-book' },
	{ label: 'Delivery coordination & proof', people: 2, minutesEach: 35, frequency: 'daily', errorRatePct: 20, automatablePct: 80, category: 'logistics', description: 'Route planning, driver dispatch, POD collection, exception handling', nigerianContext: 'Route optimization + driver app + customer WhatsApp notifications' },
	{ label: 'Returns & reverse logistics', people: 1, minutesEach: 45, frequency: 'weekly', errorRatePct: 25, automatablePct: 70, category: 'logistics', description: 'RMA creation, pickup scheduling, inspection, restock/refund', nigerianContext: 'Self-serve returns portal + courier integration + auto-refund' }
];

const CATEGORY_INFO: Record<string, { label: string }> = {
	finance: { label: 'Finance and accounting' },
	operations: { label: 'Operations' },
	sales: { label: 'Sales and CRM' },
	support: { label: 'Customer support' },
	hr: { label: 'HR and people' },
	logistics: { label: 'Logistics and fulfilment' }
};

const PRESETS_BY_CATEGORY: Record<string, WorkflowPreset[]> = {};
WORKFLOW_PRESETS.forEach(p => {
	if (!PRESETS_BY_CATEGORY[p.category]) PRESETS_BY_CATEGORY[p.category] = [];
	PRESETS_BY_CATEGORY[p.category].push(p);
});

let currency = $state<'NGN' | 'USD'>('NGN');
let hourlyCost = $state(6500);
let buildCost = $state(3_500_000);
let monthlyRunCost = $state(60_000);
let tasks = $state<TaskInput[]>([]);
let selectedCategory = $state<'all' | keyof typeof PRESETS_BY_CATEGORY>('all');
let expandedCategories = $state<Record<string, boolean>>({});

let email = $state('');
let company = $state('');
let businessSize = $state<'micro' | 'small' | 'medium' | 'large'>('small');
let industry = $state('');
let isSubmitting = $state(false);
let unlocked = $state(false);
let error = $state<string | null>(null);
let sendState = $state<'sending' | 'sent' | 'failed'>('sending');
let resultsHeading = $state<HTMLElement>();
let currentStep = $state(1); // 1: diagnose, 2: results
let expectedPayback = $state(18);

const _utmSource = $page.url.searchParams.get('utm_source');
const _utmMedium = $page.url.searchParams.get('utm_medium');
const _utmCampaign = $page.url.searchParams.get('utm_campaign');
const _toolParam = $page.url.searchParams.get('tool');
const leadSource = $derived([
	_utmSource ? `utm:${_utmSource}` : '',
	_toolParam ? `tool:${_toolParam}` : '',
	_utmMedium ? `medium:${_utmMedium}` : '',
	_utmCampaign ? `campaign:${_utmCampaign}` : ''
].filter(Boolean).join('|') || 'direct');

const result = $derived(computeDrain({ hourlyCost, tasks, buildCost, monthlyRunCost }));
const stack = $derived(recommendStack(result.tasks));
const worthIt = $derived(result.paybackMonths !== null && result.paybackMonths <= 18);
const money = (n: number) => formatMoney(n, currency);
const ranked = $derived(result.tasks.filter(t => t.recoverableCost > 0).sort((a, b) => b.recoverableCost - a.recoverableCost));

// One working year is 260 squares. Bigger workloads make each square worth more days.
const YEAR = 260;
const manualDays = $derived(result.totalAnnualHours / 8);
const daysPerSquare = $derived(Math.max(1, Math.ceil(manualDays / YEAR)));
const filled = $derived(Math.ceil(manualDays / daysPerSquare));
const freed = $derived(Math.round(result.recoverableAnnualHours / 8 / daysPerSquare));
const whatsapp = $derived(
	`https://wa.me/2349033147769?text=${encodeURIComponent(
		tasks.length
			? `Hello RyderTech, my automation readiness check shows manual work costing ${money(result.totalAnnualCost)} a year, with ${money(result.recoverableAnnualCost)} recoverable. Top task: ${ranked[0]?.label ?? 'not sure'}. I want help automating it.`
			: 'Hello RyderTech, I want help automating manual work in my business.'
	)}`
);

const leadScoreInput = $derived({
	tool: 'ops_drain' as const,
	impactValue: result.recoverableAnnualCost * (currency === 'USD' ? USD_NGN : 1),
	revenueAtRisk: result.recoverableAnnualCost * (currency === 'USD' ? USD_NGN : 1),
	healthScore: 100 - Math.min(100, Math.round(result.recoverableAnnualHours / 20))
});
const leadScoreResult = $derived(scoreLead(leadScoreInput));

const severityCopy: Record<string, string> = {
	low: 'Lean operation. Automation here is optimisation, not rescue.',
	moderate: 'Meaningful drag. A targeted build pays for itself.',
	high: 'Serious leakage. You are funding a salary that produces nothing.',
	critical: 'Critical. Manual process is now your largest hidden cost centre.'
};

function getReport() {
	const payload = {
		tool: 'automation-readiness' as const,
		title: 'Automation Readiness Diagnostic',
		heroLabel: 'Annual cost of manual processes',
		heroValue: money(result.totalAnnualCost),
		heroTone: result.severity === 'critical' || result.severity === 'high' ? 'bad' as const : 'neutral' as const,
		verdict:
			result.paybackMonths === null
				? 'Automation does not yet pay back at this saving rate - but the recovered time is real.'
				: `Automation pays for itself in ${result.paybackMonths} months at ${result.firstYearRoiPct}% first-year ROI.`,
		rows: [
			{ label: 'Staff-days lost / year', value: `${Math.round(result.recoverableAnnualHours / 8).toLocaleString()} days`, tone: 'bad' as const },
			{ label: 'Recoverable cost / year', value: money(result.recoverableAnnualCost), tone: 'good' as const },
			{ label: 'Net annual saving', value: money(result.netAnnualSaving), tone: 'good' as const },
			{ label: 'Payback period', value: result.paybackMonths === null ? '-' : `${result.paybackMonths} mo`, tone: 'neutral' as const },
			{ label: 'Lead score', value: `${leadScoreResult.points}/100 (${leadScoreResult.tier})`, tone: leadScoreResult.tier === 'hot' ? 'good' as const : leadScoreResult.tier === 'warm' ? 'neutral' as const : 'bad' as const }
		],
		recommendations: [
			...stack.slice(0, 3),
			`Priority order: ${result.tasks.filter(t => t.recoverableCost > 0).sort((a, b) => b.recoverableCost - a.recoverableCost).slice(0, 3).map(t => t.label).join(' → ')}`
		],
		currency,
		generatedAt: new Date().toISOString().slice(0, 10),
		sourceUrl: 'https://www.rydertech.ng/labs/automation-readiness'
	};
	
	// Navigate to share page
	import('$lib/shareReport').then(({ buildShareUrl }) => {
		goto(buildShareUrl(payload as any));
	});
}

function validEmail(v: string) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function addPreset(preset: WorkflowPreset) {
	if (tasks.some(t => t.label === preset.label)) return;
	tasks = [
		...tasks,
		{
			...preset,
			id: crypto.randomUUID()
		}
	];
}

function addCustomTask() {
	tasks = [
		...tasks,
		{
			id: crypto.randomUUID(),
			label: 'Custom manual task',
			people: 1,
			minutesEach: 30,
			frequency: 'weekly',
			errorRatePct: 10,
			automatablePct: 70
		}
	];
}

function removeTask(id: string) {
	tasks = tasks.filter(t => t.id !== id);
}

function switchCurrency(next: 'NGN' | 'USD') {
	if (next === currency) return;
	currency = next;
	if (next === 'USD') {
		hourlyCost = 45;
		buildCost = 24000;
		monthlyRunCost = 400;
	} else {
		hourlyCost = 6500;
		buildCost = 3_500_000;
		monthlyRunCost = 60_000;
	}
}

async function nextStep() {
	if (tasks.length === 0) {
		error = 'Add at least one manual task to see your automation roadmap.';
		return;
	}
	error = null;
	currentStep = 2;
	await tick();
	resultsHeading?.focus({ preventScroll: true });
	document.getElementById('results')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
}

function backToDiagnose() {
	currentStep = 1;
	window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
}

async function handleSubmit(e: Event) {
	e.preventDefault();
	error = null;
	if (!validEmail(email)) {
		error = 'Please enter a valid email address.';
		return;
	}
	isSubmitting = true;
	try {
		sendState = 'sending';
		unlocked = true;
		try {
			localStorage.setItem('rydertech_automation_readiness_email', email);
			localStorage.setItem('rydertech_lead_captured', '1');
		} catch {}

		const lead = scoreLead({
			tool: 'ops_drain',
			impactValue: result.recoverableAnnualCost * (currency === 'USD' ? USD_NGN : 1),
			revenueAtRisk: result.recoverableAnnualCost * (currency === 'USD' ? USD_NGN : 1),
			healthScore: 100 - Math.min(100, Math.round(result.recoverableAnnualHours / 20))
		});
		const leadScoreVal = lead.points;
		const leadTier = lead.tier;

		await sendLeadEmail({
			from_name: company || 'Automation Readiness lead',
			from_email: email,
			company,
			budget: money(buildCost),
			timeline: result.paybackMonths === null ? 'n/a' : `${result.paybackMonths} month payback`,
			message: `New Automation Readiness Diagnostic result (source: /labs/automation-readiness). Lead score: ${leadScoreVal}/100 (${leadTier}). Business size: ${businessSize}. Industry: ${industry || 'not specified'}.\n\nAnnual manual cost: ${money(result.totalAnnualCost)}\nRecoverable: ${money(result.recoverableAnnualCost)}\nNet saving: ${money(result.netAnnualSaving)}\nPayback: ${result.paybackMonths === null ? 'never' : result.paybackMonths + ' months'}\nFirst-year ROI: ${result.firstYearRoiPct}%\nSeverity: ${result.severity}\n\nTop tasks:\n${result.tasks.filter(t => t.recoverableCost > 0).sort((a, b) => b.recoverableCost - a.recoverableCost).slice(0, 5).map(t => `- ${t.label}: ${t.totalHours}h/yr, ${money(t.annualCost)}/yr (recoverable ${money(t.recoverableCost)})`).join('\n')}\n\nRecommended build:\n${stack.map(s => `- ${s}`).join('\n')}`,
			lead_type: 'lead_magnet_automation_readiness',
			lead_score: leadScoreVal,
			lead_tier: leadTier,
			lead_source: leadSource,
			lead_tags: ['automation-readiness', businessSize]
		});

		sendState = 'sent';
	} catch (err) {
		console.warn('Automation readiness lead email failed:', err);
		sendState = 'failed';
	} finally {
		isSubmitting = false;
	}
}

</script>

<SEOMeta
	data={{
		title: 'Automation Readiness Diagnostic - Find Your Highest-ROI Workflows | RyderTech',
		description: 'Free diagnostic: map your manual processes, calculate automation ROI, get a prioritized Nigerian-cost roadmap. No signup to calculate. Instant results.',
		canonical: 'https://www.rydertech.ng/labs/automation-readiness'
	}}
/>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

{#snippet year()}
	<div class="year" aria-hidden="true">
		{#each { length: YEAR } as _, i (i)}
			<i class={i < freed ? 'freed' : i < filled ? 'manual' : ''}></i>
		{/each}
	</div>
	<ul class="key">
		<li><i class="freed"></i> {result.daysFreedPerYear.toLocaleString()} days automation could free</li>
		<li><i class="manual"></i> {Math.max(0, Math.round(manualDays - result.daysFreedPerYear)).toLocaleString()} days still by hand</li>
	</ul>
	<p class="scale">
		One square is {daysPerSquare === 1 ? 'one 8-hour working day' : `${daysPerSquare} working days of 8 hours`}. The full grid is {(YEAR * daysPerSquare).toLocaleString()} days{daysPerSquare === 1 ? ', one person’s working year' : ''}.
	</p>
{/snippet}

<div class="brand ready">
	<header class="hero">
		<div class="wrap">
			<nav class="bar" aria-label="RyderTech">
				<a class="logo" href="/">RYDER<span>TECH</span></a>
				<a href="/labs">All tools</a>
				<a href="/services">Services</a>
				<a class="wide" href="/blog">Blog</a>
				<a href="/contact">Contact</a>
			</nav>
			<h1>
				<span class="row"><span style="--d: 0">How much of your year</span></span>
				<span class="row"><span style="--d: 1">is busywork?</span></span>
			</h1>
			<p class="lead">
				Pick the tasks your team does by hand. See the working days they take, what that costs, and which one to automate first. No signup to calculate.
			</p>
		</div>
	</header>

	{#if currentStep === 1}
		<div class="wrap board">
			<div class="stack">
				<section class="panel" aria-labelledby="tasks-h">
					<h2 id="tasks-h">Your manual tasks</h2>
					<p class="hint">Open a category, add what your team does, then adjust the numbers to match.</p>
					<div class="chips" role="group" aria-label="Filter by category">
						<button type="button" aria-pressed={selectedCategory === 'all'} onclick={() => (selectedCategory = 'all')}>All categories</button>
						{#each Object.entries(CATEGORY_INFO) as [cat, info] (cat)}
							<button type="button" aria-pressed={selectedCategory === cat} onclick={() => (selectedCategory = cat)}>{info.label}</button>
						{/each}
					</div>

					{#each Object.entries(PRESETS_BY_CATEGORY) as [cat, presets] (cat)}
						{#if selectedCategory === 'all' || selectedCategory === cat}
							<div class="group">
								<button type="button" class="toggle" aria-expanded={!!expandedCategories[cat]} onclick={() => (expandedCategories[cat] = !expandedCategories[cat])}>
									<span>{CATEGORY_INFO[cat].label}</span>
									<small>{presets.length} workflows <b aria-hidden="true">{expandedCategories[cat] ? '−' : '+'}</b></small>
								</button>
								{#if expandedCategories[cat]}
									<ul>
										{#each presets as preset (preset.label)}
											{@const added = tasks.some((t) => t.label === preset.label)}
											<li class="preset">
												<div>
													<b>{preset.label}</b>
													<span>{preset.description}. Done {preset.frequency}.</span>
													<small>How: {preset.nigerianContext}</small>
												</div>
												<button type="button" class="add" disabled={added} aria-label={added ? `${preset.label} added` : `Add ${preset.label}`} onclick={() => addPreset(preset)}>
													{added ? 'Added' : 'Add'}
												</button>
											</li>
										{/each}
									</ul>
								{/if}
							</div>
						{/if}
					{/each}

					<div class="custom">
						<p><b>Something else?</b> Add your own task.</p>
						<button type="button" class="add" onclick={addCustomTask}>Add custom task</button>
					</div>
				</section>

				{#if tasks.length > 0}
					<section class="panel" aria-labelledby="selected-h">
						<h2 id="selected-h">Your selected tasks ({tasks.length})</h2>
						{#each tasks as task, i (task.id)}
							<fieldset class="task">
								<legend class="sr">{task.label || 'Task'}</legend>
								<div class="task-head">
									<input type="text" aria-label="Task name" placeholder="Task name" bind:value={task.label} />
									<button type="button" class="remove" aria-label={`Remove ${task.label || 'task'}`} onclick={() => removeTask(task.id)}>Remove</button>
								</div>
								<div class="nums">
									<label>People <input type="number" min="0" bind:value={task.people} /></label>
									<label>Minutes each <input type="number" min="0" bind:value={task.minutesEach} /></label>
									<label>Frequency
										<select bind:value={task.frequency}>
											{#each ['daily', 'weekly', 'monthly'] as f (f)}
												<option value={f}>{f}</option>
											{/each}
										</select>
									</label>
									<label>Rework % <input type="number" min="0" max="100" bind:value={task.errorRatePct} /></label>
									<label>Automatable % <input type="number" min="0" max="100" bind:value={task.automatablePct} /></label>
								</div>
								<p class="cost">{money(result.tasks[i]?.annualCost ?? 0)} a year</p>
							</fieldset>
						{/each}
					</section>
				{/if}

				<section class="panel" aria-labelledby="money-h">
					<div class="head">
						<h2 id="money-h">Your costs</h2>
						<div class="chips" role="group" aria-label="Currency">
							{#each ['NGN', 'USD'] as c (c)}
								<button type="button" aria-pressed={currency === c} onclick={() => switchCurrency(c as 'NGN' | 'USD')}>{c}</button>
							{/each}
						</div>
					</div>
					<div class="pair">
						<label>Staff cost per hour, fully loaded ({currency}) <input type="number" min="0" bind:value={hourlyCost} /></label>
						<label>One-off build budget ({currency}) <input type="number" min="0" bind:value={buildCost} /></label>
						<label>Monthly run cost ({currency}) <input type="number" min="0" bind:value={monthlyRunCost} /></label>
						<label>Expected payback target
							<select bind:value={expectedPayback}>
								<option value={12}>12 months</option>
								<option value={18}>18 months</option>
								<option value={24}>24 months</option>
							</select>
						</label>
						<label>Business size
							<select bind:value={businessSize}>
								<option value="micro">Micro (1-9 staff)</option>
								<option value="small">Small (10-49 staff)</option>
								<option value="medium">Medium (50-249 staff)</option>
								<option value="large">Large (250+ staff)</option>
							</select>
						</label>
						<label>Industry <input type="text" placeholder="e.g. Fintech, Logistics" bind:value={industry} /></label>
					</div>
				</section>
			</div>

			<aside class="panel dark side" aria-labelledby="year-h">
				<h2 id="year-h">Your year in manual work</h2>
				<p class="big" aria-live="polite">{Math.round(manualDays).toLocaleString()} <small>working days</small></p>
				{@render year()}
				<p class="money">
					{#if tasks.length}Costing about <b>{money(result.totalAnnualCost)}</b> a year.{:else}Add a task and the squares fill in.{/if}
				</p>
				{#if error}<p class="error" role="alert">{error}</p>{/if}
				<button type="button" class="pill solid" disabled={tasks.length === 0} onclick={nextStep}>See my roadmap</button>
			</aside>
		</div>

		<!-- Keeps the next step in reach on phones, where the panel sits below the long form. -->
		{#if tasks.length > 0}
			<div class="dock">
				<span><b>{Math.round(manualDays).toLocaleString()}</b> days a year by hand</span>
				<button type="button" class="pill solid" onclick={nextStep}>See my roadmap</button>
			</div>
		{/if}
	{:else}
		<div class="wrap board results" id="results">
			<section class="panel dark verdict" aria-labelledby="res-h">
				<div>
					<h2 id="res-h" tabindex="-1" bind:this={resultsHeading}>Manual work costs you</h2>
					<p class="big cost-big">{money(result.totalAnnualCost)} <small>a year</small></p>
					<p>Automation urgency: <b>{result.severity}</b>. {severityCopy[result.severity]}</p>
					<p>
						{#if worthIt}
							This build pays for itself in {result.paybackMonths} months.
						{:else if result.paybackMonths === null}
							At this budget the automation costs more than it saves. Reduce scope or run cost.
						{:else}
							Payback is {result.paybackMonths} months, which is long. Trim scope or target higher-volume tasks first.
						{/if}
					</p>
					<p class="ctas">
						<a class="pill solid" href="#plan">{unlocked ? 'Next steps' : 'Ask us to scope this'}</a>
						<button type="button" class="pill ghost" onclick={backToDiagnose}>Change my tasks</button>
					</p>
				</div>
				<div>{@render year()}</div>
			</section>

			<div class="stack">
				<section class="panel" aria-labelledby="rank-h">
					<h2 id="rank-h">What to automate first</h2>
					<p class="hint">Ranked by the cost automation could recover.</p>
					<ol class="rank">
						{#each ranked as task, rank (task.id)}
							<li>
								<div class="line">
									<b>{rank + 1}. {task.label}</b>
									<strong>{money(task.recoverableCost)}</strong>
								</div>
								<div class="meter" aria-hidden="true"><i style="width: {(task.recoverableCost / ranked[0].recoverableCost) * 100}%"></i></div>
								<small>{task.totalHours} hours a year, costing {money(task.annualCost)}. {Math.round(task.recoverableHours)} hours recoverable.</small>
							</li>
						{/each}
					</ol>
					{#if ranked.length === 0}
						<p>No recoverable cost detected. Increase automatable % or add higher-volume tasks.</p>
					{/if}
				</section>

				<section class="panel" aria-labelledby="num-h">
					<h2 id="num-h">The numbers</h2>
					<dl>
						<div><dt>Hours consumed a year</dt><dd>{result.totalAnnualHours.toLocaleString()}</dd></div>
						<div><dt>Recoverable by automation</dt><dd>{money(result.recoverableAnnualCost)}</dd></div>
						<div><dt>Staff days freed a year</dt><dd>{result.daysFreedPerYear}</dd></div>
						<div><dt>Net saving after run costs</dt><dd>{money(result.netAnnualSaving)}</dd></div>
						<div><dt>Payback period</dt><dd>{result.paybackMonths === null ? 'Never at this budget' : `${result.paybackMonths} months`}</dd></div>
						<div><dt>First-year ROI</dt><dd>{result.firstYearRoiPct}%</dd></div>
						<div><dt>Lead score</dt><dd>{leadScoreResult.points}/100 ({leadScoreResult.tier})</dd></div>
					</dl>
				</section>

				<section class="panel" aria-labelledby="build-h">
					<h2 id="build-h">What we would build</h2>
					<ul class="build">
						{#each stack as item (item)}
							<li>{item}</li>
						{/each}
					</ul>
				</section>
			</div>

			<aside class="side stack">
				<section class="panel plan" id="plan" aria-labelledby="plan-h">
					{#if !unlocked}
						<h2 id="plan-h">Get this scoped for your business</h2>
						<p class="hint">Send us your result and we'll follow up about what to automate first.</p>
						<form onsubmit={handleSubmit}>
							<label>Company name <input type="text" autocomplete="organization" bind:value={company} /></label>
							<label>Email <input type="email" autocomplete="email" placeholder="you@company.com" required bind:value={email} /></label>
							<label>Business size
								<select bind:value={businessSize}>
									<option value="micro">Micro (1-9)</option>
									<option value="small">Small (10-49)</option>
									<option value="medium">Medium (50-249)</option>
									<option value="large">Large (250+)</option>
								</select>
							</label>
							<label>Industry <input type="text" placeholder="e.g. Fintech, Logistics" bind:value={industry} /></label>
							{#if error}<p class="error" role="alert">{error}</p>{/if}
							<button type="submit" class="pill fill" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send my result'}</button>
						</form>
						<p class="fine">Your email also joins our list. Reply "stop" to any email to leave it.</p>
					{:else}
						<div aria-live="polite">
							{#if sendState === 'sending'}
								<h2 id="plan-h">Sending your result…</h2>
							{:else if sendState === 'sent'}
								<h2 id="plan-h">We have your result</h2>
								<p>We'll follow up at {email}.</p>
							{:else}
								<h2 id="plan-h">That did not send</h2>
								<p class="error">Your details did not reach us. Try again, or message us on WhatsApp.</p>
								<button type="button" class="pill outline" onclick={() => (unlocked = false)}>Try again</button>
							{/if}
						</div>
						<div class="actions">
							<a class="pill fill" href="/contact?tool=automation-readiness">Book a scoping call</a>
							<a class="pill outline" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
							<button type="button" class="pill outline" onclick={getReport}>Get shareable audit report</button>
						</div>
					{/if}
				</section>

				<section class="panel" aria-labelledby="bench-h">
					<h2 id="bench-h">Starting assumptions (naira)</h2>
					<ul class="build">
						<li>Staff cost: <b>₦6,500 an hour</b> (mid-level Lagos)</li>
						<li>Build: <b>₦3.5M</b> (custom workflow, 6-8 weeks)</li>
						<li>Run: <b>₦60k a month</b> (hosting, API, monitoring)</li>
						<li>Paystack/Flutterwave webhooks, BVN/NIN APIs, WhatsApp Business API</li>
						<li>PenCom, NHF, PAYE, VAT compliance built-in</li>
					</ul>
				</section>
			</aside>
		</div>
	{/if}

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Give your team those days back.</h2>
			<p>Tell us the task that eats the most time. We will talk through how to automate it.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=automation-readiness">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.ready .hero { padding-block: 28px 140px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }
	.ready h1 { font-size: clamp(min(52px, 13vw), 7vw, 100px); }
	.ready .hero .lead { margin-top: 20px; }

	.board {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
		gap: 24px;
		align-items: start;
		margin-top: -88px;
		padding-bottom: 96px;
	}
	.stack { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
	.side { position: sticky; top: 16px; }
	.results .side { position: static; }
	.panel {
		min-width: 0;
		padding: 32px;
		border-radius: 24px;
		background: #fff;
		box-shadow: 0 24px 60px rgb(14 21 51 / 0.16);
		scroll-margin-top: 24px;
	}
	.dark { background: #0e1533; color: #fff; }
	h2:not(.closer h2) { margin: 0; }
	.panel h2 { font-size: 28px; font-weight: 800; font-stretch: 80%; line-height: 1.1; outline: none; }
	.hint { margin: 8px 0 0; color: #4a5275; }

	button, input, select { font: inherit; }
	button { cursor: pointer; }
	button:disabled { cursor: not-allowed; opacity: 0.6; }
	label { display: block; margin-top: 16px; font-weight: 600; }
	input, select {
		display: block;
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		height: 50px;
		margin-top: 6px;
		padding: 10px 14px;
		border: 2px solid #c3caf0;
		border-radius: 12px;
		background: #fff;
		color: #0e1533;
	}

	.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
	.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-block: 16px; }
	.chips button { padding: 7px 16px; border: 2px solid #c3caf0; border-radius: 999px; background: #fff; color: #0e1533; font-weight: 600; }
	.chips button[aria-pressed='true'] { border-color: #12206b; background: #12206b; color: #fff; }
	.head .chips { margin: 0; }
	.group { border-top: 2px solid #12206b; }
	.toggle {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 12px;
		width: 100%;
		padding: 16px 0;
		border: 0;
		background: none;
		color: #0e1533;
		text-align: left;
		font-weight: 700;
		font-size: 18px;
	}
	.toggle small { font-size: 14px; color: #4a5275; }
	.toggle small b { display: inline-block; width: 18px; text-align: right; font-size: 18px; }
	.preset { display: flex; flex-wrap: wrap; align-items: start; gap: 12px; padding-block: 14px; border-top: 1px solid #e3e6f3; }
	.preset div { flex: 1 1 200px; min-width: 0; }
	.preset b, .preset span, .preset small { display: block; }
	.preset span { color: #4a5275; font-size: 15px; }
	.preset small { margin-top: 4px; color: #12206b; font-size: 13px; }
	.add { padding: 8px 18px; border: 2px solid #12206b; border-radius: 999px; background: #fff; color: #12206b; font-weight: 700; }
	.custom { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; padding-top: 16px; border-top: 2px solid #12206b; }
	.custom p { margin: 0; }

	.task { min-width: 0; margin: 20px 0 0; padding: 18px 0 0; border: 0; border-top: 2px solid #12206b; }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
	.task-head { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
	.task-head input { flex: 1 1 200px; width: auto; margin: 0; font-weight: 700; }
	.remove { border: 0; background: none; padding: 8px 0; color: #a3200d; text-decoration: underline; }
	.nums { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 0 12px; align-items: end; }
	.nums label { font-size: 14px; }
	.cost { margin: 10px 0 0; font-weight: 700; color: #12206b; text-align: right; }
	.pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; align-items: end; }

	.big {
		margin: 12px 0 16px;
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: clamp(40px, 5vw, 66px);
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.big small { font-size: 22px; }

	/* The working year, one square per day */
	.year { display: grid; grid-template-columns: repeat(20, minmax(0, 1fr)); gap: 3px; }
	.year i { aspect-ratio: 1; border-radius: 3px; background: rgb(255 255 255 / 0.12); transition: background-color 0.4s; }
	.year i.manual, .key i.manual { background: #ff8a7a; }
	.year i.freed, .key i.freed { background: #35c6e8; }
	.key { display: flex; flex-wrap: wrap; gap: 6px 18px; margin-top: 14px !important; font-weight: 600; font-size: 14px; }
	.key i { display: inline-block; width: 11px; height: 11px; border-radius: 3px; }
	.scale { margin: 8px 0 0; font-size: 13px; color: #b9c1ee; }
	.money { font-size: 18px; color: #d9def7; }
	.side .pill.solid { width: 100%; border: 2px solid #fff; }
	.dock { display: none; }

	.results { grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr); }
	.verdict { grid-column: 1 / -1; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: 40px; align-items: center; }
	.verdict .ctas { margin-top: 24px; }
	.cost-big { color: #ff8a7a; }
	.ready .ghost { background: transparent; }

	.rank li { padding-block: 16px; border-top: 1px solid #e3e6f3; }
	.rank { margin-top: 16px !important; }
	.line { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; font-size: 18px; }
	.line strong { font-variant-numeric: tabular-nums; }
	.meter { height: 10px; margin-block: 8px; border-radius: 999px; background: #eceefa; overflow: hidden; }
	.meter i { display: block; height: 100%; background: #35c6e8; }
	.rank small { color: #4a5275; }
	dl { margin: 16px 0 0; }
	dl div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; padding-block: 10px; border-top: 1px solid #e3e6f3; }
	dt { color: #4a5275; }
	dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; }
	.build { margin-top: 14px !important; }
	.build li { padding-block: 10px; border-top: 1px solid #e3e6f3; }

	.plan { border: 4px solid #35c6e8; overflow-wrap: anywhere; }
	.plan form .pill { width: 100%; margin-top: 20px; font-weight: 700; }
	.actions { display: grid; gap: 12px; margin-top: 20px; }
	.actions .pill, .plan .outline { text-align: center; font-weight: 700; }
	.plan .outline { border-color: #12206b; background: #fff; color: #12206b; }
	.fine { font-size: 14px; color: #4a5275; }
	.error { color: #a3200d; font-weight: 600; }
	.dark .error { color: #ff8a7a; }

	@media (max-width: 900px) {
		.board, .verdict { grid-template-columns: minmax(0, 1fr); }
		.side { position: static; }
		.dock {
			position: sticky;
			bottom: 0;
			z-index: 5;
			display: flex;
			flex-wrap: wrap;
			justify-content: space-between;
			align-items: center;
			gap: 8px 12px;
			padding: 12px 24px;
			background: #12206b;
			color: #fff;
		}
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.panel { padding: 22px; }
		.pair { grid-template-columns: minmax(0, 1fr); }
		.year { gap: 2px; }
	}
</style>
