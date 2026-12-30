<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	interface FAQItem {
		question: string;
		answer: string;
	}

	const faqs: FAQItem[] = [
		{
			question: 'What exactly do I get in 14 days?',
			answer: 'A working, deployable slice of your product - one core user flow (e.g., lead capture → nurture → booking, or checkout → webhook → dashboard). Running in your repo, on your infrastructure, with a live demo at day 14.'
		},
		{
			question: 'What happens after the 14-day pilot?',
			answer: 'Three paths: (1) Pilot hits the mark → we scope the full build with the pilot cost credited. (2) Needs iteration → we extend by 7 days at no extra cost. (3) Not a fit → you keep the code, the repo, and the handover pack. No further obligation.'
		},
		{
			question: 'Do I need to commit to a full project upfront?',
			answer: 'No. The pilot is a standalone engagement. You only decide on the full build after seeing the working demo. The pilot fee (₦150k–₦400k) is credited 100% toward the full project if you proceed.'
		},
		{
			question: 'Who owns the code and credentials?',
			answer: 'You. From commit #1 the GitHub repo is in your account. All cloud credentials (Supabase, Vercel, Paystack, etc.) are provisioned in your name. We push to your repo; you can revoke our access anytime.'
		},
		{
			question: "What if the demo isn't ready at day 14?",
			answer: "The milestone isn't billed. We either extend (7 days, no charge) or you walk away with zero cost. We only invoice when the agreed scope is demonstrably working in your environment."
		},
		{
			question: 'What stacks do you support?',
			answer: 'Our default: SvelteKit 5 + Tailwind + Supabase (PostgreSQL + Auth + Realtime) + Vercel. We also work in Next.js, Node/FastAPI, and Flutter. If your stack differs, we\'ll flag it in the scoping call.'
		},
		{
			question: 'How do you define scope for the pilot?',
			answer: 'We agree on exactly ONE user journey with 3–5 acceptance criteria before day 1. Example: "Anonymous visitor → fills form → receives personalized email → sees dashboard with their data." No vague "build an MVP" - a testable slice.'
		}
	];

	const faqJson = JSON.stringify(
		{
			'@context': 'https://schema.org',
			'@type': 'FAQPage',
			mainEntity: faqs.map((item) => ({
				'@type': 'Question',
				name: item.question,
				acceptedAnswer: { '@type': 'Answer', text: item.answer }
			}))
		},
		null,
		2
	).replace(/</g, '\\u003c');

	// Day ranges drive both the hero calendar and the timeline below.
	const phases = [
		{ key: 'setup', from: 1, to: 2, when: 'Days 1–2', short: 'Setup', title: 'Repo and infra setup', description: 'We create the repo in your GitHub, provision Supabase/Vercel in your account, scaffold the stack.' },
		{ key: 'build', from: 3, to: 13, when: 'Days 3–13', short: 'Build', title: 'Build and daily syncs', description: 'We build the agreed flow. You get a daily 2-min Loom + commit log. No black box - you see progress in real time.' },
		{ key: 'demo', from: 14, to: 14, when: 'Day 14', short: 'Demo', title: 'Demo and handover', description: 'Live demo against acceptance criteria. You get: working code, handover pack (arch, runbook, env map), credentials. Invoice only if it passes.' }
	];
	const days = phases.flatMap((p) => Array.from({ length: p.to - p.from + 1 }, (_, i) => ({ n: p.from + i, key: p.key })));

	const deliverables = [
		{ title: 'Working code', description: 'One complete user flow - typed, tested, deployed. Not a prototype. Runs on your Vercel, reads/writes your Supabase.', items: ['Feature branch + PR in your repo', 'TypeScript + Zod validation', 'Unit + integration tests', 'Deployed to your Vercel preview'] },
		{ title: 'Handover pack', description: 'Everything another developer needs to take over. No hostage-taking. No "only the original dev understands this."', items: ['Architecture diagram (Mermaid)', 'Runbook: deploy, rollback, scale', 'Environment variable map', 'Supabase schema + RLS policies', 'API contracts (OpenAPI)'] },
		{ title: 'Full ownership', description: 'Your repo. Your credentials. Your data. You can fire us on day 15 and hand to any dev team.', items: ['GitHub repo in your org', 'Supabase project in your account', 'Vercel project in your account', 'All API keys provisioned in your name', 'Zero vendor lock-in'] }
	];

	const tiers = [
		{ name: 'Focused', price: '₦150k', description: 'One simple flow, 3–4 screens, single integration', features: ['Lead capture → email → dashboard', 'Checkout → webhook → order view', 'Form → PDF → email delivery', 'Auth + 1 protected route'], featured: false },
		{ name: 'Standard', price: '₦275k', description: 'Core product loop with 2–3 integrations', features: ['Multi-step onboarding flow', 'Paystack/Flutterwave + webhook', 'Email/SMS notifications', 'Admin dashboard + basic RBAC', 'Supabase RLS + storage'], featured: true },
		{ name: 'Advanced', price: '₦400k', description: 'Complex workflow with external APIs & background jobs', features: ['WhatsApp Business API integration', 'n8n workflow automation', 'Scheduled jobs + cron', 'Multi-tenant data isolation', 'Audit logging + export'], featured: false }
	];
