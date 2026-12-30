<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { sendLeadEmail } from '$lib/email';
	import { formatMoney } from '$lib/opsDrain';
	import {
		computeAeoReadiness,
		type EngineInput,
		type Currency
	} from '$lib/aeoReadiness';
	import { reportFromAeo, buildShareUrl } from '$lib/shareReport';
	import { scoreLead } from '$lib/leadScore';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { USD_NGN } from '$lib/revLeak';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	const PRESET: Omit<EngineInput, 'currency'> = {
		haveWebsite: false,
		hasStructuredData: false,
		hasFAQContent: false,
		entityClear: false,
		citedByAuthorities: false,
		hasKnowledgePresence: false,
		contentFresh: false,
		hasLocalSignal: false,
		monthlyVisitors: 0,
		avgCustomerValue: 5000
	};

	let currency = $state<Currency>('NGN');
	let businessName = $state('');
	let haveWebsite = $state(PRESET.haveWebsite);
	let hasStructuredData = $state(PRESET.hasStructuredData);
	let hasFAQContent = $state(PRESET.hasFAQContent);
	let entityClear = $state(PRESET.entityClear);
	let citedByAuthorities = $state(PRESET.citedByAuthorities);
	let hasKnowledgePresence = $state(PRESET.hasKnowledgePresence);
	let contentFresh = $state(PRESET.contentFresh);
	let hasLocalSignal = $state(PRESET.hasLocalSignal);
	let monthlyVisitors = $state(PRESET.monthlyVisitors);
	let avgCustomerValue = $state(PRESET.avgCustomerValue);

	let email = $state('');
	let company = $state('');
	let isSubmitting = $state(false);
	let unlocked = $state(false);
	let error = $state<string | null>(null);

	// Capture lead source from URL params (utm_source, tool)
	const _utmSource = $page.url.searchParams.get("utm_source");
	const _toolParam = $page.url.searchParams.get("tool");
	const leadSource = $derived([
		_utmSource ? `utm:${_utmSource}` : "",
		_toolParam ? `tool:${_toolParam}` : ""
	].filter(Boolean).join("|") || "direct");

	const input = $derived<EngineInput>({
		haveWebsite,
		hasStructuredData,
		hasFAQContent,
		entityClear,
		citedByAuthorities,
		hasKnowledgePresence,
		contentFresh,
		hasLocalSignal,
		monthlyVisitors,
		avgCustomerValue,
		currency
	});

	const result = $derived(computeAeoReadiness(input));
	const money = (n: number) => formatMoney(n, currency);
	const critical = $derived(result.severity === 'critical' || result.severity === 'high');

	const named = $derived(businessName.trim() || 'Your business');
	// The answer box can only say what the visitor has ticked.
	const facts = $derived([
		{ on: haveWebsite, say: 'has a website that can be read', miss: 'website' },
		{ on: hasStructuredData, say: 'labels its details with structured data', miss: 'structured data' },
		{ on: hasFAQContent, say: 'answers common questions directly', miss: 'FAQ content' },
		{ on: entityClear, say: 'says clearly who it is', miss: 'clear identity' },
		{ on: citedByAuthorities, say: 'is mentioned by trusted sites', miss: 'trusted mentions' },
		{ on: hasKnowledgePresence, say: 'appears on Google Maps or the knowledge graph', miss: 'Maps or knowledge graph' },
		{ on: contentFresh, say: 'keeps its pages up to date', miss: 'recent updates' },
		{ on: hasLocalSignal, say: 'is clearly tied to its local area', miss: 'local signals' }
	]);
	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(`Hello RyderTech, my AI search readiness check scored ${result.score}/100. I want help getting my business quoted by AI answers.`)}`
	);

	function getReport() {
		const payload = reportFromAeo(result, currency, businessName);
		goto(buildShareUrl(payload));
	}

	function switchCurrency(next: Currency) {
		if (next === currency) return;
		currency = next;
		avgCustomerValue = next === 'USD' ? 30 : PRESET.avgCustomerValue;
	}

	function validEmail(v: string) {
		return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
	}

	function summaryText() {
		return [
			`Business: ${businessName || '(not named)'}`,
			`AI-search readiness score: ${result.score}/100 (${result.readiness})`,
			`Est. answer surfaces / month: ${result.estMonthlyAnswers.toLocaleString()}`,
			`Citations missed / month: ${result.estMissed.toLocaleString()}`,
			`Revenue left on table / year: ${money(result.revenueAtRisk)}`,
			'',
			'Gaps found:',
			...result.gaps.map((g) => `- ${g.factor} (${g.severity}): ${g.impact}`),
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
			unlocked = true; // never block the prospect on a delivery failure
			try {
				localStorage.setItem('rydertech_aeo_email', email);
				localStorage.setItem('rydertech_lead_captured', '1');
			} catch {}

			// scoreLead's thresholds are in naira.
			const revenueNGN = currency === 'USD' ? result.revenueAtRisk * USD_NGN : result.revenueAtRisk;
			const lead = scoreLead({
				tool: 'aeo',
				impactValue: revenueNGN,
				revenueAtRisk: revenueNGN,
				healthScore: result.score
			});
			const leadScoreVal = lead.points;
			const leadTier = lead.tier;

			// The server saves the lead before emailing it.
			await sendLeadEmail({
				from_name: company || businessName || 'AI Search Readiness lead',
				from_email: email,
				company: company || businessName,
				budget: money(result.revenueAtRisk),
				timeline: `${result.score}/100 readiness`,
				message: `New AI Search Readiness Audit result (source: /labs/aeo-readiness). Lead score: ${leadScoreVal}/100 (${leadTier}).\n\n${summaryText()}`,
				lead_type: 'lead_magnet_aeo',
				lead_score: leadScoreVal,
				lead_tier: leadTier,
				lead_source: leadSource
			});
		} catch (err) {
			console.warn('AEO lead email failed:', err);
			error = 'Your details did not reach us. Please message us on WhatsApp instead.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<SEOMeta
	data={{
		title: 'AI Search Readiness Audit - Are You Cited by ChatGPT & Google AI? | RyderTech',
		description:
			'Score how ready your business is to be quoted by AI answer engines (Google AI Overviews, ChatGPT, Gemini). Free 60-second AEO audit shows the customers you miss when AI names a competitor instead.',
		canonical: 'https://www.rydertech.ng/labs/aeo-readiness'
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

<div class="brand aeo">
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
				<span class="row"><span style="--d: 0">When customers ask AI,</span></span>
				<span class="row"><span style="--d: 1">does it name you?</span></span>
			</h1>
			<p class="lead">
				Tools such as ChatGPT, Gemini and Google AI Overviews build answers from what they can find.
				Tick what is true about your business to get a readiness score and the gaps to close.
			</p>
			<p class="how">
				We don't scan your website or ask any AI about you. The score comes only from your answers,
				and the money figures are rough estimates from fixed assumptions.
			</p>
		</div>
	</header>

	<div class="wrap board">
		<form class="panel" aria-labelledby="setup-h" onsubmit={(e) => e.preventDefault()}>
			<h2 id="setup-h">What is true today?</h2>
			<fieldset>
				<legend class="sr">Your AI search signals</legend>
				<label class="check"><input type="checkbox" bind:checked={haveWebsite} /> <span><sup>1</sup> We have a crawlable website</span></label>
				<label class="check"><input type="checkbox" bind:checked={hasStructuredData} /> <span><sup>2</sup> We use structured data (schema.org / JSON-LD)</span></label>
				<label class="check"><input type="checkbox" bind:checked={hasFAQContent} /> <span><sup>3</sup> We publish direct-answer (FAQ) content</span></label>
				<label class="check"><input type="checkbox" bind:checked={entityClear} /> <span><sup>4</sup> Our business is clearly defined (about page, author, name, address, phone)</span></label>
				<label class="check"><input type="checkbox" bind:checked={citedByAuthorities} /> <span><sup>5</sup> Trusted sites (press, high authority) cite or link to us</span></label>
				<label class="check"><input type="checkbox" bind:checked={hasKnowledgePresence} /> <span><sup>6</sup> We appear in Google's knowledge graph or Maps</span></label>
				<label class="check"><input type="checkbox" bind:checked={contentFresh} /> <span><sup>7</sup> Our core content was updated in the last 6 months</span></label>
				<label class="check"><input type="checkbox" bind:checked={hasLocalSignal} /> <span><sup>8</sup> We have local signals (LocalBusiness schema or citations)</span></label>
			</fieldset>

			<div class="head">
				<h3>Traffic and value</h3>
				<div class="currency" role="group" aria-label="Currency">
					{#each ['NGN', 'USD'] as c (c)}
						<button type="button" aria-pressed={currency === c} onclick={() => switchCurrency(c as Currency)}>{c}</button>
					{/each}
				</div>
			</div>
			<div class="pair">
				<label>Monthly organic visitors <input type="number" min="0" bind:value={monthlyVisitors} /></label>
				<label>Value of one referred customer ({currency}) <input type="number" min="0" bind:value={avgCustomerValue} /></label>
			</div>
			<label>Business name (optional) <input type="text" autocomplete="organization" bind:value={businessName} placeholder="e.g. RyderTech" /></label>
		</form>

		<a class="running" href="#result"><span>Your score</span><b>{result.score}/100</b></a>

		<div class="side">
			<section class="panel result" class:critical id="result" aria-labelledby="result-h">
				<h2 id="result-h">Your AI search readiness</h2>

				<!-- Each tick writes one more line of the answer; each gap stays blank. -->
				<div class="chat">
					<p class="ask">Tell me about {named}.</p>
					<p class="answer">
						<b>{named}</b>
						{#each facts as f, i (f.miss)}
							{#if f.on}
								<mark>{f.say}<sup>{i + 1}</sup></mark>{' '}
							{:else}
								<span class="blank" style="--w: {f.miss.length}ch" aria-hidden="true">{i + 1}</span><span class="sr">Missing: {f.miss}.</span>{' '}
							{/if}
						{/each}
					</p>
				</div>
				<p class="muted note">An illustration made from your ticks, not a real AI reply.</p>

				<p class="big" aria-live="polite">{result.score}<small>/100</small></p>
				<p>Readiness: <b>{result.readiness}</b></p>
				<p class="verdict">{result.verdict}</p>
				<dl>
					<div><dt>Est. answer surfaces per month</dt><dd>{result.estMonthlyAnswers.toLocaleString()}</dd></div>
					<div><dt>Est. citations missed per month</dt><dd>{result.estMissed.toLocaleString()}</dd></div>
					<div><dt>Est. revenue left on the table per year</dt><dd>{money(result.revenueAtRisk)}</dd></div>
				</dl>
				<p class="muted note">
					{#if !monthlyVisitors}Add your monthly visitors to fill in these estimates. {/if}We assume 4% of
					visitors come through AI answers, you miss a share that shrinks as your score rises, and 10% of
					those would have bought.
				</p>
				<div class="ctas">
					<a class="pill solid" href="#plan">{unlocked ? 'See the fixes' : 'Get the fixes'}</a>
					<a class="pill ghost" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				</div>
			</section>
		</div>
	</div>

	<section class="wrap pad split">
		<div>
			<h2 class="mega" use:reveal>What's holding you back</h2>
			{#if result.gaps.length}
				<ul class="gaps">
					{#each result.gaps as gap (gap.factor)}
						<li class={gap.severity}>
							<b>{gap.factor}</b>
							<small>{gap.severity} priority</small>
							<p>{gap.impact}</p>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="sub">No gaps flagged from your answers.</p>
			{/if}
		</div>

		<div class="panel plan" id="plan">
			{#if !unlocked}
				<h2>Get the AEO fixes</h2>
				<p class="muted">Send us your details to see five recommended upgrades here. We'll follow up about your result.</p>
				<form onsubmit={handleSubmit}>
					<label>Company or business name <input type="text" autocomplete="organization" bind:value={company} /></label>
					<label>Email <input type="email" autocomplete="email" bind:value={email} placeholder="you@business.com" required /></label>
					{#if error}
						<p class="error" role="alert">{error}</p>
					{/if}
					<button type="submit" class="pill fill" disabled={isSubmitting}>
						{isSubmitting ? 'Sending…' : 'Show me the fixes'}
					</button>
				</form>
			{:else}
				<h2>Your AEO upgrades</h2>
				{#if error}
					<p class="error" role="alert">{error} <a href={whatsapp} target="_blank" rel="noopener noreferrer">Open WhatsApp</a></p>
				{/if}
				<ul class="fixes">
					{#each result.enhancements as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
				<div class="ctas">
					<a class="pill fill" href="/contact?tool=aeo-readiness">Book a scoping call</a>
					<button type="button" class="pill outline" onclick={getReport}>Get shareable audit report</button>
				</div>
				<a class="text" href="/services/ai">Or see our AI and automation work →</a>
			{/if}
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Be worth quoting.</h2>
			<p>Tell us about your business and we will talk through what your website says about it.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=aeo-readiness">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.aeo .hero { padding-block: 28px 140px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }
	.aeo h1 { font-size: clamp(min(44px, 11vw), 6.4vw, 92px); }
	.aeo .hero .lead { margin-top: 20px; }
	.how { max-width: 62ch; margin-top: 14px; padding-left: 14px; border-left: 4px solid #35c6e8; }

	.board { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; margin-top: -88px; }
	.panel { padding: 32px; border-radius: 24px; background: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.16); }
	.board > form { align-self: start; }
	@media (min-width: 901px) and (min-height: 880px) {
		.side > section { position: sticky; top: 16px; }
	}
	.panel h2 { margin: 0; font-size: 28px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }
	.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
	.currency { display: flex; gap: 4px; padding: 4px; border-radius: 999px; background: #f4f5fa; }
	.currency button { padding: 6px 16px; border: 0; border-radius: 999px; background: transparent; font: inherit; font-weight: 700; cursor: pointer; }
	.currency button[aria-pressed='true'] { background: #12206b; color: #fff; }
	label { display: block; margin-top: 18px; font-weight: 600; }
	input:not([type='checkbox']) {
		display: block; box-sizing: border-box; width: 100%; margin-top: 6px; padding: 12px 14px;
		border: 2px solid #c3caf0; border-radius: 12px; background: #fff; color: #0e1533; font: inherit; font-size: 18px;
	}
	.pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; align-items: end; }
	fieldset { min-width: 0; margin: 28px 0 0; padding: 20px 0 0; border: 0; border-top: 2px solid #12206b; }
	legend { float: left; width: 100%; font-size: 20px; font-weight: 700; }
	legend + * { clear: both; }
	.check { display: flex; gap: 12px; align-items: flex-start; margin-top: 14px; font-weight: 500; }
	.check input { flex: none; width: 20px; height: 20px; margin-top: 2px; accent-color: #12206b; }
	.muted { color: #4a5275; }

	.result { background: #0e1533; color: #fff; }
	.result .muted, dt { color: #d9def7; }
	.chat { margin-top: 18px; padding: 16px; border-radius: 18px; background: #070b1f; overflow-wrap: anywhere; }
	.ask { width: fit-content; max-width: 90%; margin: 0 0 14px auto; padding: 8px 14px; border-radius: 16px 16px 4px 16px; background: #12206b; }
	.answer { margin: 0; font-size: 18px; line-height: 2; }
	mark { padding: 2px 4px; border-radius: 6px; background: #35c6e8; color: #0e1533; box-decoration-break: clone; animation: write 0.5s ease-out; }
	sup { margin-left: 2px; font-size: 11px; font-weight: 700; }
	.blank {
		display: inline-block; width: var(--w); max-width: 100%; height: 1.3em; vertical-align: middle; border-radius: 6px;
		border: 2px dashed #8c9be0; color: #d9def7; font-size: 11px; line-height: 1.2em; text-align: center;
	}
	.critical .blank { border-color: #ff8a7a; }
	.note { margin: 8px 0 0; font-size: 14px; }
	.big {
		margin: 12px 0 0; font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: clamp(72px, 9vw, 120px); font-weight: 800; font-stretch: 80%; line-height: 1; font-variant-numeric: tabular-nums;
	}
	.big small { font-size: 28px; color: #d9def7; }
	.critical .big { color: #ff8a7a; }
	.verdict { margin-top: 12px; font-size: 18px; color: #d9def7; overflow-wrap: anywhere; }
	dl { margin: 20px 0; }
	dl div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; padding-block: 10px; border-top: 1px solid rgb(255 255 255 / 0.18); }
	dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
	.aeo .ghost { background: transparent; }
	.running { display: none; }

	.split { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 48px; align-items: start; }
	.aeo .mega { font-size: clamp(44px, 5.4vw, 76px); }
	.aeo .gaps { margin-top: 32px; }
	.gaps li { margin-bottom: 12px; padding: 18px 20px; border-radius: 18px; background: #fff; }
	.gaps li.critical { background: #ffe4df; color: #7a1608; }
	.gaps li.high { border: 2px solid #a3200d; }
	.gaps b { display: block; font-size: 20px; }
	.gaps small { font-weight: 700; }
	.gaps p { margin: 6px 0 0; }
	.plan { scroll-margin-top: 24px; }
	.plan > p { margin-top: 10px; }
	.fixes { margin-block: 16px 24px !important; }
	.fixes li { padding-block: 12px; border-top: 1px solid #e3e6f3; }
	.plan button.pill { margin-top: 20px; font: inherit; font-weight: 700; cursor: pointer; }
	.plan .ctas button.pill { margin-top: 0; }
	.plan button:disabled { opacity: 0.6; cursor: wait; }
	.plan .outline { border-color: #12206b; background: #fff; color: #12206b; }
	.text { display: inline-block; margin-top: 16px; text-decoration: underline; text-underline-offset: 4px; }
	.error { margin-top: 14px; color: #a3200d; font-weight: 600; }

	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
	.panel h3 { margin: 0; font-size: 20px; }
	form .head { margin-top: 28px; padding-top: 20px; border-top: 2px solid #12206b; }
	#setup-h + fieldset { margin-top: 4px; padding-top: 0; border: 0; }
	.check sup { color: #4a5275; }

	@keyframes write {
		from { opacity: 0; }
	}
	@media (prefers-reduced-motion: reduce) {
		mark { animation: none; }
	}
	@media (max-width: 900px) {
		.split { grid-template-columns: minmax(0, 1fr); }
		.board { display: flex; flex-direction: column; }
		/* Keeps the score in view while the questions are being answered. */
		.running {
			display: flex; position: sticky; bottom: 12px; z-index: 5; justify-content: space-between; align-items: center;
			margin-top: -8px; padding: 12px 20px; border: 2px solid #35c6e8; border-radius: 999px; background: #12206b; color: #fff; font-weight: 700;
		}
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.panel { padding: 22px; }
		.pair { grid-template-columns: minmax(0, 1fr); }
	}
</style>
