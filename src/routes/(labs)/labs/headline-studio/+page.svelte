<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { sendLeadEmail } from '$lib/email';
	import { scoreLead } from '$lib/leadScore';
	import { reveal, reducedMotion } from '$lib/home/motion';
	import '$lib/styles/brand.css';
	import { tick } from 'svelte';
	import { page } from '$app/stores';
	import type { HeadlineResult, HeadlineStyle } from '$lib/headlineStudio';
	import { STYLE_LABELS, STYLE_DESCRIPTIONS, scoreHeadline } from '$lib/headlineStudio';

	const styles = Object.keys(STYLE_LABELS) as HeadlineStyle[];
	const DEFAULTS: HeadlineStyle[] = ['curiosity', 'how-to', 'question', 'listicle'];
	// The writer can return a style name that is not one of our ids.
	const label = (s: HeadlineStyle) => STYLE_LABELS[s] ?? s;

	let draft = $state('');
	const line = $derived(draft.trim());
	const score = $derived(line ? scoreHeadline(line) : 0);
	const lengthNote = $derived(
		!line
			? 'Aim for 30 to 60 characters.'
			: line.length < 30
				? `${30 - line.length} short of the 30 to 60 range.`
				: line.length <= 60
					? 'Inside the 30 to 60 range.'
					: `${line.length - 60} over the 30 to 60 range.`
	);

	let topic = $state('');
	let industry = $state('');
	let selected = $state<HeadlineStyle[]>([...DEFAULTS]);
	let count = $state(8);
	let loading = $state(false);
	let error = $state('');
	let result = $state<HeadlineResult | null>(null);
	let copiedId = $state('');
	let copyError = $state('');

	let email = $state('');
	let company = $state('');
	let sending = $state(false);
	let leadError = $state('');
	let leadSent = $state(false);

	// Capture lead source from URL params (utm_source, tool)
	const _utmSource = $page.url.searchParams.get('utm_source');
	const _toolParam = $page.url.searchParams.get('tool');
	const leadSource = $derived(
		[_utmSource ? `utm:${_utmSource}` : '', _toolParam ? `tool:${_toolParam}` : '']
			.filter(Boolean)
			.join('|') || 'direct'
	);

	const whatsapp = `https://wa.me/2349033147769?text=${encodeURIComponent(
		'Hello RyderTech, I want to talk about the headlines and content my business puts out.'
	)}`;

	function toggle(id: HeadlineStyle) {
		selected = selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
	}

	async function copy(text: string, id: string) {
		copyError = '';
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			copyError = 'Your browser blocked copying. Select the text and copy it by hand.';
			return;
		}
		copiedId = id;
		setTimeout(() => (copiedId = ''), 2000);
	}

	async function show(id: string) {
		await tick();
		const el = document.getElementById(id);
		el?.focus({ preventScroll: true });
		el?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
	}

	function test(text: string) {
		draft = text;
		show('draft');
	}

	async function generate() {
		error = '';
		if (topic.trim().length < 3) {
			error = 'Enter a topic of at least 3 characters.';
			return;
		}
		if (selected.length === 0) {
			error = 'Pick at least one style.';
			return;
		}
		loading = true;
		result = null;
		show('out');
		try {
			const res = await fetch('/api/headlines', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					topic: topic.trim(),
					industry: industry.trim() || undefined,
					styles: selected,
					count
				})
			});
			const j = await res.json().catch(() => null);
			if (!res.ok || !j?.success || !j.result?.headlines?.length) {
				error = j?.error ?? 'Could not write your headlines. Please try again.';
				return;
			}
			result = j.result;
			show('out');
		} catch {
			error = 'Network error. Check your connection and retry.';
		} finally {
			loading = false;
		}
	}

	function startOver() {
		result = null;
		topic = '';
		industry = '';
		selected = [...DEFAULTS];
		error = '';
		show('desk');
	}

	async function sendLead() {
		leadError = '';
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			leadError = 'Enter a valid email address.';
			return;
		}
		sending = true;
		try {
			const made = result?.headlines.length ?? 0;
			const top = result?.topPicks[0];
			const lead = scoreLead({
				tool: 'cost_estimator', // maps to the general lead type
				impactValue: (top?.clickbaitScore ?? 0) * 1000,
				revenueAtRisk: (result?.topPicks.length ?? 0) * 50000
			});
			const summary = result
				? [
						`Topic: ${topic}`,
						`Industry: ${industry || 'general'}`,
						`Styles: ${selected.map(label).join(', ')}`,
						`Count: ${made}`,
						'',
						`Top headline: ${top?.text}`,
						`Top score: ${top?.clickbaitScore}/100`,
						'',
						'Generated headlines:',
						...result.headlines.slice(0, 5).map((h, i) => `${i + 1}. [${h.style}] ${h.text}`)
					].join('\n')
				: 'No headlines generated yet.';
			// The server saves the lead before emailing it.
			await sendLeadEmail({
				from_name: company || 'Headline Studio lead',
				from_email: email,
				company,
				budget: `${made} headlines generated`,
				timeline: top ? `Top score: ${top.clickbaitScore}/100` : 'No score yet',
				message: `New AI Headline Studio result (source: /labs/headline-studio).\nLead score: ${lead.points}/100 (${lead.tier}).\n\n${summary}`,
				lead_type: 'lead_magnet_headline_studio',
				lead_score: lead.points,
				lead_tier: lead.tier,
				lead_source: leadSource
			});
			leadSent = true;
			try {
				localStorage.setItem('rydertech_headline_email', email);
				localStorage.setItem('rydertech_lead_captured', '1');
			} catch {}
		} catch (err) {
			console.warn('Headline lead email failed:', err);
			leadError = 'Your details did not reach us. Please try again.';
		} finally {
			sending = false;
		}
	}
