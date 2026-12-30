<script lang="ts">
	import '$lib/styles/brand.css';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const report = $derived(data.report);

	// Links are chosen from this list, never taken from the URL payload.
	const TOOLS: Record<string, [name: string, path: string]> = {
		revleak: ['Revenue Leak Auditor', 'revleak'],
		'event-risk': ['Event Access Risk Scanner', 'event-access-risk'],
		'ops-drain': ['Ops Drain Audit', 'ops-drain'],
		'agentic-cost': ['Agentic Workflow Cost Calculator', 'agentic-workflow-cost'],
		visibility: ['Local Visibility Audit', 'visibility'],
		aeo: ['AI Search Readiness Audit', 'aeo-readiness'],
		clausescan: ['ClauseScan', 'clausescan'],
		'gateway-calc': ['Payment Gateway Fee Calculator', 'gateway-calc'],
		'gpt6-checker': ['GPT-6 Readiness Checker', 'gpt-6-checker'],
		'headline-studio': ['AI Headline Studio', 'headline-studio'],
		'content-repurposer': ['AI Content Repurposer', 'content-repurposer'],
		'q-day-readiness': ['Q-Day Readiness Audit', 'q-day-readiness'],
		'website-rater': ['Website Rater', 'website-rater'],
		'property-chatbot': ['Property Chatbot', 'property-chatbot'],
		'automation-readiness': ['Automation Readiness Diagnostic', 'automation-readiness']
	};
	const known = $derived(report && Object.hasOwn(TOOLS, report.tool) ? report.tool : '');
	const toolName = $derived(known ? TOOLS[known][0] : '');
	const toolPath = $derived(known ? `/labs/${TOOLS[known][1]}` : '/labs');
	const contact = $derived(known ? `/contact?tool=${known}` : '/contact');
	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(
			toolName
				? `Hello RyderTech, I have a report from your ${toolName} and want to talk about it.`
				: 'Hello RyderTech, I want to talk about a report from your free tools.'
		)}`
	);

	// Scores such as "72/100 (High)" get a scale; other figures do not.
	const score = $derived.by(() => {
		const m = report?.heroValue.match(/^(\d+(?:\.\d+)?)\/(100|10)(?!\d)\s*(.*)$/);
		return m && Number(m[1]) <= Number(m[2]) ? { n: m[1], of: m[2], rest: m[3] } : null;
	});

	let copyState = $state('');
	async function copyLink() {
		try {
			await navigator.clipboard.writeText(location.href);
			copyState = 'Link copied';
		} catch {
			copyState = 'Could not copy. Copy the address from your browser instead.';
		}
	}
</script>

<svelte:head>
	<title>Audit Report · RyderTech</title>
	<meta name="robots" content="noindex" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="brand share">
	<div class="band">
		<div class="wrap">
			<nav class="bar" aria-label="RyderTech">
				<a class="logo" href="/">RYDER<span>TECH</span></a>
				<a href="/labs">All tools</a>
				<a class="wide" href="/services">Services</a>
				<a href="/contact">Contact</a>
			</nav>
		</div>
	</div>

	<div class="wrap page">
		{#if report}
			<article class="sheet">
				<header class="masthead">
					<p class="from"><b>RyderTech</b>{toolName ? ` · ${toolName}` : ' · Free tools'}</p>
					{#if report.generatedAt}
						<p><time datetime={report.generatedAt}>{report.generatedAt}</time></p>
					{/if}
				</header>

				<h1>{report.title}</h1>

				{#if report.heroValue}
					<section class="figure {report.heroTone}" aria-label="Headline figure">
						{#if report.heroLabel}<p class="label">{report.heroLabel}</p>{/if}
						{#if score}
							<p class="big">{score.n}<small>/{score.of}</small></p>
							{#if score.rest}<p class="rest">{score.rest}</p>{/if}
							<div class="scale" aria-hidden="true">
								<i style="width: {(Number(score.n) / Number(score.of)) * 100}%"></i>
							</div>
						{:else}
							<p class="big" class:long={report.heroValue.length > 9}>{report.heroValue}</p>
						{/if}
					</section>
				{/if}

				{#if report.verdict}<p class="verdict">{report.verdict}</p>{/if}

				<p class="estimate">
					<b>A self-reported estimate.</b> These figures come from a free tool and the information
					someone entered into it. They travel inside this link, which anyone can edit, and RyderTech
					has not verified them.
				</p>

				{#if report.rows.length}
					<section aria-labelledby="numbers-h">
						<h2 id="numbers-h">The breakdown</h2>
						<dl>
							{#each report.rows as row}
								<div>
									<dt>{row.label}</dt>
									<dd class={row.tone}>{row.value}</dd>
								</div>
							{/each}
						</dl>
					</section>
				{/if}

				{#if report.recommendations.length}
					<section aria-labelledby="next-h">
						<h2 id="next-h">Suggested next steps</h2>
						<ol class="steps">
							{#each report.recommendations as rec}
								<li>{rec}</li>
							{/each}
						</ol>
					</section>
				{/if}

				<p class="signoff">RyderTech · rydertech.ng{toolPath}</p>
			</article>

			<div class="actions">
				<button type="button" class="pill fill" onclick={copyLink}>Copy share link</button>
				<button type="button" class="pill outline" onclick={() => window.print()}>Print or save PDF</button>
				<a class="pill outline" href={toolPath}>{known ? 'Run your own' : 'See the free tools'}</a>
				<p role="status">{copyState}</p>
			</div>
		{:else}
			<div class="sheet">
				<h1>Report not found</h1>
				<p class="verdict">
					This report link is incomplete or damaged. Ask the sender to copy the whole link again, or
					run a free tool yourself.
				</p>
				<div class="ctas"><a class="pill fill" href="/labs">See the free tools</a></div>
			</div>
		{/if}
	</div>

	<section class="closer">
		<div class="wrap">
			<h2>Want to talk it through?</h2>
			<p>Send RyderTech a message about what the report says and what you want to change.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href={contact}>Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.band { background: #12206b; color: #fff; padding-block: 28px 128px; }
	.bar { display: flex; align-items: center; gap: 24px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }

	.share .page { max-width: 880px; margin-top: -88px; padding-bottom: 72px; }
	.sheet { padding: 56px; border-radius: 8px; background: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.16); overflow-wrap: anywhere; }
	.masthead { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; padding-bottom: 14px; border-bottom: 3px solid #12206b; font-size: 14px; color: #4a5275; }
	.masthead p { margin: 0; }
	.masthead b { color: #12206b; }
	.share h1 { margin: 28px 0 0; font-size: clamp(36px, 7vw, 64px); line-height: 1.02; }
	h2 { margin: 40px 0 8px; font-size: 26px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }

	.figure { margin-top: 28px; padding: 28px 32px; border-radius: 16px; background: #12206b; color: #fff; }
	.figure p { margin: 0; }
	.label { font-size: 18px; color: #d9def7; }
	.big { font-family: 'Bricolage Grotesque', 'Display Fallback', system-ui, sans-serif; font-size: clamp(64px, 14vw, 128px); font-weight: 800; font-stretch: 80%; line-height: 1; }
	.big.long { font-size: clamp(40px, 9vw, 80px); line-height: 1.1; }
	.big small { font-size: 0.3em; color: #d9def7; }
	.rest { font-size: 20px; font-weight: 700; }
	.figure.bad { background: #8c1a09; }
	.figure.good { background: #125233; }
	.figure.bad :is(.label, small), .figure.good :is(.label, small) { color: #fff; }
	.scale { height: 10px; margin-top: 16px; border-radius: 999px; background: rgb(255 255 255 / 0.25); overflow: hidden; }
	.scale i { display: block; height: 100%; background: #ffe45c; transform-origin: left; animation: fill 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both; }

	.verdict { margin: 24px 0 0; font-size: 22px; line-height: 1.45; }
	.estimate { margin: 20px 0 0; padding: 14px 18px; border-left: 4px solid #d4af37; background: #fbf7e8; font-size: 15px; }

	dl { margin: 0; }
	dl > div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 16px; padding-block: 14px; border-top: 1px solid #e3e6f3; }
	dt { color: #4a5275; }
	dd { margin: 0; text-align: right; font-weight: 700; font-size: 18px; }
	dd.good { color: #17663a; }
	dd.bad { color: #a3200d; }

	.steps { counter-reset: s; }
	.share .steps li { counter-increment: s; position: relative; padding: 14px 0 14px 44px; border-top: 1px solid #e3e6f3; }
	.steps li::before { content: counter(s); position: absolute; left: 0; font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif; font-size: 24px; font-weight: 800; line-height: 1.15; color: #12206b; }
	.signoff { margin: 32px 0 0; padding-top: 14px; border-top: 3px solid #12206b; font-size: 14px; color: #4a5275; }

	.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
	.actions p { flex-basis: 100%; margin: 0; font-weight: 600; }
	button.pill { font: inherit; font-weight: 700; cursor: pointer; }
	.outline { border-color: #12206b; background: #fff; color: #12206b; }
	.sheet .ctas { margin-top: 24px; }
	.share .closer h2 { margin-top: 0; font-size: clamp(44px, 7vw, 88px); }
	.share .closer .ghost { background: transparent; }

	@keyframes fill {
		from { transform: scaleX(0); }
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.share .wrap { padding-inline: 16px; }
		.sheet { padding: 24px 20px; }
		.figure { padding: 22px 20px; }
		.verdict { font-size: 19px; }
		dl > div { grid-template-columns: minmax(0, 1fr); gap: 2px; }
		dd { text-align: left; }
		.actions .pill, .share .closer .pill { flex: 1 1 100%; text-align: center; }
	}

	/* Print only the report itself. Scoped with :has so other pages are unaffected. */
	@media print {
		@page { margin: 12mm; }
		:global(body:has(.share)) { background: #fff; }
		:global(main:has(.share) ~ footer),
		:global(main:has(.share) > :not(.share)),
		.band, .closer, .actions { display: none; }
		.share { background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
		.share .page { max-width: none; margin: 0; padding: 0; }
		.sheet { padding: 0; box-shadow: none; }
		.share h1 { font-size: 36px; margin-top: 16px; }
		h2 { margin-top: 20px; break-after: avoid; }
		.figure { margin-top: 16px; padding: 16px 20px; }
		.big { font-size: 64px; }
		.big.long { font-size: 48px; }
		.verdict { margin-top: 14px; font-size: 16px; }
		dl > div { padding-block: 7px; break-inside: avoid; }
		.share .steps li { padding-block: 7px; break-inside: avoid; }
		.scale i { animation: none; }
	}
</style>
