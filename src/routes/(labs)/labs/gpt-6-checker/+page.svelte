<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { supabase } from '$lib/supabaseClient';
	import { sendLeadEmail } from '$lib/email';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';
	import { computeGpt6Readiness, type Gpt6Input } from '$lib/gpt6Checker';
	import { reportFromGpt6, buildShareUrl } from '$lib/shareReport';
	import { scoreLead } from '$lib/leadScore';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';

	const USAGE: [Gpt6Input['currentAiUsage'], string][] = [
		['none', "None, we haven't adopted AI"],
		['chatgpt', 'ChatGPT or Copilot for some tasks'],
		['api', 'We use AI APIs in products'],
		['enterprise', 'Enterprise AI platform in place']
	];
	const WORK: [Gpt6Input['workType'], string][] = [
		['creative', 'Creative / content'],
		['analytical', 'Data analysis / reporting'],
		['operational', 'Operations / admin'],
		['customer-facing', 'Customer service'],
		['research', 'Research and development']
	];
	const DATA: [Gpt6Input['dataReadiness'], string][] = [
		['none', 'No central data'],
		['some', 'Some, in spreadsheets or APIs'],
		['centralized', 'A central database'],
		['ml-ready', 'An ML-ready pipeline']
	];
	const URGENCY: [Gpt6Input['urgency'], string][] = [
		['exploring', 'Exploring'],
		['testing', 'Actively testing'],
		['urgent', 'Need results fast']
	];
	const BANDS = ['Not Ready', 'Emerging', 'Prepared', 'Ready to Scale'];

	let businessName = $state('');
	let email = $state('');
	let companySize = $state(10);
	let technicalMaturity = $state(2);
	let currentAiUsage = $state<Gpt6Input['currentAiUsage']>('none');
	let workType = $state<Gpt6Input['workType']>('operational');
	let dataReadiness = $state<Gpt6Input['dataReadiness']>('none');
	let aiBudgetUsd = $state(1000);
	let urgency = $state<Gpt6Input['urgency']>('exploring');

	let isSubmitting = $state(false);
	let status = $state<'idle' | 'sent' | 'failed'>('idle');
	let error = $state<string | null>(null);

	// Capture lead source from URL params (utm_source, tool)
	const _utmSource = $page.url.searchParams.get('utm_source');
	const _toolParam = $page.url.searchParams.get('tool');
	const leadSource =
		[_utmSource ? `utm:${_utmSource}` : '', _toolParam ? `tool:${_toolParam}` : '']
			.filter(Boolean)
			.join('|') || 'direct';

	const result = $derived(
		computeGpt6Readiness({
			companySize,
			technicalMaturity,
			currentAiUsage,
			workType,
			dataReadiness,
			aiBudgetUsd: aiBudgetUsd ?? 0,
			urgency
		})
	);
	// The engine's speed, cost and timeline estimates have no source, so they are not shown or sent.
	const verdict = $derived(result.verdict.replace(/ \d+-\d+% .*$/, ''));
	const band = $derived(
		['not-ready', 'emerging', 'prepared', 'ready-to-scale'].indexOf(result.level)
	);

	// Same conditions the engine uses to raise its four risks.
	const clearances = $derived([
		{ name: 'Data it can work from', ok: dataReadiness === 'centralized' || dataReadiness === 'ml-ready' },
		{ name: 'People who can wire it in', ok: technicalMaturity > 2 },
		{ name: 'A team that has used AI', ok: currentAiUsage !== 'none' },
		{ name: 'At least $5,000 budgeted', ok: (aiBudgetUsd ?? 0) >= 5000 }
	]);
	const cleared = $derived(clearances.filter((c) => c.ok).length);

	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(
			`Hello RyderTech, my business scored ${result.score}/100 (${result.levelLabel}) on the GPT-6 Readiness Checker. I want to talk about it.`
		)}`
	);

	function validEmail(v: string) {
		return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
	}

	function summaryText() {
		return [
			`Business: ${businessName || '(not named)'}`,
			`GPT-6 readiness score: ${result.score}/100 (${result.levelLabel})`,
			`Team: ${companySize}, technical maturity ${technicalMaturity}/5`,
			`AI usage: ${currentAiUsage}. Work: ${workType}. Data: ${dataReadiness}. Urgency: ${urgency}`,
			'',
			'Risks:',
			...result.risks.map((r) => `- ${r}`),
			'',
			'Next steps:',
			...result.nextSteps.map((s) => `- ${s}`)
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
		status = 'idle';
		try {
			const lead = scoreLead({
				tool: 'gpt6-checker' as any,
				impactValue: result.score,
				revenueAtRisk: 0,
				healthScore: result.score
			});

			// Resend primary, EmailJS fallback; throws if neither took it.
			await sendLeadEmail({
				from_name: businessName || 'GPT-6 Readiness lead',
				from_email: email,
				company: businessName,
				budget: `$${aiBudgetUsd ?? 0}`,
				timeline: `${result.levelLabel} (${result.score}/100)`,
				message: `New GPT-6 Readiness Audit (source: /labs/gpt-6-checker). Lead score: ${lead.points}/100 (${lead.tier}).\n\n${summaryText()}`,
				lead_type: 'gpt6_checker',
				lead_score: lead.points,
				lead_tier: lead.tier,
				lead_source: leadSource
			});
			status = 'sent';
			try {
				localStorage.setItem('rydertech_gpt6_email', email);
				localStorage.setItem('rydertech_lead_captured', '1');
			} catch {}

			try {
				const { error: dbError } = await supabase.from('newsletter_subscriptions').insert([
					{
						email,
						source: 'lead_magnet_gpt6',
						company: businessName,
						lead_score: lead.points,
						lead_tier: lead.tier,
						lead_type: 'gpt6_checker',
						lead_source: leadSource
					}
				]);
				if (dbError) console.error('Lead NOT persisted:', dbError.code, dbError.message);
			} catch {
				console.info('GPT-6 lead backup skipped (DB unavailable)');
			}
		} catch (err) {
			console.warn('GPT-6 lead email failed:', err);
			status = 'failed';
		} finally {
			isSubmitting = false;
		}
	}

	function getReport() {
		const payload = reportFromGpt6(result, businessName);
		goto(
			buildShareUrl({
				...payload,
				verdict: `${businessName || 'Your business'}: ${verdict}`,
				rows: payload.rows.slice(0, 1)
			})
		);
	}
</script>

<SEOMeta
	data={{
		title: 'GPT-6 Readiness Checker - Is Your Business Ready for AI Agents? | RyderTech Labs',
		description:
			'Answer seven questions about your team, data and budget and get a readiness score for AI agents, with the gaps to close first. Free, no signup to see your score.',
		canonical: 'https://www.rydertech.ng/labs/gpt-6-checker',
		image: 'https://www.rydertech.ng/og-image.jpg'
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

{#snippet choices(legend: string, name: string, options: [string, string][], value: string, set: (v: any) => void)}
	<fieldset>
		<legend>{legend}</legend>
		<div class="chips">
			{#each options as [v, label] (v)}
				<label class="chip">
					<input class="sr" type="radio" {name} value={v} checked={value === v} onchange={() => set(v)} />
					<span>{label}</span>
				</label>
			{/each}
		</div>
	</fieldset>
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
			<div class="top">
				<div>
					<h1>
						<span class="row"><span style="--d: 0">Could an AI agent</span></span>
						<span class="row"><span style="--d: 1">start on Monday?</span></span>
					</h1>
					<p class="lead">
						The GPT-6 Readiness Checker scores how prepared your business is to hand real work to AI
						agents. Seven questions, and your score is free on this page.
					</p>
					<a class="pill solid" href="#questions">Answer the questions</a>
				</div>
				<section class="pass" aria-labelledby="pass-h">
					<h2 id="pass-h">Agent's first-day pass</h2>
					<ul>
						{#each clearances as c, i (c.name)}
							<li class:ok={c.ok} style="--d: {i}">
								<span>{c.name}</span>
								{#key c.ok}<b>{c.ok ? 'Cleared' : 'Missing'}</b>{/key}
							</li>
						{/each}
					</ul>
					<p aria-live="polite">{cleared} of 4 cleared. <a href="#result">Score {result.score}/100</a></p>
				</section>
			</div>
		</div>
	</header>

	<div class="wrap board" id="questions">
		<form class="sheet" aria-labelledby="q-h" onsubmit={(e) => e.preventDefault()}>
			<h2 id="q-h">About your business</h2>

			<label class="field" for="size">
				Company size <output>{companySize}{companySize >= 100 ? '+' : ''} {companySize === 1 ? 'person' : 'people'}</output>
			</label>
			<input id="size" type="range" min="1" max="100" bind:value={companySize} />

			<label class="field" for="tech">Technical maturity <output>{technicalMaturity} of 5</output></label>
			<input id="tech" type="range" min="1" max="5" bind:value={technicalMaturity} aria-describedby="tech-note" />
			<p class="muted note" id="tech-note">1 is a non-technical team, 5 includes ML engineers.</p>

			{@render choices('Current AI usage', 'usage', USAGE, currentAiUsage, (v) => (currentAiUsage = v))}
			{@render choices('Primary work type', 'work', WORK, workType, (v) => (workType = v))}
			{@render choices('Data readiness', 'data', DATA, dataReadiness, (v) => (dataReadiness = v))}

			<label class="field" for="budget">AI tool budget this year (USD)</label>
			<input id="budget" class="text-input" type="number" min="0" step="1000" bind:value={aiBudgetUsd} />

			{@render choices('How urgent is this?', 'urgency', URGENCY, urgency, (v) => (urgency = v))}
		</form>

		<div class="side" id="result">
			<section class="panel" aria-labelledby="result-h">
				<h2 id="result-h">Readiness score</h2>
				<div aria-live="polite">
					<p class="big">{result.score}<small>/100</small></p>
					<p class="level">{result.levelLabel}</p>
				</div>
				<ol class="bands" aria-hidden="true">
					{#each BANDS as b, i (b)}
						<li class:on={i <= band}>{b}</li>
					{/each}
				</ol>
				<p class="verdict">{verdict}</p>
				<h3>Risks to watch</h3>
				<ul class="list risks">
					{#each result.risks as risk (risk)}<li>{risk}</li>{/each}
				</ul>
				<p class="muted note">
					A rule-of-thumb score from your answers, using RyderTech's own points. It does not test any
					AI model.
				</p>
			</section>

			<section class="panel" aria-labelledby="next-h">
				<h2 id="next-h">What to do next</h2>
				<ol class="list steps">
					{#each result.nextSteps as step (step)}<li>{step}</li>{/each}
				</ol>
				<a class="pill fill go" href={result.recommendedServiceLink}>{result.recommendedService}</a>
				<div class="ctas talk">
					<a class="pill outline" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
					<a class="pill outline" href="/contact?tool=gpt-6-checker">Send an enquiry</a>
				</div>
			</section>

			<section class="panel tint" aria-labelledby="send-h">
				<h2 id="send-h">Send this to RyderTech</h2>
				{#if status === 'sent'}
					<p role="status">RyderTech has your result for {email}.</p>
				{:else}
					<form novalidate onsubmit={handleSubmit}>
						<label class="field" for="biz">Company name (optional)</label>
						<input id="biz" class="text-input" type="text" autocomplete="organization" bind:value={businessName} />
						<label class="field" for="email">Email</label>
						<input id="email" class="text-input" type="email" autocomplete="email" bind:value={email} placeholder="you@business.com" />
						<p class="muted note">
							This sends RyderTech your email, answers, score and next steps so we can follow up.
						</p>
						{#if error}<p class="error" role="alert">{error}</p>{/if}
						{#if status === 'failed'}
							<p class="error" role="alert">
								Your details did not reach us. Try again, or
								<a href={whatsapp} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.
							</p>
						{/if}
						<button type="submit" class="pill fill go" disabled={isSubmitting}>
							{isSubmitting ? 'Sending…' : 'Send my result'}
						</button>
					</form>
				{/if}
				{#if status !== 'idle'}
					<button type="button" class="pill outline go" onclick={getReport}>Get shareable audit report</button>
				{/if}
			</section>
		</div>
	</div>

	<section class="wrap pad">
		<h2 class="mega" use:reveal>Before you give an agent the keys</h2>
		<p class="sub">Three things to settle for any agent, whichever model sits behind it.</p>
		<ul class="rules">
			<li><b>What can it touch?</b> List the systems and files it may read, and the fewer it may change.</li>
			<li><b>Who checks its work?</b> Name a person, and decide which actions wait for their yes.</li>
			<li><b>How do you stop it?</b> Set a spending limit and a way to switch it off and undo.</li>
		</ul>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Start with one workflow.</h2>
			<p>Tell RyderTech which task you would hand over first.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=gpt-6-checker">Contact RyderTech</a>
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
	.top { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 48px; align-items: center; }
	.ready h1 { font-size: clamp(min(44px, 11vw), 6vw, 84px); }
	.ready .hero .lead { margin-block: 20px 28px; }

	/* A visitor badge for the agent, filled in from the answers. */
	.pass { position: relative; padding: 44px 28px 24px; border-radius: 20px; background: #fff; color: #0e1533; box-shadow: 0 30px 60px rgb(0 0 0 / 0.3); }
	.pass::before { content: ''; position: absolute; top: 16px; left: 50%; width: 72px; height: 10px; margin-left: -36px; border-radius: 99px; background: #12206b; }
	.pass h2 { margin: 0 0 12px; font-size: 30px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }
	.pass li { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-block: 12px; border-top: 1px dashed #c3caf0; animation: in 0.5s ease-out calc(0.4s + var(--d) * 0.15s) both; }
	.pass b { display: inline-block; padding: 2px 10px; border: 2px solid; border-radius: 6px; color: #a3200d; transform: rotate(-3deg); animation: stamp 0.3s ease-out; }
	.pass .ok b { color: #17663a; }
	.pass p { margin: 12px 0 0; font-weight: 700; }
	.pass p a { text-decoration: underline; text-underline-offset: 4px; }

	.board { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 24px; align-items: start; margin-top: -88px; scroll-margin-top: 16px; }
	.sheet, .panel { padding: 32px; border-radius: 24px; background: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.16); }
	.side { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; scroll-margin-top: 16px; }
	.sheet h2, .panel h2 { margin: 0; font-size: 28px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }
	h3 { margin: 24px 0 8px; font-size: 20px; }
	fieldset { margin: 24px 0 0; padding: 0; border: 0; min-width: 0; }
	legend, .field { font-weight: 600; }
	.field { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin-top: 24px; }
	input[type='range'] { width: 100%; margin-top: 8px; accent-color: #12206b; }
	.text-input { box-sizing: border-box; width: 100%; margin-top: 6px; padding: 10px 12px; border: 2px solid #c3caf0; border-radius: 12px; background: #fff; color: #0e1533; font: inherit; font-size: 16px; }
	.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
	.chip span { display: block; padding: 8px 14px; border: 2px solid #c3caf0; border-radius: 999px; cursor: pointer; }
	.chip input:checked + span { border-color: #12206b; background: #12206b; color: #fff; }
	.chip input:focus-visible + span { outline: 3px solid #35c6e8; outline-offset: 3px; }

	.big { margin: 8px 0 0; font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif; font-size: clamp(80px, 9vw, 120px); font-weight: 800; font-stretch: 80%; line-height: 1; }
	.big small { font-size: 28px; color: #4a5275; }
	.level { margin: 0; font-size: 22px; font-weight: 700; }
	.bands { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; margin-top: 14px !important; }
	.bands li { padding-top: 6px; border-top: 10px solid #e3e6f3; font-size: 12px; font-weight: 600; color: #4a5275; transition: border-color 0.3s; }
	.bands li.on { border-color: #12206b; color: #0e1533; }
	.verdict { margin-top: 16px; font-size: 18px; }
	.list li { position: relative; padding: 10px 0 10px 28px; border-top: 1px solid #e3e6f3; }
	.list li::before { position: absolute; left: 4px; font-weight: 800; }
	.risks li::before { content: '!'; color: #a3200d; }
	.steps { counter-reset: s; margin-top: 16px !important; }
	.steps li { counter-increment: s; }
	.steps li::before { content: counter(s); color: #12206b; }

	button.pill { font: inherit; font-weight: 700; cursor: pointer; }
	.go { box-sizing: border-box; width: 100%; margin-top: 18px; text-align: center; }
	button:disabled { opacity: 0.6; cursor: wait; }
	.outline { border-color: #12206b; background: #fff; color: #12206b; }
	.talk { margin-top: 12px; }
	.muted { color: #4a5275; }
	.note { margin: 10px 0 0; font-size: 14px; }
	.error { margin: 14px 0 0; color: #a3200d; font-weight: 600; overflow-wrap: anywhere; }
	.error a { text-decoration: underline; }
	.tint { background: #e2f7fc; }
	.tint p[role='status'] { overflow-wrap: anywhere; }

	.ready .mega { font-size: clamp(44px, 5.4vw, 76px); }
	.rules { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
	.rules li { padding-top: 16px; border-top: 3px solid #12206b; font-size: 18px; }
	.rules b { display: block; margin-bottom: 6px; font-size: 22px; }
	.ready .closer .ghost { background: transparent; }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

	@keyframes in {
		from { opacity: 0; transform: translateX(16px); }
	}
	@keyframes stamp {
		from { transform: rotate(-3deg) scale(1.5); }
	}
	@media (max-width: 900px) {
		.top, .board, .rules { grid-template-columns: minmax(0, 1fr); }
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.sheet, .panel { padding: 20px; }
		.ready .pill { text-align: center; }
	}
</style>
