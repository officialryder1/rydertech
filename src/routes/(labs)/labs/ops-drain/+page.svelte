<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
		import { sendLeadEmail } from '$lib/email';
	import { USD_NGN } from '$lib/revLeak';
	import {
		computeDrain,
		formatMoney,
		recommendStack,
		type TaskInput
	} from '$lib/opsDrain';
	import { reportFromOpsDrain, buildShareUrl } from '$lib/shareReport';
	import { scoreLead } from '$lib/leadScore';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	// Defaults model a realistic mid-size firm with genuine process drain.
	// Calibration matters: if defaults yield a negative verdict the tool argues
	// against our own service on first paint. Current values → ~11mo payback.
	const PRESETS: Omit<TaskInput, 'id'>[] = [
		{ label: 'Invoicing & billing', people: 3, minutesEach: 35, frequency: 'daily', errorRatePct: 12, automatablePct: 85 },
		{ label: 'Client onboarding', people: 2, minutesEach: 120, frequency: 'weekly', errorRatePct: 15, automatablePct: 70 },
		{ label: 'Reporting & data entry', people: 4, minutesEach: 75, frequency: 'weekly', errorRatePct: 12, automatablePct: 75 }
	];

	let currency = $state<'NGN' | 'USD'>('NGN');
	let hourlyCost = $state(6500);
	let buildCost = $state(3_500_000);
	let monthlyRunCost = $state(60_000);
	let tasks = $state<TaskInput[]>(PRESETS.map((p, i) => ({ ...p, id: String(i + 1) })));

	let email = $state('');
	let company = $state('');
	let isSubmitting = $state(false);
	let unlocked = $state(false);
	let error = $state<string | null>(null);
	// Path A: opt-in tag for the FindingsNg pricing-intel sequence. Off by default
	// so the warm ops-drain list stays clean unless the lead asks for it.
	let wantsFindingsNg = $state(false);

	// Capture lead source from URL params (utm_source, utm_medium, utm_campaign, tool)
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
	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(`Hello RyderTech, the Ops Drain Calculator puts our manual work at ${money(result.totalAnnualCost)} a year. I want help automating it.`)}`
	);

	function getReport() {
		const payload = reportFromOpsDrain(result, currency);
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
			buildCost = 3_500_000;
			monthlyRunCost = 60_000;
		}
	}

	function summaryText() {
		const lines = result.tasks.map(
			(t) => `- ${t.label}: ${t.totalHours}h/yr, ${money(t.annualCost)}/yr (recoverable ${money(t.recoverableCost)})`
		);
		return [
			`Annual cost of manual work: ${money(result.totalAnnualCost)}`,
			`Recoverable via automation: ${money(result.recoverableAnnualCost)}`,
			`Staff days freed per year: ${result.daysFreedPerYear}`,
			`Net annual saving: ${money(result.netAnnualSaving)}`,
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
				localStorage.setItem('rydertech_ops_drain_email', email);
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

					// Send the lead via unified helper (Resend primary, EmailJS fallback).
					await sendLeadEmail({
						from_name: company || 'Ops Drain Calculator lead',
						from_email: email,
						company,
						budget: money(buildCost),
						timeline: result.paybackMonths === null ? 'n/a' : `${result.paybackMonths} month payback`,
						message: `New Ops Drain Calculator result (source: /labs/ops-drain). Lead score: ${leadScoreVal}/100 (${leadTier}).\n\n${summaryText()}`,
						lead_type: 'lead_magnet_ops_drain',
						lead_score: leadScoreVal,
						lead_tier: leadTier,
						lead_source: leadSource,
						lead_tags: wantsFindingsNg ? ['findingsng'] : []
					});
		} catch (err) {
			console.warn('Ops drain lead email failed:', err);
			error = 'Your details did not reach us. Please message us on WhatsApp instead.';
		} finally {
			isSubmitting = false;
		}
	}

	const severityCopy: Record<string, string> = {
		low: 'Lean operation. Automation here is optimisation, not rescue.',
		moderate: 'Meaningful drag. A targeted build pays for itself.',
		high: 'Serious leakage. You are funding a salary that produces nothing.',
		critical: 'Critical. Manual process is now your largest hidden cost centre.'
	};
</script>

<SEOMeta
	data={{
		title: 'Ops Drain Calculator - What Manual Processes Really Cost You | RyderTech',
		description:
			'Calculate the annual cost of your manual business processes, the hours automation recovers, and the payback period on an automation build. Free, instant, no signup to calculate.',
		canonical: 'https://www.rydertech.ng/labs/ops-drain'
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

<div class="brand drain">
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
				<span class="row"><span style="--d: 0">Your manual processes</span></span>
				<span class="row"><span style="--d: 1">have a price tag.</span></span>
			</h1>
			<p class="lead">
				Most teams never calculate it. Enter your real numbers and see the annual cost, the hours
				automation gives back, and how fast the build pays for itself.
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

				<h2 class="tasks-h">Manual tasks</h2>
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
					</fieldset>
				{/each}
				<button type="button" class="add" onclick={addTask}>+ Add another manual task</button>
			</form>

			<a class="running" href="#bill">
				<span>Your yearly bill</span>
				<b>{money(result.totalAnnualCost)}</b>
			</a>
		</div>

		<!-- The memorable bit: manual work written up as the invoice nobody sends you. -->
		<section class="bill" id="bill" aria-labelledby="bill-h">
			<div class="paper">
				<h2 id="bill-h">The bill for doing it by hand</h2>
				<p class="muted">Charged to your business every year</p>
				<ul class="lines">
					{#each result.tasks as line (line.id)}
						<li>
							<span>{line.label || 'Untitled task'}<small>{line.totalHours.toLocaleString()} hours</small></span>
							<b>{money(line.annualCost)}</b>
						</li>
					{:else}
						<li><span>Add a task to start the bill.</span></li>
					{/each}
				</ul>
				<div class="total">
					<span>Annual cost of manual work</span>
					<p aria-live="polite">{money(result.totalAnnualCost)}</p>
				</div>
				<p class="stamp" aria-hidden="true">Due every year</p>
				<p class="severity">{severityCopy[result.severity]}</p>
				<dl>
					<div><dt>Hours consumed per year</dt><dd>{result.totalAnnualHours.toLocaleString()}</dd></div>
					<div><dt>Recoverable by automation</dt><dd class="good">{money(result.recoverableAnnualCost)}</dd></div>
					<div><dt>Staff days freed per year</dt><dd>{result.daysFreedPerYear}</dd></div>
					<div><dt>Net saving after run costs</dt><dd class:bad={result.netAnnualSaving <= 0}>{money(result.netAnnualSaving)}</dd></div>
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
					<a class="pill fill" href="#plan">{unlocked ? 'See your recommended build' : 'Stop paying it'}</a>
					<a class="pill outline" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				</div>
			</div>
		</section>
	</div>

	<section class="wrap pad split" id="plan">
		<div>
			<h2 class="mega" use:reveal>Get it off the bill</h2>
			<p class="sub">
				See the build we would recommend for the tasks you entered, and tell us you want to talk about it.
			</p>
		</div>

		<div class="panel plan">
			{#if !unlocked}
				<h3>Your recommended build</h3>
				<p class="muted">Send us your details to see it here. We'll follow up about your tasks and how to automate them.</p>
				<form onsubmit={handleSubmit}>
					<label>Company <input type="text" autocomplete="organization" bind:value={company} /></label>
					<label>Email <input type="email" autocomplete="email" bind:value={email} placeholder="you@company.com" required /></label>
					<label class="check">
						<input type="checkbox" bind:checked={wantsFindingsNg} />
						<span>I'm also interested in pricing benchmarks for SaaS vendors I compete with.</span>
					</label>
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
					<a class="pill fill" href="/contact?tool=ops-drain">Book a scoping call</a>
					<button type="button" class="pill outline" onclick={getReport}>Get shareable audit report</button>
				</div>
				<a class="text" href="/services/ai">Or see how we automate it →</a>
			{/if}
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Stop paying by hand.</h2>
			<p>Tell us the task your team is tired of repeating. We will talk through how to automate it.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=ops-drain">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.drain .hero { padding-block: 28px 140px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }
	.drain h1 { font-size: clamp(min(46px, 11.5vw), 7vw, 100px); }
	.drain .hero .lead { margin-top: 20px; }

	.board {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
		gap: 24px;
		align-items: start;
		margin-top: -88px;
	}
	.panel { padding: 32px; border-radius: 24px; background: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.16); }
	.panel h2, .panel h3 { margin: 0; font-size: 28px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }
	.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
	.currency { display: flex; gap: 4px; padding: 4px; border-radius: 999px; background: #f4f5fa; }
	.currency button { padding: 6px 16px; border: 0; border-radius: 999px; background: transparent; font: inherit; font-weight: 700; cursor: pointer; }
	.currency button[aria-pressed='true'] { background: #12206b; color: #fff; }
	label { display: block; margin-top: 16px; font-weight: 600; }
	input:not([type='checkbox']), select {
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

	.bill { scroll-margin-top: 16px; min-width: 0; filter: drop-shadow(0 24px 30px rgb(14 21 51 / 0.18)); }
	.paper { position: relative; padding: 32px 32px 40px; background: #fffdf6; border-radius: 6px 6px 0 0; }
	/* Torn-off bottom edge */
	.paper::after {
		content: '';
		position: absolute;
		inset: 100% 0 auto;
		height: 12px;
		-webkit-mask: conic-gradient(from 135deg at top, #0000, #000 1deg 90deg, #0000 91deg) 50% / 24px 100%;
		mask: conic-gradient(from 135deg at top, #0000, #000 1deg 90deg, #0000 91deg) 50% / 24px 100%;
		background: #fffdf6;
	}
	.bill h2 { margin: 0; font-size: clamp(30px, 3.4vw, 44px); font-weight: 800; font-stretch: 80%; line-height: 1; }
	.lines { margin-top: 24px !important; }
	.lines li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; padding-block: 12px; border-top: 1px dashed #9aa0bd; }
	.lines li span { min-width: 0; overflow-wrap: anywhere; }
	.lines small { display: block; color: #4a5275; }
	.lines b, dd { font-variant-numeric: tabular-nums; }
	.total { padding-block: 16px; border-block: 4px double #0e1533; }
	.total span { font-weight: 700; }
	.total p {
		margin: 4px 0 0;
		color: #a3200d;
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: clamp(34px, 5vw, 60px);
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1;
		overflow-wrap: anywhere;
	}
	.stamp {
		width: fit-content;
		margin: 16px 0 0 auto;
		padding: 6px 16px;
		border: 4px double #a3200d;
		border-radius: 8px;
		color: #a3200d;
		font-size: 20px;
		font-weight: 700;
		rotate: -6deg;
		animation: thump 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) 0.7s both;
	}
	.severity { font-weight: 600; }
	dl { margin: 0; }
	dl div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; padding-block: 9px; border-top: 1px solid #e3e6f3; }
	dt { color: #4a5275; }
	dd { margin: 0; font-weight: 700; }
	.good { color: #0b6b45; }
	.bad { color: #a3200d; }
	.verdict { padding: 14px 16px; border-radius: 14px; background: #ffe4df; color: #7a1608; font-weight: 600; }
	.verdict.yes { background: #dcf5e8; color: #0b5236; }

	.split { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 48px; align-items: start; scroll-margin-top: 0; }
	.plan ul { margin-block: 16px 24px; }
	.plan li { padding-block: 12px; border-top: 1px solid #e3e6f3; }
	.check { display: flex; align-items: flex-start; gap: 10px; font-weight: 500; }
	.check input { flex: none; width: 18px; height: 18px; margin-top: 3px; accent-color: #12206b; }
	button.pill { font: inherit; font-weight: 700; cursor: pointer; }
	form > button.pill { margin-top: 20px; }
	button.pill:disabled { opacity: 0.6; cursor: wait; }
	.fill { border-color: #12206b; }
	.drain .outline { border-color: #12206b; background: transparent; color: #12206b; }
	.text { display: inline-block; margin-top: 16px; text-decoration: underline; text-underline-offset: 4px; }
	.error { color: #a3200d; font-weight: 600; }
	.drain .ghost { background: transparent; }

	@keyframes thump {
		from { opacity: 0; transform: scale(2); }
	}
	@media (prefers-reduced-motion: reduce) {
		.stamp { animation: none; }
	}
	@media (max-width: 900px) {
		.board, .split { grid-template-columns: minmax(0, 1fr); }
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.panel { padding: 22px; }
		.paper { padding: 22px 20px 30px; }
	}
</style>
