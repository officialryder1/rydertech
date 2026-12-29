<script lang="ts">
	import { flip } from 'svelte/animate';
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { calculateGateways, RATES_CHECKED } from '$lib/gatewayCalc';
	import { reveal, reducedMotion } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	let monthlyVolume = $state(10_000_000);
	let avgTicket = $state(25_000);
	let transferPct = $state(60);
	let cardPct = $state(35);
	let intCardPct = $state(5);

	const result = $derived(calculateGateways({ monthlyVolume, avgTicket, transferPct, cardPct, intCardPct }));
	const dearest = $derived(Math.max(1, ...result.gateways.map((g) => g.annualFee)));
	const share = $derived(transferPct + cardPct + intCardPct);
	const pct = (n: number) => (share ? Math.round((n / share) * 100) : 0);
	const money = (n: number) => '₦' + Math.round(n).toLocaleString('en-US');

	// A fixed list, so the sources do not reshuffle when the ranking changes.
	const sources = calculateGateways({ monthlyVolume: 0, avgTicket: 1000, transferPct: 1, cardPct: 0, intCardPct: 0 })
		.gateways.filter((g) => g.confirmed)
		.sort((a, b) => a.name.localeCompare(b.name));

	const channels = [
		{ key: 'transfer', label: 'Bank transfer' },
		{ key: 'card', label: 'Nigerian card' },
		{ key: 'international', label: 'Foreign card' }
	] as const;

	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(`Hello RyderTech, I take about ${money(monthlyVolume)} a month online and want help setting up payments.`)}`
	);

	const faqs = [
		{
			q: 'Which payment gateway is cheapest in Nigeria?',
			a: 'It depends on how your customers pay and how much each payment is. A transfer-heavy business and a card-heavy one can get different answers, so set the sliders to match yours.'
		},
		{
			q: 'Do these fees include VAT?',
			a: 'No. Fees are shown before 7.5% VAT.'
		},
		{
			q: 'Why is one price marked as not confirmed?',
			a: "We could not open Interswitch's price page, so its figures come from third-party listings. It is shown for comparison and is never named the cheapest."
		}
	];
	const jsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
	}).replace(/</g, '\\u003c');
</script>

<SEOMeta
	data={{
		title: 'Paystack vs Flutterwave vs Monnify Fee Calculator | RyderTech',
		description:
			'Compare Nigerian payment gateway fees for your own sales: Paystack, Flutterwave, Monnify and Interswitch. Free calculator, no signup.',
		canonical: 'https://www.rydertech.ng/labs/gateway-calc'
	}}
/>
<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
	{@html `<script type="application/ld+json">${jsonLd}<\/script>`}
</svelte:head>

<div class="brand gate">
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
				<span class="row"><span style="--d: 0">What do payments</span></span>
				<span class="row"><span style="--d: 1">cost you?</span></span>
			</h1>
			<p class="lead">Move the sliders to match your sales. The fees update as you go.</p>
		</div>
	</header>

	<div class="wrap board">
		<form class="controls" aria-label="Your sales" onsubmit={(e) => e.preventDefault()}>
			<label for="volume">Sales each month <output>{money(monthlyVolume)}</output></label>
			<input id="volume" type="range" min="500000" max="200000000" step="500000" bind:value={monthlyVolume} aria-valuetext={money(monthlyVolume)} />
			<label for="ticket">Average payment <output>{money(avgTicket)}</output></label>
			<input id="ticket" type="range" min="1000" max="500000" step="1000" bind:value={avgTicket} aria-valuetext={money(avgTicket)} />

			<fieldset>
				<legend>How customers pay</legend>
				<div class="mix" aria-hidden="true">
					<i style="flex-grow: {pct(transferPct)}"></i><i style="flex-grow: {pct(cardPct)}"></i><i style="flex-grow: {pct(intCardPct)}"></i>
				</div>
				<label class="t" for="transfer">Bank transfer <output>{pct(transferPct)}%</output></label>
				<input id="transfer" type="range" min="0" max="100" step="5" bind:value={transferPct} />
				<label class="c" for="card">Nigerian card <output>{pct(cardPct)}%</output></label>
				<input id="card" type="range" min="0" max="100" step="5" bind:value={cardPct} />
				<label class="i" for="foreign">Foreign card <output>{pct(intCardPct)}%</output></label>
				<input id="foreign" type="range" min="0" max="100" step="5" bind:value={intCardPct} />
			</fieldset>
		</form>

		<section class="race" aria-labelledby="race-h">
			<h2 id="race-h">Fees in a year</h2>
			<p class="verdict" aria-live="polite">{result.verdict}</p>
			<ol>
				{#each result.gateways as g (g.id)}
					<li class:best={g.id === result.cheapestGateway.id} class:unsure={!g.confirmed} animate:flip={{ duration: reducedMotion() ? 0 : 500 }}>
						<div class="line">
							<strong>{g.name}</strong>
							{#if g.id === result.cheapestGateway.id}<em>Cheapest</em>{/if}
							{#if !g.confirmed}<em class="warn">Price not confirmed</em>{/if}
							<b>{money(g.annualFee)}</b>
						</div>
						<div class="track" aria-hidden="true"><i style="width: {(g.annualFee / dearest) * 100}%"></i></div>
						<small>{g.effectiveRatePct}% of sales. Money arrives: {g.payoutSpeed.toLowerCase()}.</small>
					</li>
				{/each}
			</ol>
		</section>
	</div>

	<section class="wrap pad" aria-labelledby="one-h">
		<h2 class="mega" id="one-h" use:reveal>On one {money(Math.max(500, avgTicket))} payment</h2>
		<p class="sub">What each provider takes, by how the customer pays.</p>
		<div class="scroll">
			<table>
				<thead>
					<tr>
						<th scope="col">Provider</th>
						{#each channels as ch (ch.key)}<th scope="col">{ch.label}</th>{/each}
					</tr>
				</thead>
				<tbody>
					{#each result.gateways as g (g.id)}
						<tr>
							<th scope="row">{g.name}{#if !g.confirmed}<span> *</span>{/if}</th>
							{#each channels as ch (ch.key)}<td>{money(g.perPayment[ch.key])}</td>{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<div class="notes">
			<p>
				Rates checked on {RATES_CHECKED} against the price pages of
				{#each sources as g, n (g.id)}{n ? ', ' : ''}<a href={g.source} target="_blank" rel="noopener noreferrer">{g.name}</a>{/each}.
				* Interswitch's price page would not open, so its figures come from third-party listings.
			</p>
			<p>Fees are before 7.5% VAT and assume every payment is your average size. Paystack's transfer figure is its dedicated virtual account rate (1%, capped at ₦300). Providers can change prices or agree a rate with you.</p>
		</div>
	</section>

	<section class="wrap faq" aria-labelledby="faq-h">
		<h2 class="mega" id="faq-h" use:reveal>Questions people ask</h2>
		{#each faqs as f (f.q)}
			<details>
				<summary>{f.q}</summary>
				<p>{f.a}</p>
			</details>
		{/each}
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Need payments set up right?</h2>
			<p>We build checkouts that confirm payments on their own, with a backup provider if one goes down.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact">Contact RyderTech</a>
			</div>
		</div>
	</section>

	<nav class="wrap more" aria-label="More free tools">
		<h2>More free tools</h2>
		<a href="/labs/cost-estimator">What would a new website cost?</a>
		<a href="/labs/website-rater">How good is your website?</a>
		<a href="/labs/ops-drain">What is manual work costing you?</a>
	</nav>
</div>

<style>
	.gate .hero {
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
	.gate h1 {
		font-size: clamp(min(52px, 13vw), 7vw, 100px);
	}
	.gate .hero .lead {
		margin-top: 20px;
	}

	.board {
		display: grid;
		grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
		gap: 24px;
		align-items: start;
		margin-top: -88px;
	}
	.controls,
	.race {
		padding: 32px;
		border-radius: 24px;
		background: #fff;
		box-shadow: 0 24px 60px rgb(14 21 51 / 0.16);
	}
	label {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin-top: 20px;
		font-weight: 600;
	}
	label:first-child {
		margin-top: 0;
	}
	output {
		font-weight: 800;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	input[type='range'] {
		width: 100%;
		height: 32px;
		accent-color: #12206b;
		cursor: pointer;
	}
	fieldset {
		margin: 28px 0 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	legend {
		padding: 0;
		font-size: 24px;
		font-weight: 800;
	}
	.mix {
		display: flex;
		gap: 3px;
		height: 14px;
		margin-top: 14px;
		border-radius: 999px;
		overflow: hidden;
	}
	.mix i {
		flex-basis: 0;
		background: #12206b;
		transition: flex-grow 0.3s;
	}
	.mix i:nth-child(2) {
		background: #35c6e8;
	}
	.mix i:nth-child(3) {
		background: #d4af37;
	}
	.t,
	.c,
	.i {
		justify-content: flex-start;
	}
	.t output,
	.c output,
	.i output {
		margin-left: auto;
	}
	.t::before,
	.c::before,
	.i::before {
		content: '';
		align-self: center;
		width: 12px;
		height: 12px;
		border-radius: 3px;
		background: #12206b;
	}
	.c::before {
		background: #35c6e8;
	}
	.i::before {
		background: #d4af37;
	}

	.race h2 {
		margin: 0;
		font-size: clamp(34px, 4vw, 48px);
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1;
	}
	.verdict {
		min-height: 3.2em;
		margin: 12px 0 20px;
		color: #4a5275;
	}
	.race ol {
		display: grid;
		gap: 12px;
	}
	.race li {
		padding: 18px 20px;
		border-radius: 18px;
		background: #f4f5fa;
	}
	.race li.best {
		background: #12206b;
		color: #fff;
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 10px;
	}
	.line strong {
		font-size: 20px;
	}
	.line em {
		padding: 2px 10px;
		border-radius: 999px;
		background: #35c6e8;
		color: #0e1533;
		font-style: normal;
		font-size: 12px;
		font-weight: 700;
	}
	.line em.warn {
		background: #ffe9b8;
		color: #6b4a00;
	}
	.line b {
		margin-left: auto;
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: 30px;
		font-weight: 800;
		font-stretch: 80%;
		font-variant-numeric: tabular-nums;
	}
	.track {
		height: 12px;
		margin-block: 10px;
		border-radius: 999px;
		background: #dfe2f1;
		overflow: hidden;
	}
	.best .track {
		background: rgb(255 255 255 / 0.18);
	}
	.track i {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: #8c9be0;
		transition: width 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.best .track i {
		background: #35c6e8;
	}
	.unsure .track i {
		background: repeating-linear-gradient(45deg, #8c9be0 0 6px, #c3caf0 6px 12px);
	}
	.race small {
		color: #4a5275;
		font-size: 14px;
	}
	.race .best small {
		color: #d9def7;
	}

	.scroll {
		overflow-x: auto;
		border-radius: 20px;
		background: #fff;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	th,
	td {
		padding: 18px 20px;
		text-align: right;
		white-space: nowrap;
	}
	th:first-child {
		text-align: left;
	}
	thead th {
		background: #12206b;
		color: #fff;
		font-weight: 600;
	}
	tbody tr + tr {
		border-top: 1px solid #e3e6f3;
	}
	.notes {
		margin-top: 20px;
		max-width: 80ch;
		font-size: 15px;
		color: #4a5275;
	}
	.notes a {
		text-decoration: underline;
	}

	.faq {
		padding-bottom: 96px;
	}
	.faq .mega {
		margin-bottom: 32px;
	}
	.faq details {
		border-top: 2px solid #12206b;
	}
	.faq summary {
		padding-block: 22px;
		font-size: 21px;
		font-weight: 700;
		cursor: pointer;
	}
	.faq p {
		max-width: 68ch;
		margin: 0 0 24px;
		color: #4a5275;
	}
	.gate .ghost {
		background: transparent;
	}
	.more {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		padding-block: 48px;
	}
	.more h2 {
		width: 100%;
		margin: 0;
		font-size: 28px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.more a {
		padding: 10px 18px;
		border-radius: 999px;
		background: #fff;
		font-weight: 600;
	}
	.more a:hover {
		background: #12206b;
		color: #fff;
	}

	@media (max-width: 900px) {
		.board {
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
		.controls,
		.race {
			padding: 22px;
		}
		.line b {
			font-size: 26px;
		}
		th,
		td {
			padding: 14px 12px;
			font-size: 14px;
		}
	}
</style>
