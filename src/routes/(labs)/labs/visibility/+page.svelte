<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { sendLeadEmail } from '$lib/email';
	import { formatMoney } from '$lib/opsDrain';
	import {
		computeLocalVisibility,
		type EngineInput,
		type Currency
	} from '$lib/localVisibility';
	import { USD_NGN } from '$lib/revLeak';
	import { reportFromLocalVisibility, buildShareUrl } from '$lib/shareReport';
	import { scoreLead } from '$lib/leadScore';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	const PRESET: Omit<EngineInput, 'currency'> = {
		businessName: '',
		category: 'restaurant',
		city: 'Lagos',
		haveWebsite: false,
		websiteResponsive: false,
		haveGoogleBusinessProfile: false,
		gbpVerified: false,
		gbpReviews: 0,
		gbpRating: 0,
		runPaidAds: false,
		socialOnly: true,
		avgCustomerValue: 5000
	};

	let currency = $state<Currency>('NGN');
	let businessName = $state('');
	let category = $state(PRESET.category);
	let city = $state(PRESET.city);
	let haveWebsite = $state(PRESET.haveWebsite);
	let websiteResponsive = $state(PRESET.websiteResponsive);
	let haveGoogleBusinessProfile = $state(PRESET.haveGoogleBusinessProfile);
	let gbpVerified = $state(PRESET.gbpVerified);
	let gbpReviews = $state(PRESET.gbpReviews);
	let gbpRating = $state(PRESET.gbpRating);
	let runPaidAds = $state(PRESET.runPaidAds);
	let socialOnly = $state(PRESET.socialOnly);
	let avgCustomerValue = $state(PRESET.avgCustomerValue);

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
		businessName,
		category,
		city,
		haveWebsite,
		websiteResponsive,
		haveGoogleBusinessProfile,
		gbpVerified,
		gbpReviews,
		gbpRating,
		runPaidAds,
		socialOnly,
		avgCustomerValue,
		currency
	});

	const result = $derived(computeLocalVisibility(input));
	const money = (n: number) => formatMoney(n, currency);
	const critical = $derived(result.severity === 'critical' || result.severity === 'high');
	const place = $derived(city === 'other' ? 'your city' : city);
	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(`Hello RyderTech, your visibility audit scored my business ${result.score}/100. I want help getting found on Google.`)}`
	);

	function getReport() {
		const payload = reportFromLocalVisibility(result, currency, businessName);
		goto(buildShareUrl(payload));
	}

	function switchCurrency(next: Currency) {
		if (next === currency) return;
		currency = next;
		if (next === 'USD') {
			avgCustomerValue = 30;
		} else {
			avgCustomerValue = PRESET.avgCustomerValue;
		}
	}

	function validEmail(v: string) {
		return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
	}

	function summaryText() {
		return [
			`Business: ${businessName || '(not named)'} - ${category} in ${city}`,
			`Local visibility score: ${result.score}/100 (${result.findability})`,
			`Est. local searches / month: ${result.estMonthlySearches.toLocaleString()}`,
			`Est. customers lost / month: ${result.estMissed.toLocaleString()}`,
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
			// Always unlock - a delivery failure must never block the prospect.
			unlocked = true;
			try {
				localStorage.setItem('rydertech_visibility_email', email);
				localStorage.setItem('rydertech_lead_captured', '1');
			} catch {}

			// scoreLead's thresholds are in naira.
			const revenueNGN = currency === 'USD' ? result.revenueAtRisk * USD_NGN : result.revenueAtRisk;
			const lead = scoreLead({
				tool: 'visibility',
				impactValue: revenueNGN,
				revenueAtRisk: revenueNGN,
				healthScore: result.score
			});
			const leadScoreVal = lead.points;
			const leadTier = lead.tier;

			// The server saves the lead before emailing it.
			await sendLeadEmail({
				from_name: company || businessName || 'Local Visibility Audit lead',
				from_email: email,
				company: company || businessName,
				budget: money(result.revenueAtRisk),
				timeline: `${result.score}/100 visibility`,
				message: `New Local Visibility Audit result (source: /labs/visibility). Lead score: ${leadScoreVal}/100 (${leadTier}).\n\n${summaryText()}`,
				lead_type: 'lead_magnet_visibility',
				lead_score: leadScoreVal,
				lead_tier: leadTier,
				lead_source: leadSource
			});
		} catch (err) {
			console.warn('Visibility lead email failed:', err);
			error = 'Your details did not reach us. Please message us on WhatsApp instead.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<SEOMeta
	data={{
		title: 'Local Visibility Audit - Is Your Business Findable on Google? | RyderTech',
		description:
			'Score how findable your business is on Google Maps and local search. Free 60-second audit shows the customers and revenue you lose to poor local visibility - no signup required.',
		canonical: 'https://www.rydertech.ng/labs/visibility'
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

<div class="brand seen">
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
				<span class="row"><span style="--d: 0">Can customers in {place}</span></span>
				<span class="row"><span style="--d: 1">actually find you on Google?</span></span>
			</h1>
			<p class="lead">
				~46% of all Google searches have local intent. Most Nigerian businesses are invisible to the
				ones that matter. Answer a few questions about your setup to get a visibility score and an
				estimate of the customers and revenue you are missing.
			</p>
			<p class="how">
				We don't scan Google or your website. The score comes from your answers, and search numbers
				are our fixed assumptions for your category and city.
			</p>
		</div>
	</header>

	<div class="wrap board">
		<form class="panel" aria-labelledby="setup-h" onsubmit={(e) => e.preventDefault()}>
			<div class="head">
				<h2 id="setup-h">Your business</h2>
				<div class="currency" role="group" aria-label="Currency">
					{#each ['NGN', 'USD'] as c (c)}
						<button type="button" aria-pressed={currency === c} onclick={() => switchCurrency(c as Currency)}>{c}</button>
					{/each}
				</div>
			</div>
			<label>Business name <input type="text" autocomplete="organization" bind:value={businessName} placeholder="e.g. Mama Nkechi Kitchen" /></label>
			<div class="pair">
				<label>Category
					<select bind:value={category}>
						<option value="restaurant">Restaurant / food</option>
							<option value="salon_barber">Salon / barber</option>
							<option value="hotel">Hotel / hospitality</option>
							<option value="real_estate">Real estate</option>
							<option value="law_firm">Law firm</option>
							<option value="clinic_hospital">Clinic / hospital</option>
							<option value="retail_shop">Retail shop</option>
							<option value="event_planner">Event planner</option>
							<option value="gym_fitness">Gym / fitness</option>
							<option value="school">School</option>
							<option value="auto_mechanic">Auto mechanic</option>
							<option value="tech_services">Tech services</option>
							<option value="other">Other</option>
					</select>
				</label>
				<label>City
					<select bind:value={city}>
						<option value="Lagos">Lagos</option>
							<option value="Abuja">Abuja</option>
							<option value="Port Harcourt">Port Harcourt</option>
							<option value="Ibadan">Ibadan</option>
							<option value="Kano">Kano</option>
							<option value="other">Other</option>
					</select>
				</label>
			</div>
			<label>Average value of one customer ({currency}) <input type="number" min="0" bind:value={avgCustomerValue} /></label>

			<fieldset>
				<legend>Website</legend>
				<label class="check"><input type="checkbox" bind:checked={haveWebsite} /> We have a website</label>
				<label class="check" class:off={!haveWebsite}><input type="checkbox" bind:checked={websiteResponsive} disabled={!haveWebsite} /> It works well on phones (mobile-ready)</label>
				<label class="check"><input type="checkbox" bind:checked={socialOnly} /> We rely mostly on Instagram / Facebook, no real website</label>
			</fieldset>

			<fieldset>
				<legend>Google Business Profile</legend>
				<p class="muted">This is what puts you on Google Maps and "near me" searches.</p>
				<label class="check"><input type="checkbox" bind:checked={haveGoogleBusinessProfile} /> We have a Google Business Profile</label>
				<label class="check" class:off={!haveGoogleBusinessProfile}><input type="checkbox" bind:checked={gbpVerified} disabled={!haveGoogleBusinessProfile} /> It's verified (we own the listing)</label>
				<div class="pair" class:off={!gbpVerified}>
					<label>Google reviews <input type="number" min="0" bind:value={gbpReviews} disabled={!gbpVerified} /></label>
					<label>Average rating (1-5) <input type="number" min="0" max="5" step="0.1" bind:value={gbpRating} disabled={!gbpVerified} /></label>
				</div>
				<label class="check"><input type="checkbox" bind:checked={runPaidAds} /> We run paid Google / Facebook ads to fill the gap</label>
			</fieldset>
		</form>

		<a class="running" href="#result"><span>Your score</span><b>{result.score}/100</b></a>

		<div class="side">
			<section class="panel result" class:critical id="result" aria-labelledby="result-h">
				<h2 id="result-h">Your local visibility score</h2>

				<!-- The lit circle grows with the score: the rest of town stays in the dark. -->
				<div class="map" aria-hidden="true" style="--reach: {8 + result.score * 0.72}%">
					<div class="streets"></div>
					<div class="streets lit"></div>
					<div class="ring"></div>
					<div class="pin"></div>
					<span>{businessName || 'You'}</span>
				</div>
				<p class="muted note">A picture of your score, not a real map of your area.</p>

				<p class="big" aria-live="polite">{result.score}<small>/100</small></p>
				<p>Findability: <b>{result.findability}</b></p>
				<p class="verdict">{result.verdict}</p>
				<dl>
					<div><dt>Est. local searches per month</dt><dd>{result.estMonthlySearches.toLocaleString()}</dd></div>
					<div><dt>Est. customers lost per month</dt><dd>{result.estMissed.toLocaleString()}</dd></div>
					<div><dt>Est. revenue left on the table per year</dt><dd>{money(result.revenueAtRisk)}</dd></div>
				</dl>
				<div class="ctas">
					<a class="pill solid" href="#plan">{unlocked ? 'See your fix plan' : 'Get the fix plan'}</a>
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
				<h2>Get your fix plan</h2>
				<p class="muted">Send us your details to see the recommended upgrades here. We'll follow up about your result.</p>
				<form onsubmit={handleSubmit}>
					<label>Company or business name <input type="text" autocomplete="organization" bind:value={company} /></label>
					<label>Email <input type="email" autocomplete="email" bind:value={email} placeholder="you@business.com" required /></label>
					{#if error}
						<p class="error" role="alert">{error}</p>
					{/if}
					<button type="submit" class="pill fill" disabled={isSubmitting}>
						{isSubmitting ? 'Sending…' : 'Show me the plan'}
					</button>
				</form>
			{:else}
				<h2>Your visibility upgrades</h2>
				{#if error}
					<p class="error" role="alert">{error} <a href={whatsapp} target="_blank" rel="noopener noreferrer">Open WhatsApp</a></p>
				{/if}
				<ul class="fixes">
					{#each result.enhancements as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
				<div class="ctas">
					<a class="pill fill" href="/contact?tool=visibility">Book a scoping call</a>
					<button type="button" class="pill outline" onclick={getReport}>Get shareable audit report</button>
				</div>
				<a class="text" href="/services/web-design-in-nigeria">Or see our local SEO work →</a>
			{/if}
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Be the one they find.</h2>
			<p>Tell us about your business and we will talk through your website and Google listing.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=visibility">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.seen .hero { padding-block: 28px 140px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }
	.seen h1 { font-size: clamp(min(44px, 11vw), 6.4vw, 92px); }
	.seen .hero .lead { margin-top: 20px; }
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
	input:not([type='checkbox']), select {
		display: block; box-sizing: border-box; width: 100%; margin-top: 6px; padding: 12px 14px;
		border: 2px solid #c3caf0; border-radius: 12px; background: #fff; color: #0e1533; font: inherit; font-size: 18px;
	}
	.pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; align-items: end; }
	fieldset { min-width: 0; margin: 28px 0 0; padding: 20px 0 0; border: 0; border-top: 2px solid #12206b; }
	legend { float: left; width: 100%; font-size: 20px; font-weight: 700; }
	legend + * { clear: both; }
	.check { display: flex; gap: 12px; align-items: flex-start; margin-top: 14px; font-weight: 500; }
	.check input { flex: none; width: 20px; height: 20px; margin-top: 2px; accent-color: #12206b; }
	.off { opacity: 0.45; }
	.muted { color: #4a5275; }

	.result { background: #0e1533; color: #fff; }
	.result .muted, dt { color: #d9def7; }
	.map { position: relative; height: 200px; margin-top: 18px; border-radius: 18px; overflow: hidden; background: #070b1f; }
	.streets {
		position: absolute; inset: -60px; transform: rotate(-14deg);
		background:
			repeating-linear-gradient(0deg, transparent 0 34px, rgb(140 155 224 / 0.22) 34px 40px),
			repeating-linear-gradient(90deg, transparent 0 52px, rgb(140 155 224 / 0.22) 52px 58px);
	}
	.streets.lit {
		inset: 0; transform: none;
		background:
			repeating-linear-gradient(-14deg, transparent 0 34px, #35c6e8 34px 40px),
			repeating-linear-gradient(76deg, transparent 0 52px, #35c6e8 52px 58px),
			#173a73;
		clip-path: circle(var(--reach) at 50% 50%);
		transition: clip-path 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.ring {
		position: absolute; left: 50%; top: 50%; width: 60px; height: 60px; margin: -30px;
		border: 2px solid #fff; border-radius: 50%; animation: ping 2.2s ease-out infinite;
	}
	.pin {
		position: absolute; left: 50%; top: 50%; width: 30px; height: 30px; margin: -36px 0 0 -15px;
		border: 3px solid #fff; border-radius: 50% 50% 50% 0; background: #d4af37; transform: rotate(-45deg);
	}
	.map span {
		position: absolute; left: 50%; top: calc(50% + 12px); transform: translateX(-50%); max-width: 80%;
		overflow: hidden; white-space: nowrap; text-overflow: ellipsis; padding: 2px 12px; border-radius: 999px;
		background: #fff; color: #0e1533; font-weight: 700; font-size: 14px;
	}
	.critical .lit { filter: hue-rotate(160deg) saturate(1.3); }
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
	.seen .ghost { background: transparent; }
	.running { display: none; }

	.split { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 48px; align-items: start; }
	.seen .mega { font-size: clamp(44px, 5.4vw, 76px); }
	.seen .gaps { margin-top: 32px; }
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

	@keyframes ping {
		from { transform: scale(0.4); opacity: 1; }
		to { transform: scale(2.6); opacity: 0; }
	}
	@media (prefers-reduced-motion: reduce) {
		.ring { animation: none; }
		.streets.lit { transition: none; }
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
