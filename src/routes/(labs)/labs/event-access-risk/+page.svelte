<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';
	import { supabase } from '$lib/supabaseClient';
	import { sendLeadEmail } from '$lib/email';
	import { generateInviteQR } from '$lib/qrGenerator';
	import { formatMoney } from '$lib/opsDrain';
	import {
		computeEventRisk,
		type EngineInput,
		type CheckInMethod
	} from '$lib/eventAccessRisk';
	import { reportFromEventRisk, buildShareUrl } from '$lib/shareReport';
	import { scoreLead } from '$lib/leadScore';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	const PRESET: Omit<EngineInput, 'currency'> = {
		guestCount: 500,
		gateCount: 3,
		peakArrivalMinutes: 60,
		eventDurationHours: 6,
		method: 'manual',
		accessListUsed: false,
		onsitePrinting: true,
		staffWage: 3000,
		avgTicketValue: 15000
	};

	let currency = $state<'NGN' | 'USD'>('NGN');
	let guestCount = $state(PRESET.guestCount);
	let gateCount = $state(PRESET.gateCount);
	let peakArrivalMinutes = $state(PRESET.peakArrivalMinutes);
	let eventDurationHours = $state(PRESET.eventDurationHours);
	let method = $state<CheckInMethod>(PRESET.method);
	let accessListUsed = $state(PRESET.accessListUsed);
	let onsitePrinting = $state(PRESET.onsitePrinting);
	let staffWage = $state(PRESET.staffWage);
	let avgTicketValue = $state(PRESET.avgTicketValue);

	let email = $state('');
	let company = $state('');
	let isSubmitting = $state(false);
	let unlocked = $state(false);
	let sent = $state(false);
	let leadError = $state(false);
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

	// Live QR demo state
	let qrDataUrl = $state('');
	let qrGenerating = $state(false);
	let qrError = $state(false);

	const input = $derived<EngineInput>({
		guestCount,
		gateCount,
		peakArrivalMinutes,
		eventDurationHours,
		method,
		accessListUsed,
		onsitePrinting,
		staffWage,
		avgTicketValue,
		currency
	});

	// The library's list carries an unsupported percentage; drop it before it is shown, sent or shared.
	const result = $derived.by(() => {
		const r = computeEventRisk(input);
		return {
			...r,
			enhancements: r.enhancements.map((e) => e.replace(', cutting gate friction by up to 40%', ''))
		};
	});
	const money = (n: number) => formatMoney(n, currency);
	const critical = $derived(result.severity === 'critical' || result.severity === 'high');

	// Queue lanes are drawn to the same scale: the slower of the two fills the lane.
	const PEOPLE = 24;
	const inQueue = (min: number) =>
		result.gateTimeMin > 0 ? Math.max(1, Math.round((PEOPLE * min) / result.gateTimeMin)) : 0;

	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(
			`Hello RyderTech, the Event Access Risk Scanner estimates ${result.gateTimeMin} minutes to clear ${guestCount} guests at my event. I want to talk about the gate.`
		)}`
	);

	function getReport() {
		const payload = reportFromEventRisk(result, currency);
		goto(buildShareUrl(payload));
	}

	function switchCurrency(next: 'NGN' | 'USD') {
		if (next === currency) return;
		currency = next;
		if (next === 'USD') {
			staffWage = 20;
			avgTicketValue = 120;
		} else {
			staffWage = PRESET.staffWage;
			avgTicketValue = PRESET.avgTicketValue;
		}
	}

	function validEmail(v: string) {
		return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
	}

	function summaryText() {
		return [
			`Guests: ${guestCount} across ${gateCount} gate(s)`,
			`Current method: ${method}`,
			`Gate clear time: ${result.gateTimeMin} min (QR: ${result.gateTimeMinQr} min, saves ${result.gateTimeSavedMin} min)`,
			`Gatecrash exposure: ${result.gatecrashPct}% → ${result.exposedGuests} guests`,
			`Revenue at risk: ${money(result.revenueAtRisk)}`,
			`Staffing cost (current): ${money(result.staffCostCurrent)}`,
			`Staffing cost (QR): ${money(result.staffCostQr)}`,
			`Staffing saving: ${money(result.staffingDelta)}`,
			`Severity: ${result.severity}`,
			'',
			'Recommended Veripasshub upgrades:',
			...result.enhancements.map((e) => `- ${e}`)
		].join('\n');
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		error = null;
		leadError = false;
		if (!validEmail(email)) {
			error = 'Please enter a valid email address.';
			return;
		}
		isSubmitting = true;
		try {
			// Always unlock - a delivery failure must never block the prospect.
			unlocked = true;

			const lead = scoreLead({
						tool: 'event_risk',
						impactValue: result.revenueAtRisk,
						revenueAtRisk: result.revenueAtRisk,
						healthScore: result.severity === 'critical' ? 0 : result.severity === 'high' ? 25 : result.severity === 'moderate' ? 60 : 90
					});
					const leadScoreVal = lead.points;
					const leadTier = lead.tier;

					// Send the lead via unified helper (Resend primary, EmailJS fallback).
					await sendLeadEmail({
						from_name: company || 'Event Access Risk Scanner lead',
						from_email: email,
						company,
						budget: money(result.staffingDelta),
						timeline: `${result.gateTimeSavedMin} min faster gate`,
						message: `New Event Access Risk Scanner result (source: /labs/event-access-risk). Lead score: ${leadScoreVal}/100 (${leadTier}).\n\n${summaryText()}`,
						lead_type: 'lead_magnet_event_risk',
						lead_score: leadScoreVal,
						lead_tier: leadTier,
						lead_source: leadSource
					});
					sent = true;
					try {
						localStorage.setItem('rydertech_event_risk_email', email);
						localStorage.setItem('rydertech_lead_captured', '1');
					} catch {}

					try {
							const { error: dbError } = await supabase
								.from('newsletter_subscriptions')
								.insert([
									{ email, source: 'lead_magnet_event_risk', subscribed_at: new Date().toISOString(), lead_score: leadScoreVal, lead_tier: leadTier, lead_source: leadSource }
								]);
						if (dbError) { console.error('Lead NOT persisted:', dbError.code, dbError.message, { email }); }
						} catch {
							console.info('Event risk lead backup skipped (DB unavailable):', email);
						}
		} catch (err) {
			console.warn('Event risk lead email failed:', err);
			leadError = true;
		} finally {
			isSubmitting = false;
		}
	}

	async function generateDemoQR() {
		qrGenerating = true;
		qrError = false;
		const payload = JSON.stringify({
			event: 'Veripasshub Live Demo',
			guest: 'Prospect',
			tier: 'VIP',
			iat: Date.now(),
			nonce: crypto.randomUUID()
		});
		qrDataUrl = await generateInviteQR(payload);
		qrError = !qrDataUrl;
		qrGenerating = false;
	}
</script>

<SEOMeta
	data={{
		title: 'Event Access Risk Scanner - Gate Bottleneck & Gatecrash Exposure | RyderTech',
		description:
			'Estimate how long your event gate will back up, how many guests could get in unpaid, and what that costs. Free diagnostic, no signup to scan.',
		canonical: 'https://www.rydertech.ng/labs/event-access-risk'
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
				<span class="row"><span style="--d: 0">Doors are open.</span></span>
				<span class="row"><span style="--d: 1">How long is the queue?</span></span>
			</h1>
			<p class="lead">
				Put in your guest count and gates. The scanner estimates how long it takes to get everyone
				in, how many could walk in unpaid, and what that is worth.
			</p>
			<div class="entrance" aria-hidden="true">
				<div class="crowd">
					{#each { length: 14 } as _, i (i)}<i style="--i: {i}"></i>{/each}
				</div>
				<div class="turnstile"><span>ENTRY</span><b></b></div>
			</div>
		</div>
	</header>

	<div class="wrap board">
		<div class="inputs">
			<section class="panel" aria-labelledby="event-h">
				<div class="head">
					<h2 id="event-h">Your event</h2>
					<div class="seg" role="group" aria-label="Currency">
						{#each ['NGN', 'USD'] as const as c (c)}
							<button type="button" aria-pressed={currency === c} onclick={() => switchCurrency(c)}>{c}</button>
						{/each}
					</div>
				</div>
				<div class="fields">
					<label>Expected guests <input type="number" inputmode="numeric" min="0" bind:value={guestCount} /></label>
					<label>Entry gates <input type="number" inputmode="numeric" min="1" bind:value={gateCount} /></label>
					<label>Peak arrival window (minutes) <input type="number" inputmode="numeric" min="1" bind:value={peakArrivalMinutes} /></label>
					<label>Event length (hours) <input type="number" inputmode="decimal" min="0.5" step="0.5" bind:value={eventDurationHours} /></label>
					<label>Gate staff wage per hour ({currency}) <input type="number" inputmode="numeric" min="0" bind:value={staffWage} /></label>
					<label>Ticket or guest value ({currency}) <input type="number" inputmode="numeric" min="0" bind:value={avgTicketValue} /></label>
				</div>

				<fieldset>
					<legend>How you check people in today</legend>
					<div class="methods">
						{#each [['manual', 'Manual list'], ['spreadsheet', 'Spreadsheet'], ['qr', 'QR scan']] as const as [value, label] (value)}
							<label><input type="radio" name="method" {value} bind:group={method} /> {label}</label>
						{/each}
					</div>
				</fieldset>
				<label class="tick"><input type="checkbox" bind:checked={accessListUsed} /> We cross-check a pre-event access list at the gate</label>
				<label class="tick"><input type="checkbox" bind:checked={onsitePrinting} /> Guests get printed lists or paper invites that can be shared</label>
			</section>

			<section class="panel demo" aria-labelledby="qr-h">
				<div class="qr">
					{#if qrDataUrl}
						<img src={qrDataUrl} alt="Sample invite QR code" width="144" height="144" />
					{:else}
						<span>Your sample appears here</span>
					{/if}
				</div>
				<div>
					<h2 id="qr-h">An invite as a QR code</h2>
					<p class="muted">
						Make a sample and point your phone camera at it. It holds readable demo text. It is not
						signed, not a real ticket, and nothing checks it.
					</p>
					<button type="button" class="pill outline" onclick={generateDemoQR} disabled={qrGenerating}>
						{qrGenerating ? 'Making it…' : 'Make a sample QR'}
					</button>
					{#if qrError}<p class="error" role="alert">The QR code could not be made. Try again.</p>{/if}
				</div>
			</section>
		</div>

		<div class="side">
			<section class="ticket" aria-labelledby="result-h">
				<div class="stub">
					<h2 id="result-h">Time to get everyone in</h2>
					<p class="big" class:bad={critical} aria-live="polite">{result.gateTimeMin.toLocaleString()}<small> min</small></p>
					<p class="stamp {result.severity}">{result.severity} risk</p>
					<p class="verdict">{result.verdict}</p>

					<div class="lanes">
						{#each [{ name: 'Today', min: result.gateTimeMin }, { name: 'With QR', min: result.gateTimeMinQr }] as lane (lane.name)}
							<div class="lane">
								<span><b>{lane.name}</b> {lane.min.toLocaleString()} min</span>
								<div aria-hidden="true">
									{#each { length: PEOPLE } as _, i (i)}<i class:on={i < inQueue(lane.min)}></i>{/each}
								</div>
							</div>
						{/each}
					</div>
					<p class="muted note">
						{method === 'qr'
							? 'You already scan QR codes, so the model shows no queue time to save.'
							: `The model puts QR scanning ${result.gateTimeSavedMin.toLocaleString()} minutes faster.`}
					</p>
				</div>
				<dl>
					<div><dt>Gatecrash exposure</dt><dd>{result.gatecrashPct}%</dd></div>
					<div><dt>Guests who could get in unpaid</dt><dd>{result.exposedGuests.toLocaleString()}</dd></div>
					<div><dt>Revenue at risk</dt><dd class="red">{money(result.revenueAtRisk)}</dd></div>
					<div><dt>Gate staff cost today</dt><dd>{money(result.staffCostCurrent)}</dd></div>
					<div><dt>Gate staff cost with QR</dt><dd>{money(result.staffCostQr)}</dd></div>
					<div><dt>Staff cost difference</dt><dd>{money(result.staffingDelta)}</dd></div>
				</dl>
				<p class="muted note">Estimates from fixed assumptions, listed below. Not a measurement of your venue.</p>
			</section>

			<section class="panel" aria-labelledby="plan-h">
				<h2 id="plan-h">{unlocked ? 'What would tighten your gate' : 'See the upgrade list'}</h2>
				{#if unlocked}
					<ul class="plan">
						{#each result.enhancements as item (item)}<li>{item}</li>{/each}
					</ul>
				{/if}
				{#if sent}
					<p class="ok" role="status">RyderTech has your details and this result.</p>
				{:else}
					<form novalidate onsubmit={handleSubmit}>
						<label>Company or event name (optional) <input type="text" bind:value={company} autocomplete="organization" /></label>
						<label>Email <input type="email" bind:value={email} placeholder="you@company.com" autocomplete="email" aria-invalid={!!error} /></label>
						<p class="muted note">
							This shows the list here, sends RyderTech your email and result, and adds you to our
							email list. It does not email you a plan or a quote.
						</p>
						{#if error}<p class="error" role="alert">{error}</p>{/if}
						{#if leadError}
							<p class="error" role="alert">
								Your details did not reach us. Try again or
								<a href={whatsapp} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.
							</p>
						{/if}
						<button type="submit" class="pill fill go" disabled={isSubmitting}>
							{isSubmitting ? 'Sending…' : 'Show the list'}
						</button>
					</form>
				{/if}
				{#if unlocked}
					<div class="ctas after">
						<a class="pill fill" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
						<a class="pill outline" href="/contact?tool=event-access-risk">Send an enquiry</a>
					</div>
					<button type="button" class="pill outline go" onclick={getReport}>Get shareable audit report</button>
					<a class="text" href="/services/ai">Or see our custom-portal work →</a>
				{/if}
			</section>
		</div>
	</div>

	<section class="wrap pad">
		<h2 class="mega" use:reveal>What the estimate assumes</h2>
		<p class="sub">These are fixed working assumptions in the scanner, not survey data. Time a few check-ins at your own door and compare.</p>
		<ul class="checks">
			<li><b>Time per guest</b> Manual list 2.5 minutes, spreadsheet 1.2, QR scan 0.5. Queue time is all guests shared evenly across your gates.</li>
			<li><b>Gatecrash rate</b> Starts at 25% manual, 15% spreadsheet, 6% QR. An access list cuts it by 40%. Paper invites add 8 points, or 2 with QR.</li>
			<li><b>Staff</b> Today: enough people to keep up with your peak arrival window. With QR: one per three gates, plus one, and never fewer than two.</li>
		</ul>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Sort the door before the day.</h2>
			<p>Talk to RyderTech about how your guests get invited, checked and let in.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=event-access-risk">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.gate .hero { padding-block: 28px 120px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }
	.gate h1 { font-size: clamp(min(44px, 11vw), 7vw, 96px); }
	.gate .hero .lead { margin-top: 20px; }

	/* The door: a queue shuffles up to the turnstile, then settles. */
	.entrance { display: flex; align-items: flex-end; gap: 12px; margin-top: 40px; border-bottom: 3px solid #8c9be0; }
	.crowd { display: flex; flex: 1; min-width: 0; justify-content: flex-end; gap: 14px; overflow: hidden; padding-top: 8px; }
	.crowd i {
		position: relative; flex: none; width: 22px; height: 34px; margin-top: 18px; border-radius: 11px 11px 0 0; background: #8c9be0;
		animation: shuffle 1.6s ease-in-out calc((13 - var(--i)) * 70ms) 3;
	}
	.crowd i::before { content: ''; position: absolute; left: 4px; top: -17px; width: 14px; height: 14px; border-radius: 50%; background: inherit; }
	.crowd i:nth-child(3n) { background: #35c6e8; }
	.crowd i:last-child { background: #ffe45c; }
	.turnstile { display: grid; justify-items: center; flex: none; font-size: 13px; font-weight: 700; }
	.turnstile b { width: 8px; height: 56px; border-radius: 4px 4px 0 0; background: #ffe45c; box-shadow: 22px 0 #ffe45c; margin-right: 22px; }

	.board { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 24px; align-items: start; margin-top: -72px; }
	.inputs, .side { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }
	.panel, .ticket { border-radius: 24px; background: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.16); }
	.panel { padding: 32px; }
	h2:not(.mega, .closer h2) { margin: 0; font-size: 28px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }
	.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
	.seg { display: flex; gap: 4px; padding: 4px; border: 2px solid #c3caf0; border-radius: 999px; }
	.seg button { padding: 6px 16px; border: 0; border-radius: 999px; background: none; font: inherit; font-weight: 700; cursor: pointer; }
	.seg button[aria-pressed='true'] { background: #12206b; color: #fff; }
	.fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 20px; }
	.fields label, form label { display: flex; flex-direction: column; justify-content: space-between; gap: 6px; font-weight: 600; }
	input:not([type='radio'], [type='checkbox']) {
		box-sizing: border-box; width: 100%; min-width: 0; padding: 10px 12px; border: 2px solid #c3caf0; border-radius: 12px;
		background: #fff; color: #0e1533; font: inherit; font-size: 16px;
	}
	input[type='radio'], input[type='checkbox'] { flex: none; width: 18px; height: 18px; margin: 0; accent-color: #12206b; }
	fieldset { margin: 24px 0 8px; padding: 0; border: 0; min-width: 0; }
	legend { margin-bottom: 8px; padding: 0; font-weight: 700; }
	.methods { display: flex; flex-wrap: wrap; gap: 8px; }
	.methods label { display: flex; align-items: center; gap: 8px; padding: 10px 16px; border: 2px solid #c3caf0; border-radius: 999px; font-weight: 700; cursor: pointer; }
	.methods label:has(:checked) { border-color: #12206b; background: #e2f7fc; }
	.tick { display: flex; align-items: flex-start; gap: 10px; margin-top: 14px; }
	.tick input { margin-top: 3px; }

	.demo { display: flex; gap: 24px; align-items: center; }
	.demo p { margin: 8px 0 14px; }
	.qr { display: grid; place-items: center; flex: none; width: 160px; height: 160px; border: 2px dashed #c3caf0; border-radius: 12px; text-align: center; font-size: 13px; color: #4a5275; }

	/* The result is an admission ticket: a torn stub over the figures. */
	.ticket .stub { position: relative; padding: 32px 32px 24px; border-bottom: 3px dashed #c3caf0; }
	.stub::before, .stub::after { content: ''; position: absolute; bottom: -14px; width: 26px; height: 26px; border-radius: 50%; background: #f4f5fa; }
	.stub::before { left: -13px; }
	.stub::after { right: -13px; }
	.big { margin: 8px 0 0; font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif; font-size: clamp(64px, 8vw, 108px); font-weight: 800; font-stretch: 80%; line-height: 1; overflow-wrap: anywhere; }
	.big small { font-size: 28px; color: #4a5275; }
	.big.bad, .red { color: #a3200d; }
	.stamp { display: inline-block; margin: 8px 0 0; padding: 4px 14px; border: 3px double currentColor; border-radius: 6px; font-size: 18px; font-weight: 700; text-transform: capitalize; transform: rotate(-3deg); }
	.stamp.low { color: #17663a; }
	.stamp.moderate { color: #7a5200; }
	.stamp.high, .stamp.critical { color: #a3200d; }
	.verdict { margin: 14px 0 0; font-size: 18px; }
	.lanes { display: grid; gap: 12px; margin-top: 20px; }
	.lane div { display: grid; grid-template-columns: repeat(24, minmax(0, 1fr)); direction: rtl; gap: 3px; margin-top: 4px; padding-bottom: 4px; border-bottom: 2px solid #c3caf0; }
	.lane i { height: 20px; border-radius: 6px 6px 0 0; background: #e3e6f3; transition: background-color 0.3s; }
	.lane i.on { background: #12206b; }
	dl { margin: 0; padding: 20px 32px 0; }
	dl div { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding-block: 9px; border-bottom: 1px solid #e3e6f3; }
	dt { color: #4a5275; }
	dd { margin: 0; min-width: 0; font-weight: 700; text-align: right; overflow-wrap: anywhere; }
	.ticket > .note { padding: 0 32px 24px; }

	form { display: grid; gap: 14px; margin-top: 18px; }
	form p { margin: 0; }
	button.pill { font: inherit; font-weight: 700; cursor: pointer; }
	button.go { width: 100%; }
	button:disabled { opacity: 0.6; cursor: wait; }
	.outline { border-color: #12206b; background: #fff; color: #12206b; }
	.muted { color: #4a5275; }
	.note { margin: 12px 0 0; font-size: 14px; }
	.error { color: #a3200d; font-weight: 600; }
	.ok { margin: 18px 0 0; color: #17663a; font-weight: 700; }
	.error a, .text { text-decoration: underline; text-underline-offset: 4px; }
	.text { display: inline-block; margin-top: 16px; }
	.plan { margin-top: 16px !important; }
	.plan li { padding-block: 10px; border-top: 1px solid #e3e6f3; }
	.gate .after { margin: 20px 0 12px; }

	.gate .mega { font-size: clamp(44px, 5.4vw, 76px); }
	.checks { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
	.checks li { padding-top: 16px; border-top: 3px solid #12206b; font-size: 18px; }
	.checks b { display: block; margin-bottom: 6px; font-size: 22px; }
	.gate .closer .ghost { background: transparent; }

	@keyframes shuffle {
		50% { transform: translate(9px, -4px); }
	}
	@media (max-width: 900px) {
		.board, .checks { grid-template-columns: minmax(0, 1fr); }
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.panel { padding: 20px; }
		.fields { grid-template-columns: minmax(0, 1fr); }
		.demo { flex-direction: column; align-items: flex-start; }
		.ticket .stub { padding: 24px 20px 20px; }
		dl { padding-inline: 20px; }
		.ticket > .note { padding-inline: 20px; }
		.lane div { gap: 2px; }
		.gate .pill { text-align: center; }
	}
</style>
