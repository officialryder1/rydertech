<script lang="ts">
	import { onMount } from 'svelte';
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	// Type definitions for our telemetry data
	interface NurtureStats {
		totalEnrolled: number;
		activeSequences: number;
		touchesSent30d: number;
		completed: number;
	}

	interface LabTool {
		name: string;
		path: string;
		category: string;
		status: 'live' | 'beta';
	}

	// Reactive state
	let nurtureStats = $state<NurtureStats | null>(null);
	let loading = $state(true);
	let error = $state<string | null>(null);
	let lastRefreshed = $state<string>('');

	// Static labs data (could be fetched from API in future)
	const LABS_CATALOG: LabTool[] = [
		{ name: 'Website Rater', path: '/labs/website-rater', category: 'Diagnostic', status: 'live' },
		{ name: 'Ops Drain Calculator', path: '/labs/ops-drain', category: 'Diagnostic', status: 'live' },
		{ name: 'RevLeak Auditor', path: '/labs/revleak', category: 'Diagnostic', status: 'live' },
		{ name: 'Event Access Risk Scanner', path: '/labs/event-access-risk', category: 'Diagnostic', status: 'live' },
		{ name: 'Local Visibility Audit', path: '/labs/visibility', category: 'Diagnostic', status: 'live' },
		{ name: 'AEO Readiness Checker', path: '/labs/aeo-readiness', category: 'Diagnostic', status: 'live' },
		{ name: 'ClauseScan', path: '/labs/clausescan', category: 'Diagnostic', status: 'live' },
		{ name: 'Gateway Fee Calculator', path: '/labs/gateway-calc', category: 'Calculator', status: 'live' },
		{ name: 'Agentic Workflow Cost', path: '/labs/agentic-workflow-cost', category: 'Calculator', status: 'live' },
		{ name: 'Cost Estimator', path: '/labs/cost-estimator', category: 'Calculator', status: 'live' },
		{ name: 'Q-Day Readiness', path: '/labs/q-day-readiness', category: 'Readiness', status: 'live' },
		{ name: 'GPT-6 Checker', path: '/labs/gpt-6-checker', category: 'Readiness', status: 'live' },
		{ name: 'Headline Studio', path: '/labs/headline-studio', category: 'Generator', status: 'live' },
		{ name: 'Content Repurposer', path: '/labs/content-repurposer', category: 'Generator', status: 'live' },
		{ name: 'Voice Agent', path: '/labs/voice-agent', category: 'Generator', status: 'beta' },
		{ name: 'Property Chatbot', path: '/labs/property-chatbot', category: 'Generator', status: 'beta' },
		{ name: 'Agent Templates', path: '/labs/agent-templates', category: 'Library', status: 'live' }
	];

	async function fetchNurtureStats() {
			try {
				const res = await fetch('/api/proof/nurture-stats');
				if (!res.ok) throw new Error('Failed to fetch nurture stats');
				const data = await res.json();
				if (data.success) {
					nurtureStats = data.data;
				}
			} catch (e) {
				console.error('Nurture stats fetch failed:', e);
				error = 'Please try again.';
			}
		}

	async function loadAllData() {
		loading = true;
		error = null;

		await fetchNurtureStats();

		lastRefreshed = new Date().toLocaleString();
		loading = false;
	}

	onMount(() => {
		loadAllData();
	});

	// Format helpers
	function formatNumber(n: number): string {
		if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
		return n.toString();
	}

	// Structured data must be injected via {@html} - expressions inside a bare
	// <script> tag in the template are NOT evaluated by Svelte (raw-text element),
	// which served literal "{JSON.stringify(...)}" to crawlers and broke JSON-LD parsing.
	const webpageJson = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		name: 'Proof - RyderTech',
		description:
			"See what RyderTech has built: 17 free Labs tools you can try, our lead follow-up system and how the pieces fit together.",
		url: 'https://www.rydertech.ng/proof',
		publisher: { '@type': 'Organization', name: 'RyderTech' }
	}).replace(/</g, '\\u003c');

	// Zeros mean the figures could not be read, so they are not shown.
	const stats = $derived(
		nurtureStats && nurtureStats.totalEnrolled > 0
			? [
					{ label: 'Total enrolled', value: nurtureStats.totalEnrolled, note: 'Leads captured across all Labs tools' },
					{ label: 'Active sequences', value: nurtureStats.activeSequences, note: 'Leads currently in 3-touch nurture' },
					{ label: 'Touches sent (30d)', value: nurtureStats.touchesSent30d, note: 'Emails delivered via Gmail MCP' },
					{ label: 'Completed sequences', value: nurtureStats.completed, note: 'Leads that received all 3 touches' }
				]
			: []
	);

	const steps = [
		{ title: 'Capture', text: 'Lead submits any Labs tool → auto-enrolled via Supabase service-role → assigned tool-specific sequence' },
		{ title: 'Nurture', text: '3-touch sequence: Day 0 (audit link), Day +2 (educational insight), Day +5 (soft CTA) - all personalized' },
		{ title: 'Track', text: 'Every send logged to nurture_send_log, state in nurture_state - idempotent, auditable, zero manual work' }
	];

	const systems = [
		{
			title: 'Email pipeline',
			text: 'Resend API (primary) → EmailJS (fallback) → Supabase audit write (service-role). Always-unlock rule: lead sees result before any network call.',
			details: ['Resend via /api/email (lazy init)', 'EmailJS client-side fallback', 'Supabase service-role write', 'newsletter_subscriptions / contact_submissions routing']
		},
		{
			title: 'Nurture state',
			text: 'Supabase nurture_state table (RLS: service-role only) + local .nurture-state.json backup. 3-touch sequences with TOUCH_OFFSETS: 0, 2, 5 days.',
			details: ['nurture_state table (email PK)', 'touches_sent int[] array', 'lead_score + lead_tier enrichment', 'Local JSON backup for resilience']
		},
		{
			title: 'Lead capture',
			text: 'Unified email.ts helper with Resend + EmailJS + Supabase. Vercel Analytics track() on intent. Admin dashboard reads service-role.',
			details: ['src/lib/email.ts unified helper', 'Vercel Analytics track() events', 'Admin dashboard (service-role)', 'RLS bypass via service-role']
		}
	];

	const categories = [...new Set(LABS_CATALOG.map((t) => t.category))];

	// The tool the hero switchboard is pointing at.
	let pointed = $state<LabTool>(LABS_CATALOG[0]);
