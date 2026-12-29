<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { track } from '@vercel/analytics/sveltekit';
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { sendLeadEmail } from '$lib/email';
	import { scoreLead } from '$lib/leadScore';
	import { reportFromWebsiteRater, buildShareUrl } from '$lib/shareReport';
	import { reveal, reducedMotion } from '$lib/home/motion';
	import type { ReviewResult } from '$lib/websiteRaterResults';
	import type { Fact } from '$lib/siteFacts';
	import '$lib/styles/brand.css';

	let url = $state('');
	let loading = $state(false);
	let error = $state('');
	let review = $state<ReviewResult | null>(null);
	let facts = $state<Fact[]>([]);
	let reviewedUrl = $state('');
	let seconds = $state(0);
	let shown = $state(0);
	let email = $state('');
	let sending = $state(false);
	let sent = $state(false);
	let leadError = $state('');
	let copied = $state(false);
	let resultsHeading = $state<HTMLElement>();

	const names: Record<string, string> = {
		design: 'Design',
		ux: 'Ease of use',
		performance: 'Speed',
		accessibility: 'Accessibility',
		seo: 'Search (SEO)'
	};
	// What each pinned note on the sample page stands for.
	const pins = ['Design', 'Ease of use', 'Speed', 'Accessibility', 'Search'];
	const stages = ['Opening your page', 'Checking the basics', 'Reading your content', 'Writing your review'];

	const ranked = $derived(review ? Object.entries(review.categories).sort((a, b) => a[1].score - b[1].score) : []);
	const failed = $derived(facts.filter((f) => !f.ok).length);
	const host = $derived(reviewedUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''));
	const tone = (n: number) => (n >= 8 ? 'good' : n >= 6 ? 'fair' : 'poor');
	const verdict = (n: number) =>
		n >= 8 ? 'Strong. Polish the last details.' : n >= 6 ? 'Decent, and losing some visitors.' : 'This is costing you visitors.';

	const whatsapp = $derived(
		review
			? `https://wa.me/2349033147769?text=${encodeURIComponent(`Hello RyderTech, my website ${reviewedUrl} scored ${review.overallScore}/10 on your Website Rater. I want help fixing it.`)}`
			: ''
	);

	const faqs = [
		{
			q: 'Is the website rating free?',
			a: 'Yes. There is no signup and no card. Paste your address and you get the score and the full review on screen.'
		},
		{
			q: 'How is my website scored?',
			a: 'First we fetch your page and check facts such as HTTPS, the page title, the search description, mobile setup and image descriptions. Then Google Gemini reads those results with your page text and source and scores design, ease of use, speed, accessibility and search.'
		},
		{
			q: 'What can it not tell me?',
			a: 'It reads the page you give it, not your whole site, and it does not see the page drawn on a screen or time it on a phone. Treat the scores as a first check, not a full audit.'
		},
		{
			q: 'Why did my site fail to load?',
			a: 'The address may be mistyped, the site may be down, or it may block automated visitors. Sites that build everything with JavaScript may also show very little text to search engines and to this tool.'
		}
	];

	const jsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebApplication',
				name: 'RyderTech Website Rater',
				url: 'https://www.rydertech.ng/labs/website-rater',
				applicationCategory: 'BusinessApplication',
				operatingSystem: 'Any',
				offers: { '@type': 'Offer', price: '0', priceCurrency: 'NGN' }
			},
			{
				'@type': 'FAQPage',
				mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
			}
		]
	}).replace(/</g, '\\u003c');

	async function rate(e?: Event) {
		e?.preventDefault();
		if (loading || !url.trim()) return;
		loading = true;
		error = '';
		sent = false;
		leadError = '';
		copied = false;
		seconds = 0;
		const timer = setInterval(() => seconds++, 1000);
		try {
			const res = await fetch('/api/review', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ url })
			});
			const data = await res.json();
			if (!data.success) throw new Error(data.error);
			review = data.review;
			facts = data.facts;
			reviewedUrl = data.url;
			try {
				localStorage.setItem('rydertech_lead_captured', '1');
			} catch {}
			track('website_rater_rated', { score: data.review.overallScore });
			replaceState(`?url=${encodeURIComponent(data.url)}`, {});
			await tick();
			countScore(data.review.overallScore);
			resultsHeading?.focus({ preventScroll: true });
			window.scrollTo({ top: 0 });
		} catch (err) {
			error = err instanceof Error && !(err instanceof SyntaxError) ? err.message : 'Something went wrong on our side. Please try again.';
		} finally {
			clearInterval(timer);
			loading = false;
		}
	}

	function countScore(target: number) {
		// A hidden tab gets no animation frames, so show the number straight away.
		if (reducedMotion() || document.hidden) return void (shown = target);
		const start = performance.now();
		const step = (now: number) => {
			const t = Math.max(0, Math.min(1, (now - start) / 1100));
			shown = Math.round(target * (1 - (1 - t) ** 3));
			if (t < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	}

	async function reset() {
		review = null;
		url = '';
		email = '';
		replaceState(page.url.pathname, {});
		await tick();
		document.getElementById('site-url')?.focus();
	}

	async function askForPlan(e: Event) {
		e.preventDefault();
		if (!review) return;
		sending = true;
		leadError = '';
		const lead = scoreLead({
			tool: 'website_rater',
			impactValue: review.overallScore * 10000,
			revenueAtRisk: review.overallScore * 10000,
			healthScore: review.overallScore * 10
		});
		const source = [
			page.url.searchParams.get('utm_source') && `utm:${page.url.searchParams.get('utm_source')}`,
			page.url.searchParams.get('tool') && `tool:${page.url.searchParams.get('tool')}`
		]
			.filter(Boolean)
			.join('|');
		try {
			await sendLeadEmail({
				from_name: 'Website Rater lead',
				from_email: email,
				budget: `Review score: ${review.overallScore}/10`,
				timeline: 'Asked for a fix plan',
				message: [
					`URL: ${reviewedUrl}`,
					`Score: ${review.overallScore}/10. Lead score: ${lead.points}/100 (${lead.tier}).`,
					review.summary,
					...ranked.map(([key, c]) => `${names[key]}: ${c.score}/10`),
					...facts.filter((f) => !f.ok).map((f) => `Failed check: ${f.label} (${f.detail})`)
				].join('\n'),
				lead_type: 'lead_magnet_website_rater',
				lead_score: lead.points,
				lead_tier: lead.tier,
				lead_source: source || 'direct'
			});
			sent = true;
		} catch {
			leadError = 'That did not send. Message us on WhatsApp instead.';
		} finally {
			sending = false;
		}
	}

	function openReport() {
		if (!review) return;
		track('website_rater_share_report', { url: reviewedUrl, score: review.overallScore });
		goto(buildShareUrl(reportFromWebsiteRater(review, reviewedUrl)));
	}

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(window.location.href);
			copied = true;
		} catch {}
	}

	onMount(() => {
		const shared = page.url.searchParams.get('url');
		if (shared) {
			url = shared;
			rate();
		}
	});
