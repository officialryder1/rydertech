<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { supabase } from '$lib/supabaseClient';
	import { sendLeadEmail } from '$lib/email';
	import { reveal, reducedMotion } from '$lib/home/motion';
	import '$lib/styles/brand.css';
	import { tick } from 'svelte';
	import { computeQDayRisk, type QDayInput, type QDayResult, type RiskLevel } from '$lib/qDayReadiness';
	import { reportFromQDay, buildShareUrl } from '$lib/shareReport';
	import { page } from '$app/stores';

	// Defaults model a mid-size firm with notable quantum exposure
	const DEFAULTS: QDayInput = {
		handlesSensitiveData: true,
		sensitiveRecordCount: 50000,
		retentionYears: 7,
		cryptoInventoryDone: false,
		legacyCryptoPct: 85,
		activePki: true,
		endpointPatchablePct: 60,
		hasPQCPlan: false,
		annualRevenueUSD: 2_500_000
	};

	let form = $state<QDayInput>({ ...DEFAULTS });
	let result = $state<QDayResult | null>(null);
	let email = $state('');
	let isSubmitting = $state(false);
	let unlocked = $state(false);
	let sendFailed = $state(false);
	let copied = $state('');
	let error = $state<string | null>(null);

	// Capture lead source from URL params (utm_source, tool)
	const _utmSource = $page.url.searchParams.get("utm_source");
	const _toolParam = $page.url.searchParams.get("tool");
	const leadSource = $derived([
		_utmSource ? `utm:${_utmSource}` : "",
		_toolParam ? `tool:${_toolParam}` : ""
	].filter(Boolean).join("|") || "direct");

	const riskLabel: Record<RiskLevel, string> = {
		low: 'Low exposure: keep watching',
		moderate: 'Moderate exposure: start planning',
		high: 'High exposure: plan the migration now',
		critical: 'Critical exposure: make this a priority'
	};

	const NOW = new Date().getFullYear();

	// Bar positions for "how long must today's data stay secret" against NIST's draft dates.
	const horizon = $derived.by(() => {
		const until = NOW + form.retentionYears;
		const end = Math.max(until, 2035) + 1;
		const at = (year: number) => ((year - NOW) / (end - NOW)) * 100;
		return { until, secret: at(until), d2030: at(2030), d2035: at(2035) };
	});

	// The engine's arrival "dates" come from the answers, not from any forecast, so they are left out of the report.
	const reportUrl = $derived.by(() => {
		if (!result) return '';
		const report = reportFromQDay(result);
		report.verdict = `${riskLabel[result.riskLevel]}. This is a self-assessment from your answers. Nobody knows when a quantum computer able to break RSA and elliptic-curve encryption will exist.`;
		report.rows = report.rows.filter((r) => r.label !== 'Time until exposed' && r.label !== 'Quantum timeline');
		report.rows = report.rows.map((r) =>
			r.label === 'Revenue at risk (USD)' ? { ...r, label: 'Illustrative revenue at risk (USD)' } : r
		);
		return buildShareUrl(report);
	});

	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(
			result
				? `Hello RyderTech, I scored ${result.score}/100 for exposure on the Q-Day Readiness Score. I want to talk about it.`
				: 'Hello RyderTech, I want to talk about getting ready for post-quantum cryptography.'
		)}`
	);

	function validate(): string | null {
		const between = (n: number, max: number) => Number.isFinite(n) && n >= 0 && n <= max;
		if (!between(form.sensitiveRecordCount, Number.MAX_SAFE_INTEGER)) return 'Enter a sensitive record count of 0 or more.';
		if (!between(form.retentionYears, 50)) return 'Retention years must be between 0 and 50.';
		if (!between(form.legacyCryptoPct, 100)) return 'Legacy crypto percentage must be between 0 and 100.';
		if (!between(form.endpointPatchablePct, 100)) return 'Endpoint patchable percentage must be between 0 and 100.';
		if (!between(form.annualRevenueUSD, Number.MAX_SAFE_INTEGER)) return 'Enter an annual revenue of 0 or more.';
		return null;
	}

	async function goTo(id: string) {
		await tick();
		const el = document.getElementById(id);
		el?.focus({ preventScroll: true });
		el?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
	}

	function handleCalculate(e: Event) {
		e.preventDefault();
		error = validate();
		if (error) return;
		result = computeQDayRisk(form);
		goTo('result');
	}

	async function handleEmailCapture(e: Event) {
		e.preventDefault();
		error = null;
		if (!email || !email.includes('@')) {
			error = 'Please enter a valid email address.';
			return;
		}
		isSubmitting = true;
		sendFailed = false;
		try {
			localStorage.setItem('ryday_qday_email', email);
		} catch {}

		try {
			await sendLeadEmail({
				from_name: 'Q-Day Readiness Score',
				from_email: email,
				company: '',
				budget: '',
				timeline: '',
				message: 'New lead from Q-Day Readiness calculator.',
				lead_type: 'qday_readiness',
				lead_source: leadSource
			});
		} catch (err) {
			console.warn('Lead email failed:', err);
			sendFailed = true;
		}

		// Best-effort backup in Supabase, whether or not the send worked.
		try {
			const { error: dbErr } = await supabase
				.from('newsletter_subscriptions')
				.insert([{ email, source: 'qday_readiness', subscribed_at: new Date().toISOString(), lead_source: leadSource }]);
			if (dbErr) throw dbErr;
		} catch (dbErr) {
			console.error('Q-Day lead NOT persisted:', dbErr);
		}

		// The report is built in the browser, so it unlocks even if the send failed.
		unlocked = true;
		isSubmitting = false;
	}

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(new URL(reportUrl, window.location.origin).href);
			copied = 'Link copied.';
		} catch {
			copied = 'Could not copy. Open the report and copy the address from your browser.';
		}
	}

	function reset() {
		form = { ...DEFAULTS };
		result = null;
		email = '';
		unlocked = false;
		sendFailed = false;
		copied = '';
		error = null;
		goTo('assess');
	}
</script>

<SEOMeta
	data={{
		title: 'Q-Day Readiness Score - Quantum Crypto Risk Assessment | RyderTech',
		description: 'Check your exposure to the quantum threat to encryption. A free self-assessment with an exposure score, an illustrative revenue figure and a post-quantum action plan.',
		canonical: 'https://www.rydertech.ng/labs/q-day-readiness',
		ogImage: 'https://www.rydertech.ng/icons/og-image.png'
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

<div class="brand qday">
	<header class="hero">
		<div class="wrap">
			<nav class="bar" aria-label="RyderTech">
				<a class="logo" href="/">RYDER<span>TECH</span></a>
				<a href="/labs">All tools</a>
				<a href="/services">Services</a>
				<a class="wide" href="/blog">Blog</a>
				<a href="/contact">Contact</a>
			</nav>
			<div class="top">
				<div>
					<h1>
						<span class="row"><span style="--d: 0">Locked today.</span></span>
						<span class="row"><span style="--d: 1">Readable later?</span></span>
					</h1>
					<p class="lead">
						A large enough quantum computer could break the RSA and elliptic-curve encryption in wide use.
						Data copied today can be kept and opened then. The Q-Day Readiness Score shows where you stand.
					</p>
					<p class="ctas"><a class="pill solid" href="#assess">Check my exposure</a></p>
				</div>
				<figure class="cipher">
					<figcaption>Illustration: harvest now, decrypt later</figcaption>
					{#each [['9f3a c1e7 04bb 7d2e a95c', 'Patient: diagnosis notes'], ['51d8 0e6f b3a2 c974 1fe0', 'Account 0042: balance'], ['e27b 8c15 6da9 30f4 bb81', 'Contract: merger terms'], ['04c6 f9d2 7a3e 1b58 c2ad', 'Design file: version 3']] as [locked, open], i}
						<p style="--d: {i}" aria-hidden="true"><span class="locked">{locked}</span><span class="open">{open}</span></p>
					{/each}
				</figure>
			</div>
		</div>
	</header>

	<div class="wrap board" id="assess" tabindex="-1">
		{#if !result}
			<form class="panel" aria-labelledby="form-h" novalidate onsubmit={handleCalculate}>
				<h2 id="form-h">Your exposure</h2>
				<p class="muted">The boxes start filled with an example company. Change them to yours.</p>

				<fieldset>
					<legend>Do you handle sensitive data (personal, payment or intellectual property)?</legend>
					<label class="check"><input type="radio" bind:group={form.handlesSensitiveData} value={true} /> Yes</label>
					<label class="check"><input type="radio" bind:group={form.handlesSensitiveData} value={false} /> No</label>
				</fieldset>

				<div class="two">
					<label class="field">Sensitive records (customers, users, transactions)
						<input type="number" min="0" bind:value={form.sensitiveRecordCount} />
					</label>
					<label class="field">Years the data is kept
						<input type="number" min="0" max="50" bind:value={form.retentionYears} />
					</label>
				</div>

				<label class="field">Systems still on RSA or elliptic-curve cryptography: <b>{form.legacyCryptoPct}%</b>
					<input type="range" min="0" max="100" step="5" bind:value={form.legacyCryptoPct} />
				</label>
				<label class="field">Devices you can patch automatically: <b>{form.endpointPatchablePct}%</b>
					<input type="range" min="0" max="100" step="5" bind:value={form.endpointPatchablePct} />
				</label>

				<fieldset>
					<legend>Already in place</legend>
					<label class="check block"><input type="checkbox" bind:checked={form.cryptoInventoryDone} /> A maintained inventory of where cryptography is used</label>
					<label class="check block"><input type="checkbox" bind:checked={form.activePki} /> Active PKI and certificate lifecycle management</label>
					<label class="check block"><input type="checkbox" bind:checked={form.hasPQCPlan} /> A formal post-quantum migration plan</label>
				</fieldset>

				<label class="field">Annual revenue (USD)
					<input type="number" min="0" step="1000" bind:value={form.annualRevenueUSD} />
				</label>

				{#if error}<p class="error" role="alert">{error}</p>{/if}
				<button type="submit" class="pill fill go">Calculate my Q-Day score</button>
			</form>
		{:else}
			<section class="panel" id="result" tabindex="-1" aria-labelledby="result-h">
				<h2 id="result-h">Your exposure score</h2>
				<p class="big {result.riskLevel}">{result.score}<small>/100</small></p>
				<p class="stamp {result.riskLevel}">{riskLabel[result.riskLevel]}</p>
				<p class="muted">Higher means more exposed. It is a weighted total of your answers, not a security audit.</p>

				{#if result.revenueAtRiskUSD > 0}
					<div class="money">
						<b>${result.revenueAtRiskUSD.toLocaleString()}</b>
						Illustrative revenue at risk. Our rule of thumb: 10% of annual revenue, scaled down below 100,000
						records or 10 years of retention. It is not a measured breach cost.
					</div>
				{/if}

				<h3>What drives the score</h3>
				<ul class="factors">
					{#each result.factors as factor, i}
						<li>
							<p><b>{factor.label}</b> <span class="tag {factor.impact}">{factor.impact}</span></p>
							<p>{factor.description}</p>
							<div class="meter" aria-hidden="true"><i style="--w: {(factor.points / factor.maxPoints) * 100}%; --d: {i}"></i></div>
							<p class="muted small">{Math.round(factor.points)} of {factor.maxPoints} points</p>
						</li>
					{/each}
				</ul>

				<h3>Action plan</h3>
				<ol class="plan">
					{#each result.recommendations as rec}
						<li>
							<span class="tag {rec.priority}">{rec.priority}</span>
							<p><b>{rec.title}</b></p>
							<p>{rec.description}</p>
							<p class="muted small">Rough effort estimate: {rec.estimatedEffort}</p>
						</li>
					{/each}
				</ol>
				<button type="button" class="pill outline go" onclick={reset}>Run another assessment</button>
			</section>
		{/if}

		<div class="side">
			<section class="panel dark" aria-labelledby="horizon-h">
				<h2 id="horizon-h">Your secrecy window</h2>
				{#if form.retentionYears >= 0 && form.retentionYears <= 50}
					<p>Data encrypted in {NOW} and kept {form.retentionYears} years has to stay secret until <b>{horizon.until}</b>.</p>
					<div class="track" aria-hidden="true">
						<i style="width: {horizon.secret}%"></i>
						<s style="left: {horizon.d2030}%"></s>
						<s style="left: {horizon.d2035}%"></s>
					</div>
				{/if}
				<p class="small">
					The two marks are 2030 and 2035. NIST's draft transition plan (IR 8547) proposes deprecating some of
					today's public-key strengths, including RSA-2048, after 2030 and disallowing RSA and elliptic-curve
					algorithms after 2035. These are draft policy dates, not a prediction of when encryption will be broken.
				</p>
			</section>

			{#if result}
				<section class="panel" aria-labelledby="report-h">
					<h2 id="report-h">Shareable report</h2>
					{#if !unlocked || sendFailed}
						<form novalidate onsubmit={handleEmailCapture}>
							<label class="field">Email
								<input type="email" bind:value={email} autocomplete="email" placeholder="you@company.com" />
							</label>
							<p class="muted small">
								This sends your email address to RyderTech and adds it to our newsletter list. The report opens
								here as a link.
							</p>
							{#if error}<p class="error" role="alert">{error}</p>{/if}
							{#if sendFailed}
								<p class="error" role="alert">
									Your details did not reach us. Try again, or
									<a href={whatsapp} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.
								</p>
							{/if}
							<button type="submit" class="pill fill go" disabled={isSubmitting}>
								{isSubmitting ? 'Sending…' : sendFailed ? 'Try sending again' : 'Get shareable report'}
							</button>
						</form>
					{/if}
					{#if unlocked}
						<p>Your report link is ready. Anyone you give it to can read it.</p>
						<a class="pill fill go" href={reportUrl}>Open report</a>
						<button type="button" class="pill outline go" onclick={copyLink}>Copy link</button>
						<button type="button" class="pill outline go" onclick={() => window.print()}>Print this page</button>
						<p class="muted small" role="status">{copied}</p>
					{/if}
				</section>
			{/if}

			<section class="panel next" aria-labelledby="talk-h">
				<h2 id="talk-h">Want to talk it through?</h2>
				<p>Tell us what you run and what has to stay secret, and we can talk about where to start.</p>
				<div class="ctas">
					<a class="pill fill" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
					<a class="pill outline" href="/contact?tool=q-day-readiness">Send an enquiry</a>
				</div>
			</section>
		</div>
	</div>

	<section class="wrap pad">
		<h2 class="mega" use:reveal>Start before Q-Day</h2>
		<p class="sub">Nobody knows the date. These three steps are useful whenever it comes.</p>
		<ul class="steps">
			<li><b>Find it</b> List where public-key cryptography is used: certificates, VPNs, signing, stored backups, vendors.</li>
			<li><b>Rank it</b> Put first the data that has to stay secret the longest and travels where it can be copied.</li>
			<li><b>Move it</b> NIST published its first post-quantum standards in August 2024: FIPS 203 (ML-KEM), 204 (ML-DSA) and 205 (SLH-DSA).</li>
		</ul>
		<a class="text" href="/blog/q-day-post-quantum-cryptography-2026">Read: Q-Day is coming, and why post-quantum cryptography matters →</a>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>What must still be secret in ten years?</h2>
			<p>Talk to RyderTech about planning your move to post-quantum cryptography.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=q-day-readiness">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.qday .hero { padding-block: 28px 140px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
	.bar a:hover, .text:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }
	.top { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 48px; align-items: center; }
	.qday h1 { font-size: clamp(min(44px, 11vw), 6vw, 84px); }
	.qday .hero .lead { margin-block: 20px 28px; }

	/* Ciphertext lines wipe open one after another. At rest (and with reduced motion) half stay locked. */
	.cipher { margin: 0; padding: 24px; border: 1px solid #8c9be0; border-radius: 16px; background: #0b1446; }
	figcaption { margin-bottom: 8px; font-size: 14px; color: #d9def7; }
	.cipher p { display: grid; margin: 0; padding-block: 12px; border-top: 1px solid #2b3a85; font: 15px/1.5 ui-monospace, Consolas, monospace; }
	.cipher span { grid-area: 1 / 1; min-width: 0; overflow: hidden; white-space: nowrap; }
	.locked { color: #8c9be0; }
	.open { color: #ffe45c; background: #0b1446; clip-path: inset(0 100% 0 0); animation: unlock 1s ease-in-out calc(1.2s + var(--d) * 0.6s) both; }
	.cipher p:nth-of-type(n + 3) .open { display: none; }

	.board { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 24px; align-items: start; margin-top: -88px; scroll-margin-top: 16px; }
	.panel { min-width: 0; padding: 32px; border-radius: 24px; background: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.16); overflow-wrap: anywhere; scroll-margin-top: 16px; }
	.side { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }
	.panel h2 { margin: 0 0 12px; font-size: 28px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }
	h3 { margin: 28px 0 8px; font-size: 20px; }

	fieldset { min-width: 0; margin: 20px 0 0; padding: 0; border: 0; }
	legend { padding: 0; margin-bottom: 6px; font-weight: 600; }
	.check { display: inline-flex; gap: 10px; align-items: baseline; margin-right: 20px; padding-block: 6px; }
	.check.block { display: flex; }
	input { accent-color: #12206b; }
	.two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: end; }
	.field { display: block; margin-top: 20px; font-weight: 600; }
	.field input { display: block; box-sizing: border-box; width: 100%; margin-top: 6px; }
	.field input:not([type='range']) { padding: 10px 12px; border: 2px solid #c3caf0; border-radius: 12px; background: #fff; color: #0e1533; font: inherit; font-size: 16px; }

	button.pill { font: inherit; font-weight: 700; cursor: pointer; }
	.go { display: block; box-sizing: border-box; width: 100%; margin-top: 18px; text-align: center; }
	button:disabled { opacity: 0.6; cursor: wait; }
	.brand .outline { border-color: #12206b; background: #fff; color: #12206b; }
	.muted { color: #4a5275; }
	.small { font-size: 14px; }
	.error { color: #a3200d; font-weight: 600; }
	.error a, .text { text-decoration: underline; text-underline-offset: 4px; }

	.big { margin: 0; font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif; font-size: clamp(80px, 9vw, 120px); font-weight: 800; font-stretch: 80%; line-height: 1; }
	.big small { font-size: 28px; color: #4a5275; }
	.stamp { display: inline-block; margin: 8px 0 0; padding: 4px 14px; border: 3px double currentColor; border-radius: 6px; font-weight: 700; font-size: 18px; }
	.low { color: #17663a; }
	.moderate, .medium { color: #7a5200; }
	.high, .critical { color: #a3200d; }
	.money { margin-top: 20px; padding: 20px; border-radius: 12px; background: #f4f5fa; }
	.money b { display: block; font-size: 32px; }
	.factors li, .plan li { padding-block: 14px; border-top: 1px solid #e3e6f3; }
	.factors p, .plan p { margin: 4px 0 0; }
	.tag { font-size: 13px; font-weight: 700; text-transform: uppercase; }
	.meter { height: 8px; margin-top: 8px; border-radius: 4px; background: #e3e6f3; overflow: hidden; }
	.meter i { display: block; width: var(--w); height: 100%; background: #12206b; animation: grow 0.8s ease-out calc(var(--d) * 80ms) both; }

	.panel.dark { background: #0b1446; color: #fff; }
	.track { position: relative; height: 16px; margin-block: 20px; border-radius: 8px; background: #2b3a85; }
	.track i { display: block; height: 100%; border-radius: 8px; background: #ffe45c; transition: width 0.3s; }
	.track s { position: absolute; top: -6px; bottom: -6px; width: 3px; margin-left: -1px; background: #35c6e8; }
	.next { background: #e2f7fc; }
	.next p { margin-block: 0 18px; }

	.qday .mega { font-size: clamp(44px, 5.4vw, 76px); }
	.steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; margin-bottom: 32px !important; }
	.steps li { padding-top: 16px; border-top: 3px solid #12206b; font-size: 18px; }
	.steps b { display: block; margin-bottom: 6px; font-size: 22px; }
	.qday .closer .ghost { background: transparent; }

	@keyframes unlock { to { clip-path: inset(0); } }
	@keyframes grow { from { width: 0; } }
	@media (prefers-reduced-motion: reduce) {
		.open { animation: none !important; clip-path: none; }
		.meter i { animation: none !important; }
	}
	@media (max-width: 900px) {
		.top, .board, .steps { grid-template-columns: minmax(0, 1fr); }
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.panel { padding: 20px; }
		.cipher { padding: 16px; }
		.two { grid-template-columns: minmax(0, 1fr); gap: 0; }
		.qday .pill { text-align: center; }
	}
</style>