</script>

<SEOMeta
	data={{
		title: "Proof - RyderTech",
		description: "See what RyderTech has built: 17 free Labs tools you can try, our lead follow-up system and how the pieces fit together.",
		canonical: "https://www.rydertech.ng/proof"
	}}
/>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
	{@html `<script type="application/ld+json">${webpageJson}</script>`}
</svelte:head>

<div class="brand proof">
	<div class="hero">
		<section class="wrap split">
			<div>
				<h1>
					<span class="row"><span style="--d: 0">We build</span> <span style="--d: 1">software</span></span>
					<span class="row"><span style="--d: 2">you can</span> <span style="--d: 3">audit</span></span>
				</h1>
				<p class="lead">
					Every agency claims capability. Few expose their own live systems. Here are ours: 17 tools you can try, how we follow up with leads, and how the pieces fit together.
				</p>
				<p class="ctas">
					<a class="pill solid" href="#tools">17 production tools</a>
					<a class="pill ghost" href="#nurture">How we follow up</a>
				</p>
			</div>

			<div class="board">
				<p class="board-title">One switch per tool. Press one and try it.</p>
				<ul>
					{#each LABS_CATALOG as tool, i (tool.path)}
						<li style="--i: {i}">
							<a
								href={tool.path}
								class:beta={tool.status === 'beta'}
								aria-label="{tool.name}, {tool.status}"
								onmouseenter={() => (pointed = tool)}
								onfocus={() => (pointed = tool)}
							>
								<i aria-hidden="true"></i>
							</a>
						</li>
					{/each}
				</ul>
				<p class="readout" aria-hidden="true">
					<strong>{pointed.name}</strong>
					<span>{pointed.category}, {pointed.status}</span>
				</p>
			</div>
		</section>
	</div>

	<section class="wrap pad" id="tools">
		<h2 class="mega" use:reveal>17 production Labs tools</h2>
		<p class="sub">Every tool below is live at www.rydertech.ng/labs/... with real engines, real lead capture and real nurture enrollment.</p>

		{#each categories as category (category)}
			<div class="group">
				<h3>{category}</h3>
				<ul>
					{#each LABS_CATALOG.filter((t) => t.category === category) as tool (tool.path)}
						<li>
							<a href={tool.path}>
								<span>{tool.name}</span>
								<small class:beta={tool.status === 'beta'}>{tool.status === 'live' ? 'Live' : 'Beta'}</small>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/each}

		<div class="stackline">
			<p>
				<strong>Built on the same stack we sell.</strong> SvelteKit 5 + Tailwind + Supabase + Vercel. Every tool shares the same email
				pipeline (Resend primary + EmailJS fallback), lead scoring, share URLs, and SEO meta.
			</p>
			<a class="pill fill" href="/labs">Explore all Labs</a>
		</div>
	</section>

	<section class="white" id="nurture">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>How we follow up</h2>
			<p class="sub">Our internal lead nurture pipeline: auto-enrollment, 3-touch sequences, Gmail MCP delivery, Supabase state tracking.</p>

			<div aria-live="polite">
				{#if stats.length}
					<dl class="stats">
						{#each stats as stat (stat.label)}
							<div>
								<dt>{stat.label}</dt>
								<dd class="num">{formatNumber(stat.value)}</dd>
								<dd>{stat.note}</dd>
							</div>
						{/each}
					</dl>
				{/if}
			</div>

			<ol class="steps">
				{#each steps as step, i (step.title)}
					<li>
						<h3>{i + 1}. {step.title}</h3>
						<p>{step.text}</p>
					</li>
				{/each}
			</ol>
		</div>
	</section>

	<section class="white">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>Architecture you can inspect</h2>
			<p class="sub">No black boxes. Every system on this page is built from components you can read, fork, or replace.</p>
			{#each systems as system (system.title)}
				<article class="system">
					<h3>{system.title}</h3>
					<p>{system.text}</p>
					<ul>
						{#each system.details as detail (detail)}<li><code>{detail}</code></li>{/each}
					</ul>
				</article>
			{/each}
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Want this running for your business?</h2>
			<p>
				We'll set up your lead capture → nurture → booking pipeline in 14 days. Fixed scope. Your repo. Your credentials. Demo at day
				14 or the milestone isn't billed.
			</p>
			<div class="ctas">
				<a class="pill solid" href="/14">Start 14-day proof</a>
				<a class="pill ghost" href="/labs">Try our tools first</a>
			</div>
		</div>
	</section>
</div>

<style>
	.split {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 48px;
		align-items: center;
	}
	@media (min-width: 960px) {
		.split {
			grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		}
	}
	.lead {
		margin: 28px 0;
	}

	/* The switchboard: one lamp per tool. */
	.board {
		padding: 20px;
		border: 2px solid #3142a0;
		border-radius: 20px;
		background: #0b1445;
	}
	.board p {
		margin: 0;
	}
	.board-title {
		font-weight: 700;
	}
	.board ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(52px, 1fr));
		gap: 8px;
		margin: 16px 0;
	}
	.board a {
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		border-radius: 10px;
		background: #1b2a7a;
		transition: transform 0.2s cubic-bezier(0.2, 1.8, 0.4, 1), background-color 0.2s;
	}
	.board a:hover,
	.board a:focus-visible {
		background: #3142a0;
		transform: translateY(-4px);
	}
	.board i {
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: #4ee08a;
		box-shadow: 0 0 14px #4ee08a;
		animation: on 0.4s ease-out calc(var(--i, 0) * 80ms + 400ms) both;
	}
	.board .beta i {
		background: #f2b92c;
		box-shadow: 0 0 14px #f2b92c;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 16px;
		padding-top: 14px;
		border-top: 1px solid #3142a0;
	}
	.readout span {
		color: #d9def7;
	}

	/* Tools, listed by kind */
	#tools,
	#nurture,
	.group {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 8px 32px;
		padding: 24px 0;
		border-top: 2px solid #12206b;
	}
	@media (min-width: 800px) {
		.group {
			grid-template-columns: 220px minmax(0, 1fr);
		}
	}
	.group h3 {
		margin: 0;
		font-size: 28px;
		font-weight: 800;
		font-stretch: 85%;
	}
	.group a {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 12px 8px;
		border-bottom: 1px solid #c3c9e4;
		font-weight: 600;
		font-size: 18px;
	}
	.group a:hover,
	.group a:focus-visible {
		background: #12206b;
		color: #fff;
	}
	.group small {
		align-self: center;
		padding: 2px 10px;
		border-radius: 999px;
		background: #d5f5e1;
		color: #0d5c2e;
		font-size: 13px;
	}
	.group small.beta {
		background: #fdecc0;
		color: #6b4a00;
	}
	.stackline {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px 32px;
		margin-top: 32px;
	}
	.stackline p {
		flex: 1 1 320px;
		max-width: 68ch;
		margin: 0;
	}

	.white {
		background: #fff;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
		gap: 32px;
		margin: 0;
	}
	.stats > div {
		display: flex;
		flex-direction: column;
		border-top: 4px solid #12206b;
		padding-top: 12px;
	}
	.stats dt {
		font-weight: 700;
	}
	.stats dd {
		margin: 0;
		color: #4a5275;
		font-size: 14px;
	}
	.stats .num {
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-size: 72px;
		line-height: 1.1;
		color: #12206b;
	}
	.steps {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
		gap: 24px 32px;
		margin-top: 56px !important;
	}
	.steps h3 {
		margin: 0 0 6px;
		font-size: 24px;
		font-weight: 800;
	}
	.steps p {
		margin: 0;
		color: #4a5275;
	}

	/* Deploy log */

	/* Architecture */
	.system {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 12px 32px;
		padding: 32px 0;
		border-top: 1px solid #c3c9e4;
	}
	@media (min-width: 960px) {
		.system {
			grid-template-columns: 220px minmax(0, 1fr) minmax(0, 1fr);
		}
	}
	.system h3 {
		margin: 0;
		font-size: 28px;
		line-height: 1.1;
		font-weight: 800;
		font-stretch: 85%;
	}
	.system p {
		margin: 0;
	}
	.system li {
		padding: 4px 0;
		overflow-wrap: anywhere;
	}
	.system code {
		font-size: 14px;
		color: #3142a0;
	}


	@keyframes blink {
		50% {
			opacity: 0.35;
		}
	}
	@keyframes on {
		from {
			opacity: 0;
			transform: scale(0.3);
		}
	}
</style>
