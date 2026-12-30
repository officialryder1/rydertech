<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { sendLeadEmail } from '$lib/email';
	import {
		computeAgenticCost,
		formatMoney,
		recommendAgenticStack,
		type WorkflowTask,
		type EngineInput
	} from '$lib/agenticWorkflowCost';
	import { reportFromAgenticCost, buildShareUrl } from '$lib/shareReport';
	import { scoreLead } from '$lib/leadScore';
	import { USD_NGN } from '$lib/revLeak';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	// Defaults model a realistic Lagos/SME using WhatsApp + M-Pesa manually.
	// Calibrated to yield a ~8-12 month payback to argue for the service.
	const PRESETS: Omit<WorkflowTask, 'id'>[] = [
		{ label: 'WhatsApp order intake', people: 2, minutesEach: 30, frequency: 'daily', errorRatePct: 12, automatablePct: 85 },
		{ label: 'M-Pesa reconciliation', people: 1, minutesEach: 90, frequency: 'daily', errorRatePct: 15, automatablePct: 80 },
		{ label: 'Invoice chasing', people: 1, minutesEach: 45, frequency: 'weekly', errorRatePct: 8, automatablePct: 85 }
	];

	let currency = $state<'NGN' | 'USD'>('NGN');
	let hourlyCost = $state(6500);
	let buildCost = $state(2_500_000);
	let monthlyRunCost = $state(50_000);
	let tasks = $state<WorkflowTask[]>(PRESETS.map((p, i) => ({ ...p, id: String(i + 1) })));

	let email = $state('');
	let company = $state('');
	let isSubmitting = $state(false);
	let unlocked = $state(false);
	let error = $state<string | null>(null);

	// Capture lead source from URL params (utm_source, tool)
	const _utmSource = $page.url.searchParams.get('utm_source');
	const _toolParam = $page.url.searchParams.get('tool');
	const leadSource = $derived([
		_utmSource ? `utm:${_utmSource}` : '',
		_toolParam ? `tool:${_toolParam}` : ''
	].filter(Boolean).join('|') || 'direct');

	const input = $derived<EngineInput>({
		hourlyCost,
		tasks,
		buildCost,
		monthlyRunCost,
		currency
	});

	const result = $derived(computeAgenticCost(input));
	const stack = $derived(recommendAgenticStack(result.tasks));
	const worthIt = $derived(result.paybackMonths !== null && result.paybackMonths <= 18);
	const money = (n: number) => formatMoney(n, currency);

	// Display only: the yearly figures from the engine, per month.
	const agentTakesMonthly = $derived(result.recoverableAnnualCost / 12);
	const agentRunMonthly = $derived((result.recoverableAnnualCost - result.netAnnualSaving) / 12);
	const longestTask = $derived(Math.max(1, ...result.tasks.map((t) => t.totalHours)));
	const hours = (n: number) => Math.round(n).toLocaleString('en-US');

	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(`Hello RyderTech, the Agentic Workflow Cost Calculator puts our manual work at ${money(result.totalAnnualCost)} a year. I want to talk about an AI agent for it.`)}`
	);

	function getReport() {
		const payload = reportFromAgenticCost(result, currency);
		goto(buildShareUrl(payload));
	}

	function validEmail(v: string) {
		return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
	}

	function addTask() {
		tasks = [
			...tasks,
			{
				id: crypto.randomUUID(),
				label: 'New manual task',
				people: 1,
				minutesEach: 30,
				frequency: 'weekly',
				errorRatePct: 10,
				automatablePct: 70
			}
		];
	}

	function removeTask(id: string) {
		tasks = tasks.filter((t) => t.id !== id);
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
			buildCost = 2_500_000;
			monthlyRunCost = 50_000;
		}
	}

	function summaryText() {
		const lines = result.tasks.map(
			(t) => `- ${t.label}: ${t.totalHours}h/yr, ${money(t.annualCost)}/yr (recoverable ${money(t.recoverableCost)})`
		);
		return [
			`Annual cost of manual coordination: ${money(result.totalAnnualCost)}`,
			`Recoverable by AI agents: ${money(result.recoverableAnnualCost)}`,
			`Net annual saving: ${money(result.netAnnualSaving)}`,
			`Staff days freed per year: ${result.daysFreedPerYear}`,
			`Payback: ${result.paybackMonths === null ? 'never at this budget' : result.paybackMonths + ' months'}`,
			`First-year ROI: ${result.firstYearRoiPct}%`,
			`Severity: ${result.severity}`,
			'',
			'Tasks:',
			...lines,
			'',
			'Recommended build:',
			...stack.map((s) => `- ${s}`)
		].join('\n');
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
			// Always unlock - a delivery failure must never block the prospect.
			unlocked = true;
			try {
				localStorage.setItem('rydertech_agentic_cost_email', email);
				localStorage.setItem('rydertech_lead_captured', '1');
			} catch {}

			// Scoring thresholds are in naira.
			const impactNGN = result.recoverableAnnualCost * (currency === 'USD' ? USD_NGN : 1);
			const lead = scoreLead({
				tool: 'agentic_cost',
				impactValue: impactNGN,
				revenueAtRisk: impactNGN,
				healthScore: 100 - Math.min(100, Math.round(result.recoverableAnnualHours / 20))
			});
			const leadScoreVal = lead.points;
			const leadTier = lead.tier;

			// Send the lead via unified helper (Resend primary, EmailJS fallback).
			// The server route also saves it to the database.
			await sendLeadEmail({
				from_name: company || 'Agentic Workflow Cost Calculator lead',
				from_email: email,
				company,
				budget: money(buildCost),
				timeline: result.paybackMonths === null ? 'n/a' : `${result.paybackMonths} month payback`,
				message: `New Agentic Workflow Cost Calculator result (source: /labs/agentic-workflow-cost). Lead score: ${leadScoreVal}/100 (${leadTier}).\n\n${summaryText()}`,
				lead_type: 'lead_magnet_agentic_cost',
				lead_score: leadScoreVal,
				lead_tier: leadTier,
				lead_source: leadSource
			});
		} catch (err) {
			console.warn('Agentic-cost lead email failed:', err);
			error = 'Your details did not reach us. Please message us on WhatsApp instead.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<SEOMeta
	data={{
		title: 'Agentic Workflow Cost Calculator - What Manual Coordination Costs Your Business | RyderTech',
		description:
			'Calculate the annual cost of WhatsApp orders, M-Pesa reconciliation, invoice chasing, and other manual tasks an AI agent could automate. Free, instant, no signup to calculate.',
		canonical: 'https://www.rydertech.ng/labs/agentic-workflow-cost'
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

<div class="brand agent">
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
				<span class="row"><span style="--d: 0">Your manual coordination</span></span>
				<span class="row"><span style="--d: 1">has a price tag.</span></span>
			</h1>
			<p class="lead">
				WhatsApp orders, M-Pesa reconciliation, invoice chasing. Enter your numbers and see what an AI
				agent could take off your team, and what it would cost to run.
			</p>
		</div>
	</header>

	<div class="wrap board">
		<div class="inputs">
			<form class="panel" aria-labelledby="numbers-h" onsubmit={(e) => e.preventDefault()}>
				<div class="head">
					<h2 id="numbers-h">Your numbers</h2>
					<div class="currency" role="group" aria-label="Currency">
						{#each ['NGN', 'USD'] as c (c)}
							<button type="button" aria-pressed={currency === c} onclick={() => switchCurrency(c as 'NGN' | 'USD')}>{c}</button>
						{/each}
					</div>
				</div>
				<div class="costs">
					<label>Staff cost per hour ({currency}) <input type="number" min="0" bind:value={hourlyCost} /></label>
					<label>Automation build budget ({currency}) <input type="number" min="0" bind:value={buildCost} /></label>
					<label>Monthly run cost ({currency}) <input type="number" min="0" bind:value={monthlyRunCost} /></label>
				</div>

				<h2 class="tasks-h">Manual coordination tasks</h2>
				<p class="muted">Add every repeated task your team does by hand.</p>
				{#each tasks as task, i (task.id)}
					<fieldset>
						<legend class="sr">{task.label || `Task ${i + 1}`}</legend>
						<div class="task-top">
							<label class="name">Task <input type="text" bind:value={task.label} placeholder="Task name" /></label>
							<button type="button" class="remove" onclick={() => removeTask(task.id)} aria-label="Remove {task.label || `task ${i + 1}`}">×</button>
						</div>
						<div class="task-fields">
							<label>People <input type="number" min="0" bind:value={task.people} /></label>
							<label>Minutes each <input type="number" min="0" bind:value={task.minutesEach} /></label>
							<label>How often
								<select bind:value={task.frequency}>
									<option value="daily">Daily</option>
									<option value="weekly">Weekly</option>
									<option value="monthly">Monthly</option>
								</select>
							</label>
							<label>Rework % <input type="number" min="0" max="100" bind:value={task.errorRatePct} /></label>
							<label>Automatable % <input type="number" min="0" max="100" bind:value={task.automatablePct} /></label>
						</div>
						<p class="cost-line">Costs you <b>{money(result.tasks[i]?.annualCost ?? 0)}</b> a year</p>
					</fieldset>
				{/each}
				<button type="button" class="add" onclick={addTask}>+ Add another manual task</button>
			</form>

			<a class="running" href="#results">
				<span>Yearly cost of this work</span>
				<b>{money(result.totalAnnualCost)}</b>
			</a>
		</div>

		<section class="results" id="results" aria-labelledby="results-h">
			<!-- The memorable bit: each task handed over, split between the agent and your team. -->
			<div class="shift">
				<h2 id="results-h">Who does the work</h2>
				<p class="key" aria-hidden="true"><span class="k-agent">Agent takes</span><span class="k-team">Your team keeps</span></p>
				<ul>
					{#each result.tasks as line (line.id)}
						<li>
							<span class="task-name">{line.label || 'Untitled task'}</span>
							<span class="task-hours">{hours(line.recoverableHours)} of {hours(line.totalHours)} hours a year to the agent</span>
							<span class="track" aria-hidden="true">
								<i class="to-agent" style="width: {(line.recoverableHours / longestTask) * 100}%"></i>
								<i class="to-team" style="width: {(Math.max(0, line.totalHours - line.recoverableHours) / longestTask) * 100}%"></i>
							</span>
						</li>
					{:else}
						<li>Add a task to hand over.</li>
					{/each}
				</ul>
				<dl class="swap">
					<div>
						<dt>Staff time the agent takes on, per month</dt>
						<dd class="takes">{money(agentTakesMonthly)}</dd>
					</div>
					<div>
						<dt>Your run cost for the agent, per month</dt>
						<dd>{money(agentRunMonthly)}</dd>
					</div>
				</dl>
			</div>

			<div class="panel sums">
				<h3>Your annual cost of manual coordination</h3>
				<p class="total" aria-live="polite">{money(result.totalAnnualCost)}</p>
				<p class="muted"><b>{result.daysFreedPerYear}</b> staff-days a year an agent could free up.</p>
				<dl>
					<div><dt>Hours consumed per year</dt><dd>{result.totalAnnualHours.toLocaleString()}</dd></div>
					<div><dt>Recoverable by agents per year</dt><dd class="good">{money(result.recoverableAnnualCost)}</dd></div>
					<div><dt>Net annual saving</dt><dd class:bad={result.netAnnualSaving <= 0}>{money(result.netAnnualSaving)}</dd></div>
					<div><dt>Payback period</dt><dd>{result.paybackMonths === null ? 'Never at this budget' : `${result.paybackMonths} months`}</dd></div>
					<div><dt>First-year ROI</dt><dd class={result.firstYearRoiPct >= 0 ? 'good' : 'bad'}>{result.firstYearRoiPct}%</dd></div>
				</dl>
				<p class="verdict" class:yes={worthIt}>
					{#if worthIt}
						This build pays for itself in under 18 months. Worth doing now.
					{:else if result.paybackMonths === null}
						At this budget the automation costs more than it saves. Reduce scope or run cost.
					{:else}
						Payback is {result.paybackMonths} months - long. Trim scope or target higher-volume tasks first.
					{/if}
				</p>
				<div class="ctas">
					<a class="pill fill" href="#plan">{unlocked ? 'See your recommended build' : 'Hand it to an agent'}</a>
					<a class="pill outline" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				</div>
			</div>
		</section>
	</div>

	<section class="wrap pad split" id="plan">
		<div>
			<h2 class="mega" use:reveal>Put an agent on it</h2>
			<p class="sub">
				See the build we would recommend for the tasks you entered, and tell us you want to talk about it.
				Each recoverable task is one an autonomous agent could own end-to-end.
			</p>
		</div>

		<div class="panel plan">
			{#if !unlocked}
				<h3>Your recommended build</h3>
				<p class="muted">Send us your details to see it here. We'll follow up about your tasks and how to automate them.</p>
				<form onsubmit={handleSubmit}>
					<label>Company <input type="text" autocomplete="organization" bind:value={company} /></label>
					<label>Email <input type="email" autocomplete="email" bind:value={email} placeholder="you@company.com" required /></label>
					{#if error}
						<p class="error" role="alert">{error}</p>
					{/if}
					<button type="submit" class="pill fill" disabled={isSubmitting}>
						{isSubmitting ? 'Sending…' : 'Show my recommended build'}
					</button>
				</form>
			{:else}
				<h3>Your recommended build</h3>
				{#if error}
					<p class="error" role="alert">{error} <a href={whatsapp} target="_blank" rel="noopener noreferrer">Open WhatsApp</a></p>
				{/if}
				<ul>
					{#each stack as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
				<div class="ctas">
					<a class="pill fill" href="/contact?tool=agentic-workflow-cost">Book a scoping call</a>
					<button type="button" class="pill outline" onclick={getReport}>Get shareable audit report</button>
				</div>
				<a class="text" href="/services/ai">Or see how we build agentic automations →</a>
			{/if}
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Hand over the busywork.</h2>
			<p>Tell us the task your team is tired of repeating. We will talk through how an agent could take it on.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=agentic-workflow-cost">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.agent .hero { padding-block: 28px 140px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }
	.agent h1 { font-size: clamp(min(46px, 11.5vw), 7vw, 100px); }
	.agent .hero .lead { margin-top: 20px; }

	.board {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
		align-items: start;
		margin-top: -88px;
	}
	.inputs, .results { min-width: 0; }
	.results { scroll-margin-top: 16px; }
	.panel { padding: 32px; border-radius: 24px; background: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.16); }
	.panel h2, .panel h3, .shift h2 { margin: 0; font-size: 28px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }
	.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
	.currency { display: flex; gap: 4px; padding: 4px; border-radius: 999px; background: #f4f5fa; }
	.currency button { padding: 6px 16px; border: 0; border-radius: 999px; background: transparent; font: inherit; font-weight: 700; cursor: pointer; }
	.currency button[aria-pressed='true'] { background: #12206b; color: #fff; }
	label { display: block; margin-top: 16px; font-weight: 600; }
	input, select {
		display: block;
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		margin-top: 6px;
		padding: 10px 12px;
		border: 2px solid #c3caf0;
		border-radius: 12px;
		background: #fff;
		color: #0e1533;
		font: inherit;
		font-size: 16px;
	}
	.costs, .task-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 0 12px; align-items: end; }
	.panel .tasks-h { margin-top: 36px; }
	.muted { margin: 6px 0 0; color: #4a5275; }
	fieldset { min-width: 0; margin: 20px 0 0; padding: 20px 0 0; border: 0; border-top: 2px solid #e3e6f3; }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
	.task-top { display: flex; align-items: flex-end; gap: 10px; }
	.name { flex: 1; min-width: 0; margin: 0; }
	.remove { flex: none; width: 46px; height: 46px; border: 2px solid #c3caf0; border-radius: 12px; background: #fff; color: #a3200d; font-size: 22px; cursor: pointer; }
	.cost-line { margin: 10px 0 0; color: #4a5275; }
	.cost-line b { color: #0e1533; }
	.add { width: 100%; margin-top: 24px; padding: 14px; border: 2px dashed #8c9be0; border-radius: 14px; background: transparent; color: #12206b; font: inherit; font-weight: 700; cursor: pointer; }

	/* Stays at the bottom of the screen while the tasks are being edited. */
	.running {
		position: sticky;
		bottom: 12px;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 16px;
		margin-top: 12px;
		padding: 14px 22px;
		border-radius: 18px;
		background: #0e1533;
		color: #fff;
		box-shadow: 0 12px 30px rgb(14 21 51 / 0.3);
	}
	.running b { font-variant-numeric: tabular-nums; }

	.shift { padding: 32px; border-radius: 24px; background: #0e1533; color: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.3); }
	.key { display: flex; flex-wrap: wrap; gap: 8px 20px; margin: 12px 0 0; color: #d9def7; font-size: 14px; }
	.key span::before { content: ''; display: inline-block; width: 14px; height: 14px; margin-right: 8px; border-radius: 4px; vertical-align: -2px; }
	.k-agent::before { background: #35c6e8; }
	.k-team::before { background: #59649c; }
	.shift ul { margin-top: 12px; }
	.shift li { padding-block: 14px; overflow-wrap: anywhere; }
	.task-name { display: block; font-weight: 700; }
	.task-hours { display: block; color: #b9c1ea; font-size: 14px; }
	.track { display: flex; height: 22px; margin-top: 8px; border-radius: 8px; overflow: hidden; background: rgb(255 255 255 / 0.06); }
	.track i { display: block; height: 100%; transform-origin: left; transition: width 0.5s cubic-bezier(0.2, 0.9, 0.2, 1); animation: hand-over 0.9s cubic-bezier(0.2, 0.9, 0.2, 1) 0.4s both; }
	.to-agent { background: #35c6e8; }
	.to-team { background: #59649c; }
	.swap { margin-top: 8px; border-top: 2px solid #35c6e8; }
	.shift .swap dt { color: #d9def7; }
	.shift .swap div { border-color: rgb(255 255 255 / 0.15); align-items: baseline; }
	.swap dd { font-size: 24px; }
	.takes { color: #35c6e8; }

	.sums { margin-top: 24px; }
	.panel.sums h3 { font-size: 24px; }
	.total {
		margin: 8px 0 0;
		color: #a3200d;
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: clamp(34px, 5vw, 60px);
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1;
		overflow-wrap: anywhere;
	}
	.sums dl { margin-top: 20px; }
	dl { margin: 0; }
	dl div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; padding-block: 9px; border-top: 1px solid #e3e6f3; }
	dt { color: #4a5275; }
	dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
	.good { color: #0b6b45; }
	.bad { color: #a3200d; }
	.verdict { padding: 14px 16px; border-radius: 14px; background: #ffe4df; color: #7a1608; font-weight: 600; }
	.verdict.yes { background: #dcf5e8; color: #0b5236; }

	.split { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 48px; align-items: start; }
	.plan ul { margin-block: 16px 24px; }
	.plan li { padding-block: 12px; border-top: 1px solid #e3e6f3; }
	button.pill { font: inherit; font-weight: 700; cursor: pointer; }
	form > button.pill { margin-top: 20px; }
	button.pill:disabled { opacity: 0.6; cursor: wait; }
	.fill { border-color: #12206b; }
	.agent .outline { border-color: #12206b; background: transparent; color: #12206b; }
	.text { display: inline-block; margin-top: 16px; text-decoration: underline; text-underline-offset: 4px; }
	.error { color: #a3200d; font-weight: 600; }
	.agent .ghost { background: transparent; }

	@keyframes hand-over {
		from { transform: scaleX(0); }
	}
	@media (max-width: 900px) {
		.board, .split { grid-template-columns: minmax(0, 1fr); }
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.panel, .shift { padding: 22px; }
	}
</style>