</script>

<SEOMeta
	data={{
		title: 'AI Headline Studio - Write and Test Headlines for Your Topic',
		description:
			'Test a headline as you type, then get AI-written variants in styles such as Curiosity, How-To, Listicle, Question and PAS, each with a rule-of-thumb score. Free, no signup.',
		canonical: 'https://www.rydertech.ng/labs/headline-studio'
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

<div class="brand proofdesk">
	<header class="wrap top">
		<nav class="bar" aria-label="RyderTech">
			<a class="logo" href="/">RYDER<span>TECH</span></a>
			<a href="/labs">All tools</a>
			<a href="/services">Services</a>
			<a class="wide" href="/blog">Blog</a>
			<a href="/contact">Contact</a>
		</nav>
		<h1>
			<span class="row"><span style="--d: 0">Write twelve.</span></span>
			<span class="row"><span style="--d: 1">Run <em>one.</em></span></span>
		</h1>
		<p class="intro">
			Test your own headline as you type. Then let AI draft up to twelve more on your topic, in the
			styles you pick. Free, with no signup.
		</p>

		<div class="tester">
			<label for="draft">Your headline</label>
			<textarea id="draft" rows="2" maxlength="160" bind:value={draft} placeholder="Type a headline to test it"
			></textarea>
			<div class="ruler" aria-hidden="true">
				<i class="sweet"></i>
				<i class="fill" class:over={line.length > 70} style="width: {Math.min(line.length, 90) / 0.9}%"></i>
			</div>
			<div class="marks" aria-hidden="true"><span>0</span><span style="left: 33.3%">30</span><span style="left: 66.6%">60</span><span style="left: 100%">90</span></div>
			<div class="verdict">
				<p class="score"><b>{line ? score : '–'}</b><span> / 100</span></p>
				<p class="why">
					<strong>{line.length} characters.</strong> {lengthNote}
					<small>
						A rule-of-thumb score from length, numbers and certain words such as “how”, “now” or
						“proven”. These rules top out well below 100, and they do not predict clicks.
					</small>
				</p>
			</div>
		</div>
	</header>

	<form
		class="desk"
		id="desk"
		tabindex="-1"
		novalidate
		onsubmit={(e) => {
			e.preventDefault();
			generate();
		}}
	>
		<div class="wrap cols">
			<div>
				<h2 class="mega" use:reveal>Brief the writer.</h2>
				<label class="field">
					Topic
					<input type="text" maxlength="200" bind:value={topic} placeholder="AI automation for small businesses" />
				</label>
				<label class="field">
					Industry or niche (optional)
					<input type="text" maxlength="100" bind:value={industry} />
				</label>
				<label class="field">
					How many headlines: {count}
					<input type="range" min="1" max="12" bind:value={count} />
				</label>
			</div>
			<div>
				<h3 id="styles-h">Styles</h3>
				<div class="styles" role="group" aria-labelledby="styles-h">
					{#each styles as s (s)}
						<button type="button" aria-pressed={selected.includes(s)} title={STYLE_DESCRIPTIONS[s]} onclick={() => toggle(s)}>
							{STYLE_LABELS[s]}
						</button>
					{/each}
				</div>
				{#if error}
					<p class="error" role="alert">
						{error}
						<a href={whatsapp} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
					</p>
				{/if}
				<button type="submit" class="pill go" disabled={loading}>
					{loading ? 'Writing headlines…' : 'Write my headlines'}
				</button>
				<p class="note">
					Your topic goes to our server and on to Google's Gemini AI. Results are not saved, so copy
					what you want to keep.
				</p>
			</div>
		</div>
	</form>

	<section class="wrap out" id="out" tabindex="-1" aria-label="Your headlines" aria-busy={loading}>
		{#if loading}
			<p class="sr" role="status">Writing your headlines</p>
			<div class="waiting" aria-hidden="true">
				{#each { length: count } as _, i}
					<i style="--d: {i}"></i>
				{/each}
			</div>
		{:else if result}
			<div class="outhead">
				<h2>{result.headlines.length} {result.headlines.length === 1 ? 'headline' : 'headlines'}</h2>
				<button type="button" class="act" onclick={() => copy(result?.headlines.map((h) => h.text).join('\n') ?? '', 'all')}>
					{copiedId === 'all' ? 'Copied' : 'Copy all'}
				</button>
				<button type="button" class="act" onclick={startOver}>New topic</button>
			</div>
			<p class="muted">
				Written by AI, ranked by the rule-of-thumb score. Check every claim and number before you
				publish.
			</p>
			<p class="muted tally">
				{#each Object.entries(result.styleDistribution).filter(([, n]) => n > 0) as [style, n] (style)}
					<span>{label(style as HeadlineStyle)}: {n}</span>
				{/each}
			</p>
			{#if copyError}
				<p class="error" role="alert">{copyError}</p>
			{/if}
			<ol class="ranked">
				{#each [...result.headlines].sort((a, b) => b.clickbaitScore - a.clickbaitScore) as h, i (h.id)}
					<li class:pick={i < 3} style="--d: {i}">
						<p class="meta">
							{#if i < 3}<b>Top {i + 1}</b>{/if}
							<span>{label(h.style)}</span>
							<span>score {h.clickbaitScore}</span>
							<span>{h.charLength} characters</span>
						</p>
						<p class="hl">{h.text}</p>
						<button type="button" class="act" onclick={() => copy(h.text, h.id)}>
							{copiedId === h.id ? 'Copied' : 'Copy'}<span class="sr"> headline {i + 1}</span>
						</button>
						<button type="button" class="act" onclick={() => test(h.text)}>
							Edit and test<span class="sr"> headline {i + 1}</span>
						</button>
					</li>
				{/each}
			</ol>
		{/if}
	</section>

	<section class="wrap pad follow">
		<div>
			<h2 class="mega" use:reveal>Got the headline? Now the rest.</h2>
			<p class="sub">
				<a class="text" href="/labs/content-repurposer">AI Content Repurposer</a> turns an article or
				transcript into drafts for up to six platforms.
			</p>
			<p>Or leave your email and RyderTech can follow up about your content and automation.</p>
		</div>
		<form
			class="slip"
			novalidate
			onsubmit={(e) => {
				e.preventDefault();
				sendLead();
			}}
		>
			{#if leadSent}
				<p class="done" role="status">Thanks, your details reached us.</p>
			{:else}
				<label class="field">
					Email
					<input type="email" bind:value={email} placeholder="you@company.com" autocomplete="email" />
				</label>
				<label class="field">
					Company (optional)
					<input type="text" bind:value={company} autocomplete="organization" />
				</label>
				<p class="note">
					This sends RyderTech your email, company and, if you generated headlines, your topic,
					settings and up to five of them. It adds you to our email list, which may send you a
					welcome email. It does not email you the headlines.
				</p>
				{#if leadError}
					<p class="error" role="alert">
						{leadError}
						<a href={whatsapp} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
					</p>
				{/if}
				<button type="submit" class="pill fill go" disabled={sending}>
					{sending ? 'Sending…' : 'Keep me posted'}
				</button>
			{/if}
		</form>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Words that pull their weight.</h2>
			<p>Talk to RyderTech about automating the content work in your business.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=headline-studio">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.brand.proofdesk { background: #fbfaf6; }
	.proofdesk :focus-visible { outline-color: #d9361e; }
	.top { padding-block: 28px 72px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 64px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #8a6d12; }
	.proofdesk h1 { font-size: clamp(min(56px, 15vw), 11vw, 148px); }
	em { font-style: normal; color: #d9361e; text-decoration: underline; text-decoration-thickness: 0.07em; text-underline-offset: 0.08em; }
	.intro { max-width: 52ch; margin: 24px 0 40px; font-size: 20px; color: #4a5275; }

	.tester { border-block: 3px solid #0e1533; padding-block: 20px; }
	.tester label { font-weight: 700; }
	.tester textarea {
		display: block; box-sizing: border-box; width: 100%; padding: 8px 0; border: 0; background: transparent; color: #0e1533; resize: vertical;
		font: 800 clamp(28px, 4.6vw, 60px) / 1.08 'Bricolage Grotesque', 'Display Fallback', system-ui, sans-serif; font-stretch: 80%;
	}
	.tester textarea::placeholder { color: #8b8fa6; }
	.ruler { position: relative; height: 14px; margin-top: 8px; background: #e8e6dd; }
	.ruler i { position: absolute; inset-block: 0; left: 0; }
	.ruler .sweet { left: 33.3%; width: 33.3%; background: #ffe45c; }
	.ruler .fill { top: 4px; bottom: 4px; background: #0e1533; transition: width 0.25s ease-out; }
	.ruler .fill.over { background: #d9361e; }
	.marks { position: relative; height: 22px; font-size: 13px; color: #4a5275; }
	.marks span { position: absolute; transform: translateX(-50%); }
	.marks span:first-child { left: 0; transform: none; }
	.marks span:last-child { transform: translateX(-100%); }
	.verdict { display: flex; flex-wrap: wrap; gap: 12px 32px; align-items: center; margin-top: 12px; }
	.score { margin: 0; min-width: 4.2em; font-size: 24px; color: #4a5275; }
	.score b { font: 800 72px / 1 'Bricolage Grotesque', 'Display Fallback', sans-serif; font-stretch: 80%; color: #d9361e; }
	.why { flex: 1 1 260px; margin: 0; }
	small { display: block; margin-top: 4px; font-size: 14px; color: #4a5275; }

	.desk { background: #0e1533; color: #fff; padding-block: 72px; scroll-margin-top: 16px; }
	.cols, .follow { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 48px; align-items: start; }
	.proofdesk .mega { font-size: clamp(40px, 5vw, 68px); }
	.proofdesk h3 { margin: 0 0 14px; font-size: 24px; }
	.field { display: block; margin-top: 20px; font-weight: 600; }
	.field input {
		display: block; box-sizing: border-box; width: 100%; margin-top: 6px; padding: 12px; border: 2px solid #8b8fa6; border-radius: 6px;
		background: #fff; color: #0e1533; font: inherit; font-size: 16px; font-weight: 400;
	}
	.field input[type='range'] { padding: 0; border: 0; background: transparent; accent-color: #ffe45c; }
	.styles { display: flex; flex-wrap: wrap; gap: 10px; }
	.styles button {
		padding: 10px 14px; border: 2px solid #6f7bb8; border-radius: 6px; background: transparent; color: #fff;
		font: inherit; font-weight: 600; cursor: pointer; transition: transform 0.2s, background 0.2s;
	}
	.styles button[aria-pressed='true'] { border-color: #ffe45c; background: #ffe45c; color: #0e1533; transform: rotate(-1.5deg); }
	button.pill { font: inherit; font-weight: 700; cursor: pointer; }
	button.go { width: 100%; margin-top: 24px; }
	.desk .go { border-color: #d9361e; background: #c62f18; color: #fff; }
	button:disabled { opacity: 0.6; cursor: wait; }
	.note { margin: 12px 0 0; font-size: 14px; color: #4a5275; }
	.desk .note { color: #c3caf0; }
	.error { margin: 16px 0 0; color: #a3200d; font-weight: 600; overflow-wrap: anywhere; }
	.desk .error { color: #ffb4a6; }
	.error a, .text { text-decoration: underline; text-underline-offset: 4px; }

	.out { scroll-margin-top: 16px; }
	.outhead { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 72px; }
	.outhead h2 { margin: 0 auto 0 0; font-size: clamp(40px, 6vw, 64px); font-weight: 800; font-stretch: 80%; line-height: 1; }
	.muted { color: #4a5275; }
	.tally { display: flex; flex-wrap: wrap; gap: 4px 18px; font-size: 14px; }
	.ranked li {
		padding-block: 24px; border-top: 1px solid #0e1533; overflow-wrap: anywhere;
		animation: set 0.5s ease-out calc(var(--d) * 0.07s) both;
	}
	.meta { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; font-size: 14px; color: #4a5275; }
	.meta b { color: #c62f18; }
	.hl { margin: 6px 0 14px; font: 600 clamp(22px, 2.6vw, 30px) / 1.2 'Bricolage Grotesque', 'Display Fallback', sans-serif; }
	.pick .hl { font-weight: 800; font-stretch: 80%; font-size: clamp(30px, 5vw, 60px); line-height: 1.05; }
	.act {
		margin-right: 8px; padding: 8px 14px; border: 2px solid #0e1533; border-radius: 6px; background: transparent;
		color: #0e1533; font: inherit; font-weight: 700; cursor: pointer;
	}
	.act:hover { background: #ffe45c; }
	.waiting { padding-top: 72px; }
	.waiting i { display: block; height: 28px; margin-bottom: 22px; background: #e8e6dd; animation: pulse 1s ease-in-out calc(var(--d) * 0.1s) infinite alternate; }
	.waiting i:nth-child(even) { width: 72%; }

	.slip { min-width: 0; padding: 32px; border: 2px dashed #0e1533; background: #fff; }
	.slip .field:first-child { margin-top: 0; }
	.done { margin: 0; font-size: 20px; font-weight: 700; color: #17663a; }
	.proofdesk .closer .ghost { background: transparent; }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

	@keyframes set { from { opacity: 0; transform: translateX(-24px); } }
	@keyframes pulse { to { opacity: 0.4; } }
	@media (max-width: 900px) {
		.cols, .follow { grid-template-columns: minmax(0, 1fr); }
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.slip { padding: 20px; }
		.proofdesk .pill { text-align: center; }
	}
</style>