</script>

<SEOMeta
	data={{
		title: 'Free Website Rater: Score Your Website With AI | RyderTech',
		description:
			'Rate your website free. Get a score out of 10 for design, ease of use, speed, accessibility and SEO, plus the fixes to do first. No signup.',
		canonical: 'https://www.rydertech.ng/labs/website-rater'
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

<div class="brand rater">
	<header class="hero">
		<div class="wrap">
			<nav class="bar" aria-label="RyderTech">
				<a class="logo" href="/">RYDER<span>TECH</span></a>
				<a href="/labs">All tools</a>
				<a href="/services">Services</a>
				<a class="wide" href="/blog">Blog</a>
				<a href="/contact">Contact</a>
			</nav>

			{#if !review}
				<div class="split">
					<div>
						<h1>
							<span class="row"><span style="--d: 0">How good is</span></span>
							<span class="row"><span style="--d: 1">your website?</span></span>
						</h1>
						<p class="lead">Get a score out of 10 and the fixes to do first. Free, no signup.</p>

						<form class="address" onsubmit={rate}>
							<label class="sr" for="site-url">Your website address</label>
							<input
								id="site-url"
								bind:value={url}
								type="text"
								inputmode="url"
								autocomplete="url"
								autocapitalize="none"
								spellcheck="false"
								placeholder="yourbusiness.com"
								aria-describedby={error ? 'rate-error' : undefined}
								aria-invalid={!!error}
								required
								disabled={loading}
							/>
							<button type="submit" disabled={loading}>{loading ? 'Rating…' : 'Rate my site'}</button>
						</form>
						<p class="status" role="status">
							{#if loading}
								{stages[Math.min(stages.length - 1, Math.floor(seconds / 4))]}. {seconds}s so far, usually under 40.
							{/if}
						</p>
						{#if error}<p class="problem" id="rate-error" role="alert">{error}</p>{/if}
					</div>

					<div class="sheet" class:scanning={loading} aria-hidden="true">
						<div class="chrome"><i></i><i></i><i></i><span>{url.trim() || 'yourbusiness.com'}</span></div>
						<div class="body">
							<div class="s-nav"><b></b><em></em><em></em><em></em></div>
							<div class="s-head"></div>
							<div class="s-head short"></div>
							<div class="s-btn"></div>
							<div class="s-pic"></div>
							<div class="s-cards"><div></div><div></div><div></div></div>
							{#each pins as pin, i}
								<span class="pin p{i}" style="--i: {i}">{pin}</span>
							{/each}
							<div class="beam"></div>
						</div>
					</div>
				</div>
			{:else}
				<div class="result">
					<div class="score {tone(review.overallScore)}">
						<strong>{shown}</strong><span>out of 10</span>
						<div class="meter" aria-hidden="true">
							{#each Array(10) as _, i}<i class:on={i < shown} style="--i: {i}"></i>{/each}
						</div>
					</div>
					<div>
						<h1 tabindex="-1" bind:this={resultsHeading}>{verdict(review.overallScore)}</h1>
						<p class="site">{host} scored {review.overallScore} out of 10</p>
						<p class="lead">{review.summary}</p>
						<p class="ctas">
							<a class="pill solid" href="#fix">See what to fix</a>
							<button type="button" class="pill ghost" onclick={reset}>Rate another site</button>
							<button type="button" class="pill ghost" onclick={copyLink}>{copied ? 'Link copied' : 'Copy link'}</button>
						</p>
					</div>
				</div>
			{/if}
		</div>
	</header>

	{#if review}
		<section class="wrap pad" aria-labelledby="scores-h">
			<h2 class="mega" id="scores-h">Weakest first</h2>
			<ul class="scores">
				{#each ranked as [key, c] (key)}
					<li class={tone(c.score)} use:reveal>
						<h3>{names[key]}</h3>
						<div class="track" aria-hidden="true"><i style="--w: {c.score * 10}%"></i></div>
						<b>{c.score}<small>/10</small></b>
						<p>{c.feedback}</p>
					</li>
				{/each}
			</ul>
		</section>

		<section class="wrap checks" aria-labelledby="checks-h">
			<h2 class="mega" id="checks-h" use:reveal>What we measured</h2>
			<p class="sub">{failed ? `${failed} of ${facts.length} checks need attention.` : `All ${facts.length} checks passed.`} These come from your page itself, not from the AI.</p>
			<ul>
				{#each [...facts].sort((a, b) => Number(a.ok) - Number(b.ok)) as f (f.label)}
					<li class:ok={f.ok}>
						<span class="mark">{f.ok ? 'Pass' : 'Fix'}</span>
						<strong>{f.label}</strong>
						<span>{f.detail}</span>
					</li>
				{/each}
			</ul>
		</section>

		<section class="wrap pad plan" id="fix" aria-labelledby="fix-h">
			<div>
				<h2 class="mega" id="fix-h">Fix these, in order</h2>
				<ol>
					{#each review.improvements as item}<li use:reveal>{item}</li>{/each}
				</ol>
			</div>
			<div class="keep">
				<h3>Keep doing this</h3>
				<ul>
					{#each review.strengths as item}<li>{item}</li>{/each}
				</ul>
				<button type="button" class="pill fill" onclick={openReport}>Open a shareable report</button>
			</div>
		</section>

		<section class="closer">
			<div class="wrap">
				<h2 use:reveal>Want us to fix it?</h2>
				<p>Send us your score. We build fast, search-ready websites for Nigerian businesses.</p>
				<div class="ctas">
					<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer" onclick={() => track('website_rater_whatsapp_click', { score: review?.overallScore ?? 0 })}>Send it on WhatsApp</a>
					<a class="pill ghost" href="/14?from=website-rater&url={encodeURIComponent(reviewedUrl)}&score={review.overallScore}" onclick={() => track('website_rater_bridge_click', { cta: 'start_14day_proof', url: reviewedUrl })}>Try a 14-day pilot</a>
				</div>
				{#if sent}
					<p class="sent" role="status">Sent. We will reply to {email}.</p>
				{:else}
					<form class="mail" onsubmit={askForPlan}>
						<label for="plan-email">Or get a fix plan by email</label>
						<div>
							<input id="plan-email" type="email" bind:value={email} placeholder="you@yourbusiness.com" autocomplete="email" required />
							<button type="submit" class="pill solid" disabled={sending}>{sending ? 'Sending…' : 'Ask for my plan'}</button>
						</div>
						<small>You will also get our occasional newsletter. Reply "stop" to leave it.</small>
					</form>
					{#if leadError}<p class="problem" role="alert">{leadError}</p>{/if}
				{/if}
			</div>
		</section>
	{:else}
		<section class="wrap pad how" aria-labelledby="how-h">
			<h2 class="mega" id="how-h" use:reveal>Two checks in one</h2>
			<div class="two">
				<div>
					<h3>Facts, measured</h3>
					<p>We open your page and test ten things that are either right or wrong.</p>
					<ul class="tags">
						{#each ['HTTPS', 'Page title', 'Search description', 'Phone screens', 'Main heading', 'Image descriptions', 'Share preview', 'Readable text', 'Server response', 'Page weight'] as t}
							<li>{t}</li>
						{/each}
					</ul>
				</div>
				<div>
					<h3>Judgment, from AI</h3>
					<p>Google Gemini reads your content and source with those results, scores five areas and puts the most valuable fix first.</p>
					<ul class="tags">
						{#each Object.values(names) as t}<li>{t}</li>{/each}
					</ul>
				</div>
			</div>
		</section>

		<section class="wrap faq" aria-labelledby="faq-h">
			<h2 class="mega" id="faq-h" use:reveal>Questions people ask</h2>
			{#each faqs as f}
				<details>
					<summary>{f.q}</summary>
					<p>{f.a}</p>
				</details>
			{/each}
		</section>
	{/if}

	<nav class="wrap more" aria-label="More free tools">
		<h2>More free tools</h2>
		<a href="/labs/cost-estimator">What would a new website cost?</a>
		<a href="/labs/revleak">What is a slow site losing you?</a>
		<a href="/labs/visibility">Can local customers find you?</a>
		<a href="/labs/aeo-readiness">Can AI search read your site?</a>
	</nav>
</div>

<style>
	.rater {
		--good: #2fd48a;
		--fair: #ffc54d;
		--poor: #ff6b6b;
	}
	.good {
		--tone: var(--good);
	}
	.fair {
		--tone: var(--fair);
	}
	.poor {
		--tone: var(--poor);
	}
	button,
	input {
		font: inherit;
	}
	button {
		cursor: pointer;
	}
	button:disabled {
		cursor: progress;
	}
	.pill.ghost {
		background: transparent;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.rater .hero {
		padding-block: 28px 88px;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 24px;
		margin-bottom: 72px;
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

	.split {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
		gap: 48px;
		align-items: center;
	}
	.rater h1 {
		font-size: clamp(min(52px, 13vw), 7vw, 100px);
	}
	.rater .split .lead {
		margin-top: 24px;
	}
	.address {
		display: flex;
		gap: 8px;
		max-width: 620px;
		margin-top: 36px;
		padding: 8px;
		background: #fff;
		border-radius: 999px;
		box-shadow: 0 18px 50px rgb(0 0 0 / 0.35);
	}
	.address:focus-within {
		outline: 3px solid #35c6e8;
		outline-offset: 3px;
	}
	.address input {
		flex: 1;
		min-width: 0;
		padding: 12px 8px 12px 22px;
		border: 0;
		outline: 0;
		background: transparent;
		box-shadow: none;
		color: #0e1533;
		font-size: 20px;
	}
	.address button {
		border: 0;
		border-radius: 999px;
		padding: 14px 28px;
		background: #35c6e8;
		color: #0e1533;
		font-weight: 700;
		white-space: nowrap;
	}
	.status {
		min-height: 1.6em;
		margin: 16px 0 0;
		color: #9fe6f7;
		font-variant-numeric: tabular-nums;
	}
	.problem {
		max-width: 56ch;
		margin: 0;
		padding: 12px 18px;
		border-radius: 14px;
		background: #fff;
		color: #a11212;
		font-weight: 600;
	}

	/* A sketch of a page being reviewed */
	.sheet {
		border-radius: 18px;
		background: #fff;
		overflow: hidden;
		rotate: 2deg;
		box-shadow: 0 30px 70px rgb(0 0 0 / 0.4);
		transition: rotate 0.5s;
	}
	.sheet.scanning {
		rotate: 0deg;
	}
	.chrome {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 12px 14px;
		background: #e6e8f4;
		color: #4a5275;
		font-size: 13px;
	}
	.chrome i {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: #b3b8d6;
	}
	.chrome span {
		margin-left: 8px;
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	.body {
		position: relative;
		display: grid;
		gap: 12px;
		padding: 22px;
	}
	.body div:not(.beam) {
		border-radius: 8px;
	}
	.s-nav {
		display: flex;
		gap: 10px;
		margin-bottom: 10px;
	}
	.s-nav b,
	.s-nav em {
		height: 9px;
		width: 34px;
		border-radius: 4px;
		background: #dfe2f1;
	}
	.s-nav b {
		width: 62px;
		margin-right: auto;
		background: #12206b;
	}
	.s-head {
		height: 24px;
		width: 85%;
		background: #12206b;
	}
	.s-head.short {
		width: 55%;
	}
	.s-btn {
		height: 28px;
		width: 110px;
		background: #35c6e8;
	}
	.s-pic {
		height: 108px;
		background: #dfe2f1;
	}
	.s-cards {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 10px;
	}
	.s-cards div {
		height: 62px;
		background: #eceefa;
	}
	.pin {
		position: absolute;
		padding: 5px 12px;
		border-radius: 999px;
		background: #0e1533;
		color: #fff;
		font-size: 13px;
		font-weight: 700;
		box-shadow: 0 6px 16px rgb(14 21 51 / 0.3);
		animation: pin 0.45s cubic-bezier(0.2, 1.8, 0.4, 1) calc(0.7s + var(--i) * 0.22s) both;
	}
	.p0 {
		top: 62px;
		right: 14px;
	}
	.p1 {
		top: 128px;
		left: 110px;
	}
	.p2 {
		top: 186px;
		right: 30px;
	}
	.p3 {
		top: 236px;
		left: 34px;
	}
	.p4 {
		bottom: 26px;
		right: 22px;
	}
	.beam {
		position: absolute;
		inset: 0 0 auto;
		height: 70px;
		background: linear-gradient(transparent, rgb(53 198 232 / 0.45));
		border-bottom: 3px solid #35c6e8;
		opacity: 0;
		pointer-events: none;
	}
	.scanning .beam {
		animation: scan 1.8s ease-in-out infinite alternate;
	}
	.scanning .pin {
		animation: blink 1.8s ease-in-out calc(var(--i) * 0.3s) infinite both;
	}

	/* Result */
	.result {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 64px;
		align-items: center;
	}
	.score {
		text-align: center;
	}
	.score strong {
		display: block;
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: clamp(160px, 22vw, 300px);
		font-weight: 800;
		font-stretch: 75%;
		line-height: 0.82;
		color: var(--tone);
		font-variant-numeric: tabular-nums;
	}
	.score span {
		display: block;
		margin-top: 8px;
		color: #d9def7;
		font-weight: 600;
	}
	.meter {
		display: flex;
		gap: 5px;
		justify-content: center;
		margin-top: 18px;
	}
	.meter i {
		width: 18px;
		height: 34px;
		border-radius: 5px;
		background: rgb(255 255 255 / 0.16);
		transition: background 0.2s;
	}
	.meter i.on {
		background: var(--tone);
	}
	.result h1 {
		font-size: clamp(44px, 5.4vw, 76px);
		line-height: 1;
		outline: none;
	}
	.site {
		margin: 16px 0 0;
		color: #9fe6f7;
		font-weight: 700;
		overflow-wrap: anywhere;
	}
	.result .lead {
		margin-block: 12px 28px;
	}

	.scores {
		margin-top: 40px !important;
		display: grid;
		gap: 14px;
	}
	.scores li {
		display: grid;
		grid-template-columns: 190px minmax(0, 1fr) 80px;
		gap: 8px 24px;
		align-items: center;
		padding: 24px 28px;
		border-radius: 20px;
		background: #fff;
	}
	.scores h3 {
		margin: 0;
		font-size: 26px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.track {
		height: 18px;
		border-radius: 999px;
		background: #eceefa;
		overflow: hidden;
	}
	.track i {
		display: block;
		height: 100%;
		width: var(--w);
		border-radius: inherit;
		background: var(--tone);
		transition: width 1s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s;
	}
	.scores li:global(.pre:not(.in)) .track i {
		width: 0;
	}
	.scores b {
		justify-self: end;
		font-size: 34px;
		font-weight: 800;
		line-height: 1;
	}
	.scores small {
		font-size: 15px;
		color: #6a7194;
	}
	.scores p {
		grid-column: 2 / -1;
		margin: 0;
		color: #4a5275;
	}

	.checks > ul {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 40px;
	}
	.checks li {
		display: grid;
		grid-template-columns: 56px minmax(0, 1fr);
		gap: 2px 14px;
		padding-block: 18px;
		border-top: 1px solid #d5d9ec;
	}
	.checks li > span:last-child {
		grid-column: 2;
		color: #4a5275;
		font-size: 15px;
	}
	.mark {
		grid-row: span 2;
		align-self: start;
		justify-self: start;
		padding: 3px 12px;
		border-radius: 999px;
		background: #ffe0e0;
		color: #9b1111;
		font-size: 13px;
		font-weight: 700;
	}
	.ok .mark {
		background: #d9f6e8;
		color: #0b6b43;
	}

	.plan {
		display: grid;
		grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
		gap: 64px;
		align-items: start;
	}
	.plan .mega {
		font-size: clamp(40px, 5vw, 68px);
	}
	.plan ol {
		counter-reset: fix;
		margin-top: 32px !important;
	}
	.plan ol li {
		counter-increment: fix;
		display: flex;
		gap: 22px;
		padding-block: 22px;
		border-top: 2px solid #12206b;
		font-size: 19px;
	}
	.plan ol li::before {
		content: counter(fix);
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: 54px;
		font-weight: 800;
		font-stretch: 75%;
		line-height: 0.9;
		color: #12206b;
		min-width: 34px;
	}
	.plan ol li:global(.pre) {
		opacity: 0;
		transform: translateX(-24px);
	}
	.plan ol li:global(.pre.in) {
		opacity: 1;
		transform: none;
		transition: 0.5s;
	}
	.keep {
		padding: 32px;
		border-radius: 24px;
		background: #fff;
	}
	.keep h3 {
		margin: 0 0 16px;
		font-size: 30px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.keep li {
		padding-block: 12px;
		border-top: 1px solid #e3e6f3;
	}
	.keep .pill {
		margin-top: 20px;
	}

	.mail {
		margin-top: 44px;
		max-width: 560px;
	}
	.mail label {
		font-weight: 700;
	}
	.mail div {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-block: 10px 8px;
	}
	.mail input {
		flex: 1 1 240px;
		min-width: 0;
		padding: 12px 20px;
		border: 2px solid #8c9be0;
		border-radius: 999px;
		background: #fff;
		color: #0e1533;
	}
	.mail small {
		color: #b9c1ee;
	}
	.sent {
		margin-top: 36px;
		font-weight: 700;
	}

	.two {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
		margin-top: 40px;
	}
	.two > div {
		padding: 36px;
		border-radius: 24px;
		background: #fff;
	}
	.two > div:last-child {
		background: #12206b;
		color: #fff;
	}
	.two h3 {
		margin: 0 0 10px;
		font-size: 34px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 24px !important;
	}
	.tags li {
		padding: 7px 14px;
		border-radius: 999px;
		border: 1px solid currentColor;
		font-size: 14px;
		font-weight: 600;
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

	.more {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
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

	@keyframes pin {
		from {
			opacity: 0;
			transform: scale(0.4);
		}
	}
	@keyframes blink {
		0%,
		100% {
			opacity: 0.25;
		}
		50% {
			opacity: 1;
		}
	}
	@keyframes scan {
		from {
			opacity: 1;
			transform: translateY(-40px);
		}
		to {
			opacity: 1;
			transform: translateY(300px);
		}
	}

	@media (max-width: 900px) {
		.split,
		.result,
		.plan,
		.two,
		.checks > ul {
			grid-template-columns: minmax(0, 1fr);
		}
		.result {
			gap: 40px;
		}
		.sheet {
			max-width: 420px;
			width: 100%;
			justify-self: center;
		}
	}
	@media (max-width: 640px) {
		.bar {
			gap: 14px;
			font-size: 14px;
			margin-bottom: 44px;
		}
		.bar .wide {
			display: none;
		}
		.logo {
			font-size: 18px;
		}
		.address {
			flex-direction: column;
			border-radius: 22px;
		}
		.address input {
			padding-inline: 14px;
		}
		.scores li {
			grid-template-columns: minmax(0, 1fr) auto;
			padding: 20px;
		}
		.track {
			grid-column: 1 / -1;
			grid-row: 2;
		}
		.scores p {
			grid-column: 1 / -1;
		}
		.meter i {
			width: 14px;
		}
	}
</style>
