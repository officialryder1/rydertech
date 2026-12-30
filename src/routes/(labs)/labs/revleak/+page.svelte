<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { env } from '$env/dynamic/public';
		import { sendLeadEmail } from '$lib/email';
		import { formatMoney } from '$lib/opsDrain';
	import { computeRevLeak, type EngineInput, USD_NGN } from '$lib/revLeak';
	import { reportFromRevLeak, buildShareUrl } from '$lib/shareReport';
	import { scoreLead } from '$lib/leadScore';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	// Defaults model a realistic mid-size e-commerce / lead-gen site with a slow load.
	const PRESET: Omit<EngineInput, 'currency'> = {
		monthlyVisitors: 20000,
		conversionRate: 2.5,
		avgOrderValue: 25000,
		loadTimeSeconds: 5
	};

	let currency = $state<'NGN' | 'USD'>('NGN');
	let monthlyVisitors = $state(PRESET.monthlyVisitors);
	let conversionRate = $state(PRESET.conversionRate);
	let avgOrderValue = $state(PRESET.avgOrderValue);
	let loadTimeSeconds = $state(PRESET.loadTimeSeconds);

	let email = $state('');
	let company = $state('');
	let isSubmitting = $state(false);
	let unlocked = $state(false);
	let error = $state<string | null>(null);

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

	const input = $derived<EngineInput>({
		monthlyVisitors,
		conversionRate,
		avgOrderValue,
		loadTimeSeconds,
		currency
	});

	const result = $derived(computeRevLeak(input));
	const money = (n: number) => formatMoney(n, currency);
	const critical = $derived(result.severity === 'critical' || result.severity === 'high');

	// An emptied number field binds null; show it as 0 instead of throwing.
	const count = (n: number | null) => (n ?? 0).toLocaleString();
	const ordersNow = $derived(Math.round((monthlyVisitors * conversionRate) / 100));
	const ordersAt2s = $derived(Math.round((monthlyVisitors * result.conversionRateOptimal) / 100));
	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(`Hello RyderTech, RevLeak says my site leaks ${money(result.annualLeak)} a year at a ${loadTimeSeconds}s load. I want help making it faster.`)}`
	);

	function getReport() {
		const payload = reportFromRevLeak(result, currency);
		goto(buildShareUrl(payload));
	}

	function switchCurrency(next: 'NGN' | 'USD') {
		if (next === currency) return;
		currency = next;
		if (next === 'USD') {
			avgOrderValue = 170;
		} else {
			avgOrderValue = PRESET.avgOrderValue;
		}
	}

	function validEmail(v: string) {
		return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
	}

	function summaryText() {
		return [
			`Monthly visitors: ${count(monthlyVisitors)}`,
			`Current conversion: ${conversionRate}%`,
			`Avg order value: ${money(avgOrderValue)}`,
			`Load time: ${loadTimeSeconds}s`,
			'',
			`Conversion lost to slow load: ${result.lostConversionPct}%`,
			`Orders lost / month: ${result.lostOrdersPerMonth.toLocaleString()}`,
			`Revenue leaked / month: ${money(result.monthlyLeak)}`,
			`Revenue leaked / year: ${money(result.annualLeak)}`,
			`Severity: ${result.severity}`,
			'',
			'Recommended fixes:',
			...result.enhancements.map((e) => `- ${e}`)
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
				localStorage.setItem('rydertech_revleak_email', email);
				localStorage.setItem('rydertech_lead_captured', '1');
			} catch {}

			const annualLeakNGN = currency === 'USD' ? result.annualLeak * USD_NGN : result.annualLeak;
			const lead = scoreLead({
						tool: 'revleak',
						impactValue: annualLeakNGN,
						revenueAtRisk: annualLeakNGN,
						healthScore: result.severity === 'critical' ? 0 : result.severity === 'high' ? 25 : result.severity === 'moderate' ? 60 : 90
					});
					const leadScoreVal = lead.points;
					const leadTier = lead.tier;

					// Send the lead via unified helper (Resend primary, EmailJS fallback).
					await sendLeadEmail({
						from_name: company || 'RevLeak Auditor lead',
						from_email: email,
						company,
						budget: money(result.annualLeak),
						timeline: `${result.lostConversionPct}% conversion recovered`,
						message: `New RevLeak Auditor result (source: /labs/revleak). Lead score: ${leadScoreVal}/100 (${leadTier}).\n\n${summaryText()}`,
						lead_type: 'lead_magnet_revleak',
						lead_score: leadScoreVal,
						lead_tier: leadTier,
						lead_source: leadSource
					});

		} catch (err) {
			console.warn('RevLeak lead email failed:', err);
			error = 'Your details did not reach us. Please message us on WhatsApp instead.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<SEOMeta
	data={{
		title: 'RevLeak Auditor - How Much Revenue Your Slow Site Is Losing | RyderTech',
		description:
			'Calculate the revenue your slow website leaks every month from lost conversions. Free diagnostic from RyderTech - enter your traffic, conversion, and load time to see the cost.',
		canonical: 'https://www.rydertech.ng/labs/revleak'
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

<div class="brand leak">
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
				<span class="row"><span style="--d: 0">Your slow site</span></span>
				<span class="row"><span style="--d: 1">has a price tag.</span></span>
			</h1>
			<p class="lead">
				Speed isn't a vanity metric. Every second past 2s silently bleeds conversions. Enter your real
				numbers and see what your site loses each month, and what a fix is worth.
			</p>
		</div>
	</header>

	<div class="wrap board">
		<form class="panel controls" aria-labelledby="numbers-h" onsubmit={(e) => e.preventDefault()}>
			<div class="head">
				<h2 id="numbers-h">Your numbers</h2>
				<div class="currency" role="group" aria-label="Currency">
					{#each ['NGN', 'USD'] as c (c)}
						<button type="button" aria-pressed={currency === c} onclick={() => switchCurrency(c as 'NGN' | 'USD')}>{c}</button>
					{/each}
				</div>
			</div>
			<div class="fields">
				<label>Monthly visitors <input type="number" min="0" bind:value={monthlyVisitors} /></label>
				<label>Conversion rate (%) <input type="number" min="0" step="0.1" bind:value={conversionRate} /></label>
				<label>Average order value ({currency}) <input type="number" min="0" bind:value={avgOrderValue} /></label>
				<label>Load time (seconds) <input type="number" min="0.1" step="0.1" bind:value={loadTimeSeconds} /></label>
			</div>
		</form>

		<section class="panel result" class:critical aria-labelledby="result-h">
			<div class="figures">
				<h2 id="result-h">Revenue your site leaks per year</h2>
				<p class="big" aria-live="polite">{money(result.annualLeak)}</p>
				<p><b>{result.lostConversionPct}%</b> of conversions lost at a <b>{loadTimeSeconds ?? 0}s</b> load.</p>
				<dl>
					<div><dt>Lost per month</dt><dd>{money(result.monthlyLeak)}</dd></div>
					<div><dt>Orders lost per month</dt><dd>{result.lostOrdersPerMonth.toLocaleString()}</dd></div>
					<div><dt>Recoverable per year</dt><dd>{money(result.recoverableAnnual)}</dd></div>
				</dl>
			</div>

			<!-- The tank holds what a 2s load would earn; the empty part is what drains away. -->
			<div class="gauge" aria-hidden="true">
				<div class="tank">
					<div class="water" style="height: {100 - result.lostConversionPct}%"></div>
				</div>
				{#if result.lostConversionPct > 0}
					<div class="drips"><i></i><i></i><i></i></div>
				{/if}
				<small>{result.lostConversionPct > 0 ? `${result.lostConversionPct}% drained` : 'No leak'}</small>
			</div>

			<p class="verdict">{result.verdict}</p>
			<div class="ctas">
				<a class="pill solid" href="#plan">{unlocked ? 'See your fix plan' : 'Get the fix plan'}</a>
				<a class="pill ghost" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
			</div>
		</section>
	</div>

	<section class="wrap pad split">
		<div>
			<h2 class="mega" use:reveal>Where it goes</h2>
			<p class="sub">
				Conversion decays ~9% per second past the 2s "good" threshold. We never attribute more than 70%
				of conversion to speed.
			</p>
			<div class="flow">
				<p><b>{count(monthlyVisitors)}</b> visitors × <b>{conversionRate ?? 0}%</b> convert = <b>{ordersNow.toLocaleString()}</b> orders a month today</p>
				<p>A 2s load would hold <b>{result.conversionRateOptimal}%</b> = <b>{ordersAt2s.toLocaleString()}</b> orders a month</p>
				<p class="lost">You're losing <b>{result.lostOrdersPerMonth.toLocaleString()}</b> orders a month to slow load.</p>
			</div>
		</div>

		<div class="panel plan" id="plan">
			{#if !unlocked}
				<h2>Get the speed-fix blueprint</h2>
				<p>Send us your details and we'll follow up about your leak and how to fix it.</p>
				<form onsubmit={handleSubmit}>
					<label>Company <input type="text" autocomplete="organization" bind:value={company} /></label>
					<label>Email <input type="email" autocomplete="email" bind:value={email} placeholder="you@company.com" required /></label>
					{#if error}
						<p class="error" role="alert">{error}</p>
					{/if}
					<button type="submit" class="pill fill" disabled={isSubmitting}>
						{isSubmitting ? 'Sending…' : 'Send me the blueprint'}
					</button>
				</form>
			{:else}
				<h2>Your speed-fix plan</h2>
				{#if error}
					<p class="error" role="alert">{error} <a href={whatsapp} target="_blank" rel="noopener noreferrer">Open WhatsApp</a></p>
				{/if}
				<ul>
					{#each result.enhancements as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
				<div class="ctas">
					<a class="pill fill" href="/contact?tool=revleak">Book a performance audit</a>
					<button type="button" class="pill outline" onclick={getReport}>Get shareable audit report</button>
				</div>
				<a class="text" href="/services/web-design-in-nigeria">Or see our web rebuild work →</a>
			{/if}
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Stop the leak.</h2>
			<p>Send us your site. We will look at what is slowing it down and talk through the fix.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=revleak">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.leak .hero {
		padding-block: 28px 140px;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 24px;
		margin-bottom: 56px;
		font-weight: 600;
	}
	.bar a:hover {
		text-decoration: underline;
		text-underline-offset: 6px;
	}
	.logo {
		margin-right: auto;
		font-weight: 800;
		font-size: 22px;
	}
	.logo span {
		color: #d4af37;
	}
	.leak h1 {
		font-size: clamp(min(52px, 13vw), 7vw, 100px);
	}
	.leak .hero .lead {
		margin-top: 20px;
	}
	.board {
		display: grid;
		grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
		gap: 24px;
		align-items: start;
		margin-top: -88px;
	}
	.panel {
		padding: 32px;
		border-radius: 24px;
		background: #fff;
		box-shadow: 0 24px 60px rgb(14 21 51 / 0.16);
	}
	h2:not(.mega) {
		margin: 0;
	}
	.panel h2 {
		font-size: 28px;
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1.1;
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
	}
	.currency {
		display: flex;
		gap: 4px;
		padding: 4px;
		border-radius: 999px;
		background: #f4f5fa;
	}
	.currency button {
		padding: 6px 16px;
		border: 0;
		border-radius: 999px;
		background: transparent;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}
	.currency button[aria-pressed='true'] {
		background: #12206b;
		color: #fff;
	}
	label {
		display: block;
		margin-top: 18px;
		font-weight: 600;
	}
	input {
		display: block;
		box-sizing: border-box;
		width: 100%;
		margin-top: 6px;
		padding: 12px 14px;
		border: 2px solid #c3caf0;
		border-radius: 12px;
		background: #fff;
		color: #0e1533;
		font: inherit;
		font-size: 18px;
	}

	.result {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 120px;
		gap: 20px 28px;
		background: #0e1533;
		color: #fff;
	}
	.result h2 {
		font-size: 22px;
	}
	.big {
		margin: 8px 0;
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: clamp(34px, 5vw, 66px);
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.critical .big {
		color: #ff8a7a;
	}
	dl {
		margin: 20px 0 0;
	}
	dl div {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 12px;
		padding-block: 10px;
		border-top: 1px solid rgb(255 255 255 / 0.18);
	}
	dt {
		color: #d9def7;
	}
	dd {
		margin: 0;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	.gauge {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.tank {
		position: relative;
		width: 100%;
		flex: 1;
		min-height: 190px;
		border: 4px solid #8c9be0;
		border-top: 0;
		border-radius: 0 0 28px 28px;
		background: repeating-linear-gradient(45deg, transparent 0 8px, rgb(255 138 122 / 0.22) 8px 12px);
		overflow: hidden;
	}
	.water {
		position: absolute;
		inset: auto 0 0;
		background: #35c6e8;
		transition: height 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.water::before {
		content: '';
		position: absolute;
		inset: -5px 0 auto;
		height: 10px;
		background: radial-gradient(circle at 10px 10px, #35c6e8 10px, transparent 11px) 0 0 / 24px 10px;
		animation: slosh 1.6s linear infinite;
	}
	.drips {
		position: relative;
		width: 100%;
		height: 56px;
	}
	.drips i {
		position: absolute;
		left: calc(50% - 5px);
		top: 0;
		width: 10px;
		height: 14px;
		border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
		background: #35c6e8;
		opacity: 0;
		animation: drip 1.5s ease-in infinite;
	}
	.drips i:nth-child(2) {
		animation-delay: 0.5s;
	}
	.drips i:nth-child(3) {
		animation-delay: 1s;
	}
	.gauge small {
		font-weight: 700;
		text-align: center;
	}
	.verdict,
	.result .ctas {
		grid-column: 1 / -1;
		margin: 0;
	}
	.verdict {
		font-size: 18px;
		color: #d9def7;
	}

	.split {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 48px;
		align-items: start;
	}
	.split .sub {
		margin-bottom: 24px;
	}
	.flow p {
		margin: 0;
		padding-block: 18px;
		border-top: 2px solid #12206b;
		font-size: 18px;
	}
	.flow .lost {
		padding: 18px 20px;
		border: 0;
		border-radius: 18px;
		background: #ffe4df;
		color: #7a1608;
	}
	.plan {
		scroll-margin-top: 24px;
	}
	.plan > p {
		color: #4a5275;
	}
	.plan ul {
		margin-block: 16px 24px;
	}
	.plan li {
		padding-block: 12px;
		border-top: 1px solid #e3e6f3;
	}
	.plan button.pill {
		margin-top: 20px;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}
	.plan .ctas button.pill {
		margin-top: 0;
	}
	.plan button:disabled {
		opacity: 0.6;
		cursor: wait;
	}
	.plan .outline {
		border-color: #12206b;
		background: #fff;
		color: #12206b;
	}
	.text {
		display: inline-block;
		margin-top: 16px;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.error {
		color: #a3200d;
		font-weight: 600;
	}
	.leak .ghost {
		background: transparent;
	}

	@keyframes slosh {
		to {
			background-position: 24px 0;
		}
	}
	@keyframes drip {
		20% {
			opacity: 1;
		}
		to {
			transform: translateY(42px);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.water::before,
		.drips i {
			animation: none;
		}
		.water {
			transition: none;
		}
		.drips i:first-child {
			opacity: 1;
		}
	}
	@media (max-width: 900px) {
		.board,
		.split {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 640px) {
		.bar {
			gap: 14px;
			font-size: 14px;
			margin-bottom: 40px;
		}
		.bar .wide {
			display: none;
		}
		.logo {
			font-size: 18px;
		}
		.panel {
			padding: 22px;
		}
		.result {
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
		}
		.tank {
			flex: none;
			height: 140px;
			min-height: 0;
		}
	}
</style>