</script>


<SEOMeta
	data={{
		title: '14-Day Proof - RyderTech',
		description: 'Fixed-scope paid pilot: we build a working slice of your product in your repo in 14 days. Demo at day 14 or the milestone isn\'t billed. ₦150k–₦400k credited toward full build.',
		canonical: 'https://www.rydertech.ng/14'
	}}
/>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
	{@html `<script type="application/ld+json">${faqJson}</script>`}
</svelte:head>

<div class="brand pilot">
	<div class="hero">
		<section class="wrap">
			<h1>
				<span class="row"><span style="--d: 0">A working slice</span></span>
				<span class="row"><span style="--d: 1">of your product</span></span>
				<span class="row"><span style="--d: 2">in 14 days</span></span>
			</h1>
			<div class="intro">
				<p class="lead">
					We build one core user flow, running in your repo, on your infra, with a demo at day 14. No vague proposals and no
					upfront commitment to a full project. If it's not working, you don't pay.
				</p>
				<div>
					<p class="ctas">
						<a class="pill solid" href="/contact">Start my 14-day proof</a>
						<a class="pill ghost" href="/proof">See our live systems first</a>
					</p>
					<ul class="facts">
						<li>Fixed scope</li>
						<li>Demo at day 14 or no bill</li>
						<li>Your repo from commit #1</li>
						<li>Your credentials</li>
						<li>₦150k–₦400k credited</li>
					</ul>
				</div>
			</div>

			<div class="calendar">
				<ol class="days" aria-hidden="true">
					{#each days as day (day.n)}
						<li class={day.key} style="--i: {day.n}">{day.n}</li>
					{/each}
				</ol>
				<ul class="legend" aria-label="The 14 days">
					{#each phases as phase (phase.key)}
						<li><i class={phase.key} aria-hidden="true"></i>{phase.when}: {phase.short}</li>
					{/each}
				</ul>
			</div>
		</section>
	</div>

	<section class="wrap pad">
		<h2 class="mega" use:reveal>How the 14-day proof works</h2>
		<p class="sub">Four steps, zero surprises. You approve scope before we write a line of code.</p>
		<ol class="timeline">
			<li class="scope" use:reveal>
				<p class="when">Before day 1</p>
				<div>
					<h3>Scope call, 30 minutes</h3>
					<p>We agree on exactly ONE user journey with 3–5 testable acceptance criteria. Fixed price. Fixed timeline.</p>
				</div>
			</li>
			{#each phases as phase (phase.key)}
				<li class={phase.key} use:reveal>
					<p class="when">{phase.when}</p>
					<div>
						<h3>{phase.title}</h3>
						<p>{phase.description}</p>
					</div>
				</li>
			{/each}
		</ol>
	</section>

	<section class="get">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>What you walk away with</h2>
			<p class="sub">Whether or not you continue, the pilot delivers a complete, auditable asset.</p>
			{#each deliverables as d (d.title)}
				<div class="row-get">
					<h3>{d.title}</h3>
					<p>{d.description}</p>
					<ul>
						{#each d.items as item (item)}<li>{item}</li>{/each}
					</ul>
				</div>
			{/each}
		</div>
	</section>

	<section class="wrap pad">
		<h2 class="mega" use:reveal>Simple, transparent pricing</h2>
		<p class="sub">Pilot fee credited 100% toward full build if you proceed. No hidden costs.</p>
		<div class="tiers">
			{#each tiers as tier (tier.name)}
				<div class="tier" class:featured={tier.featured}>
					<h3>{tier.name}{#if tier.featured}<span>Most popular</span>{/if}</h3>
					<p class="price">{tier.price}</p>
					<p class="small">One-time, credited to full build</p>
					<p class="what">{tier.description}</p>
					<ul>
						{#each tier.features as feature (feature)}<li>{feature}</li>{/each}
					</ul>
					<a class="pill {tier.featured ? 'solid' : 'fill'}" href="/contact">Start {tier.name} pilot</a>
				</div>
			{/each}
		</div>
		<div class="unsure">
			<p>Not sure which tier? The scoping call (free) will tell us exactly.</p>
			<a class="pill outline" href="/contact">Book free scoping call</a>
		</div>
	</section>

	<section class="questions">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>Questions?</h2>
			<div id="faq">
				{#each faqs as faq (faq.question)}
					<details>
						<summary>{faq.question}</summary>
						<p>{faq.answer}</p>
					</details>
				{/each}
			</div>
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Ready to prove it?</h2>
			<p>
				Book a 30-minute scoping call. We'll define the pilot scope, agree acceptance criteria, and set the day-1 start date.
				No pressure, just clarity.
			</p>
			<div class="ctas">
				<a class="pill solid" href="/contact">Start my 14-day proof</a>
				<a class="pill ghost" href="/proof">See our live systems</a>
			</div>
		</div>
	</section>
</div>

<style>
	.hero h1 {
		font-size: clamp(44px, 9vw, 112px);
	}
	.intro {
		display: grid;
		gap: 24px 48px;
		margin-top: 32px;
	}
	.intro > * {
		min-width: 0;
	}
	.lead {
		margin: 0;
	}
	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
		margin-top: 20px !important;
		font-size: 14px;
		color: #d9def7;
	}
	.facts li::before {
		content: '✓ ';
		color: #35c6e8;
	}
	@media (min-width: 900px) {
		.intro {
			grid-template-columns: 1fr 1fr;
		}
	}

	/* The 14 days, coloured by phase */
	.calendar {
		margin-top: 56px;
	}
	.days {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: 6px;
	}
	.days li {
		display: flex;
		align-items: flex-end;
		min-height: 56px;
		padding: 6px 8px;
		border-radius: 10px;
		font-weight: 800;
		font-size: 15px;
		animation: tick 0.5s cubic-bezier(0.2, 1.5, 0.4, 1) calc(var(--i) * 70ms + 300ms) both;
	}
	@media (min-width: 760px) {
		.days {
			grid-template-columns: repeat(14, minmax(0, 1fr));
		}
		.days li {
			min-height: 112px;
		}
	}
	.setup {
		--c: #35c6e8;
	}
	.build {
		--c: #fff;
	}
	.demo {
		--c: #f2b92c;
	}
	.days li,
	.legend i {
		background: var(--c);
		color: #0e1533;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 24px;
		margin-top: 16px !important;
		font-weight: 600;
		font-size: 14px;
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.legend i {
		width: 14px;
		height: 14px;
		border-radius: 4px;
	}

	/* Timeline */
	.timeline > li {
		display: grid;
		gap: 8px 32px;
		padding: 0 0 48px 28px;
		border-left: 4px solid #c3c9e4;
		position: relative;
	}
	.timeline > li:last-child {
		padding-bottom: 0;
	}
	.timeline > li::before {
		content: '';
		position: absolute;
		left: -12px;
		top: 6px;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: #12206b;
	}
	.timeline > li.demo::before {
		background: #f2b92c;
	}
	.timeline > li:global(.pre) > div,
	.timeline > li:global(.pre) .when {
		opacity: 0;
		transform: translateX(-16px);
	}
	.timeline > li:global(.pre.in) > div,
	.timeline > li:global(.pre.in) .when {
		opacity: 1;
		transform: none;
		transition:
			opacity 0.5s,
			transform 0.5s;
	}
	.timeline .when {
		margin: 0;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(32px, 4vw, 52px);
		line-height: 1;
		color: #3142a0;
	}
	.timeline h3 {
		margin: 0 0 8px;
		font-size: 26px;
		font-weight: 800;
		font-stretch: 85%;
		line-height: 1.15;
	}
	.timeline div p {
		margin: 0;
		max-width: 60ch;
		font-size: 18px;
		color: #4a5275;
	}
	@media (min-width: 760px) {
		.timeline > li {
			grid-template-columns: 260px minmax(0, 1fr);
		}
	}

	/* Deliverables */
	.get,
	.questions {
		background: #fff;
	}
	.row-get {
		display: grid;
		gap: 12px 40px;
		padding-block: 32px;
		border-top: 1px solid #c3c9e4;
	}
	.row-get h3 {
		margin: 0;
		font-size: 34px;
		font-weight: 800;
		font-stretch: 85%;
		line-height: 1.1;
	}
	.row-get p {
		margin: 0;
		color: #4a5275;
	}
	.row-get li {
		padding: 4px 0;
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	@media (min-width: 900px) {
		.row-get {
			grid-template-columns: 1fr 1.2fr 1.2fr;
		}
	}

	/* Pricing */
	.tiers {
		display: grid;
		border-top: 4px solid #12206b;
	}
	.tier {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 32px 24px;
		border-bottom: 1px solid #c3c9e4;
	}
	.tier.featured {
		background: #12206b;
		color: #fff;
	}
	.tier h3 {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		margin: 0;
		font-size: 24px;
		font-weight: 800;
	}
	.tier h3 span {
		padding: 4px 12px;
		border-radius: 999px;
		background: #f2b92c;
		color: #0e1533;
		font-family: 'Instrument Sans', sans-serif;
		font-size: 13px;
	}
	.price {
		margin: 12px 0 0;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(64px, 7vw, 96px);
		line-height: 1;
	}
	.small {
		margin: 4px 0 16px;
		font-size: 14px;
		opacity: 0.8;
	}
	.what {
		margin: 0 0 16px;
		font-weight: 700;
	}
	.tier ul {
		flex: 1;
		margin-bottom: 28px !important;
	}
	.tier li {
		padding: 8px 0;
		border-top: 1px solid rgb(140 155 224 / 0.4);
	}
	.tier .pill {
		text-align: center;
	}
	@media (min-width: 900px) {
		.tiers {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	.unsure {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		margin-top: 32px;
		font-size: 18px;
	}
	.unsure p {
		margin: 0;
	}
	.pill.outline {
		border-color: #12206b;
		color: #12206b;
	}

	/* FAQ */
	#faq {
		margin-top: 48px;
		max-width: 820px;
		border-bottom: 1px solid #c3c9e4;
	}
	details {
		border-top: 1px solid #c3c9e4;
	}
	summary {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 20px 0;
		cursor: pointer;
		list-style: none;
		font-size: 20px;
		font-weight: 700;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary::after {
		content: '+';
		transition: transform 0.25s;
	}
	details[open] summary::after {
		transform: rotate(45deg);
	}
	details p {
		margin: 0 0 24px;
		max-width: 68ch;
		color: #4a5275;
	}

	@keyframes tick {
		from {
			opacity: 0;
			transform: translateY(-24px);
		}
	}
</style>
