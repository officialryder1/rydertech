<script lang="ts">
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fly, scale } from 'svelte/transition';
	import NewsLetterModel from '$lib/components/NewsLetterModel.svelte';
	import { withAttribution } from '$lib/attribution';
	import { reveal, countUp, reducedMotion } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	let showNewsletter = $state(false);

	function handleNewsletterClose() {
		showNewsletter = false;
		localStorage.setItem("rydertech_newsletter_closed", "true");
		setTimeout(() => {
			localStorage.removeItem("rydertech_newsletter_closed");
		}, 7 * 24 * 60 * 60 * 1000);
	}

	async function handleNewsletterSubscribe(email: string) {
		// Same lead pipeline as the contact form: Resend notification +
		// Supabase newsletter_subscriptions row (nurture automation watches it).
		try {
			await fetch('/api/email', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					from_name: 'Newsletter Subscriber',
					from_email: email,
					message: 'Newsletter signup from the Labs popup',
					lead_type: 'lead_magnet_newsletter',
					lead_source: withAttribution('labs_newsletter_popup')
				})
			});
		} catch (err) {
			console.error('Newsletter subscription failed:', err);
		} finally {
			localStorage.setItem('rydertech_newsletter_subscribed', 'true');
		}
	}

	type ToolCard = {
		title: string;
		description: string;
		href: string;
		action: string;
		category: string;
		new?: boolean;
		comingSoon?: boolean;
	};

	const tools: ToolCard[] = [
		// Security & Compliance
		{
			title: "Q-Day Readiness Score",
			description: "Assess your post-quantum cryptography risk. Get a score, revenue-at-risk estimate, and migration plan.",
			href: "/labs/q-day-readiness",
			action: "Assess My Risk",
			category: "Security",
			new: true
		},
		{
			title: "Event Access Risk Scanner",
			description: "See how long your event gate backs up, how many guests slip in free, and what it costs - with a live QR demo.",
			href: "/labs/event-access-risk",
			action: "Scan My Risk",
			category: "Security"
		},
		{
			title: "ClauseScan - Contract Risk",
			description: "Paste a contract for an instant AI risk score and the worst clauses in plain English.",
			href: "/labs/clausescan",
			action: "Scan My Contract",
			category: "Legal AI"
		},
		// Revenue & Growth
		{
			title: "RevLeak Auditor",
			description: "Calculate how much revenue your slow website leaks every month from lost conversions.",
			href: "/labs/revleak",
			action: "Audit My Leak",
			category: "Revenue"
		},
		{
			title: "Local Visibility Audit",
			description: "Score how findable your business is on Google - and what missing customers cost you.",
			href: "/labs/visibility",
			action: "Audit My Visibility",
			category: "Local SEO"
		},
		{
			title: "AI Search Readiness Audit",
			description: "Score how likely AI answer engines are to cite you instead of a competitor.",
			href: "/labs/aeo-readiness",
			action: "Check My AEO",
			category: "AEO / GEO"
		},
		{
			title: "Nigerian Payment Gateway Calculator",
			description: "Compare processing fees, settlement speeds, and costs across Paystack, Monnify, Flutterwave.",
			href: "/labs/gateway-calc",
			action: "Calculate Fees",
			category: "Fintech"
		},
		{
			title: "Finance Tracker",
			description: "Track and analyze your personal or business finances with AI-powered insights.",
			href: "https://flow-spense.pages.dev/",
			action: "Track Finances",
			category: "External"
		},
		// Planning & Analysis
		{
			title: "Website Cost Estimator",
			description: "Get a rough estimate of what it would cost to build your website based on your idea.",
			href: "/labs/cost-estimator",
			action: "Estimate Cost",
			category: "Planning"
		},
		{
			title: "Website Rater",
			description: "Analyze your homepage copy and get AI-powered feedback on clarity and conversion.",
			href: "/labs/website-rater",
			action: "Rate My Website",
			category: "AI Review"
		},
		{
			title: "Ops Drain Calculator",
			description: "Calculate what your manual processes cost per year and how fast automation pays.",
			href: "/labs/ops-drain",
			action: "Calculate Drain",
			category: "Automation"
		},
		{
		  title: "Agentic Workflow Cost",
		  description: "Calculate what WhatsApp orders, M-Pesa reconciliation, and invoice chasing cost - and how an AI agent pays for itself.",
		  href: "/labs/agentic-workflow-cost",
		  action: "Calculate Savings",
		  category: "Automation",
		  new: true
		},
		{
		  title: "Agent Template Library",
		  description: "Free pre-built n8n templates for Nigerian SMEs - WhatsApp orders, inventory, M-Pesa, Paystack automation.",
		  href: "/labs/agent-templates",
		  action: "Browse Templates",
		  category: "Automation",
		  new: true
		},
		{
		  title: "Automation Readiness Diagnostic",
		  description: "Map your manual workflows, calculate automation ROI, get a prioritized Nigerian-cost build roadmap.",
		  href: "/labs/automation-readiness",
		  action: "Start Diagnostic",
		  category: "Automation",
		  new: true
		},
		// AI Tools
		{
			title: "Property Chatbot Lead Capture",
			description: "Demo chatbot that guides real estate prospects from property interest to inspection booking, capturing qualified leads for your CRM.",
			href: "/labs/property-chatbot",
			action: "Try the Chatbot",
			category: "AI Agents",
			new: true
		},
		{
			title: "AI Headline Studio",
			description: "Generate viral headline variants using proven copywriting formulas.",
			href: "/labs/headline-studio",
			action: "Generate Headlines",
			category: "AI Copywriting"
		},
		{
			title: "AI Content Repurposer",
			description: "Turn one blog post into LinkedIn posts, Twitter threads, newsletters, and TikTok scripts.",
			href: "/labs/content-repurposer",
			action: "Repurpose Content",
			category: "AI Content"
		},
		{
			title: "GPT-6 Readiness Checker",
			description: "Score how ready your business is for autonomous AI agents.",
			href: "/labs/gpt-6-checker",
			action: "Check Readiness",
			category: "AI Agents"
		},
		// Coming soon
		{
			title: "MVP Feature Planner",
			description: "Prioritize features for your app or product MVP with AI-powered recommendations.",
			href: "#",
			action: "Notify Me",
			category: "Planning",
			comingSoon: true
		}
	];

	const groups = [
		{ id: 'security', name: 'Security and compliance', chip: 'Security', colour: '#c0392b', match: ['Security'] },
		{ id: 'revenue', name: 'Revenue and growth', chip: 'Revenue', colour: '#f2b92c', match: ['Revenue', 'Local SEO', 'AEO / GEO', 'Fintech', 'External'] },
		{ id: 'planning', name: 'Planning and analysis', chip: 'Planning', colour: '#3142a0', match: ['Planning', 'AI Review', 'Automation'] },
		{ id: 'ai', name: 'AI tools', chip: 'AI tools', colour: '#35c6e8', match: ['AI Copywriting', 'AI Content', 'AI Agents', 'Legal AI'] }
	];

	const freeToolCount = tools.filter((t) => !t.comingSoon).length;

	let chip = $state('all');
	let query = $state('');
	let visible = $derived(
		groups
			.filter((g) => chip === 'all' || chip === g.id)
			.map((g) => ({
				...g,
				tools: tools.filter(
					(t) => g.match.includes(t.category) && `${t.title} ${t.description} ${t.category}`.toLowerCase().includes(query.trim().toLowerCase())
				)
			}))
			.filter((g) => g.tools.length)
	);

	const stats = [
		{ n: 50, suffix: '+', label: 'products shipped' },
		{ n: freeToolCount, suffix: '', label: 'free AI tools' },
		{ n: 0, suffix: '', label: 'signups required' }
	];

	// Each tool answers one question. The hero asks them in turn.
	const questions = [
		{ q: 'How long will your gate queue be?', tool: 'Event Access Risk Scanner', href: '/labs/event-access-risk' },
		{ q: 'What is your slow website costing you?', tool: 'RevLeak Auditor', href: '/labs/revleak' },
		{ q: 'What would your website cost to build?', tool: 'Website Cost Estimator', href: '/labs/cost-estimator' },
		{ q: 'What does manual work cost you a year?', tool: 'Ops Drain Calculator', href: '/labs/ops-drain' },
		{ q: 'Can customers find you on Google?', tool: 'Local Visibility Audit', href: '/labs/visibility' },
		{ q: 'What is hiding in that contract?', tool: 'ClauseScan', href: '/labs/clausescan' }
	];
	let current = $state(0);
	let paused = $state(false);
	let moving = $state(false);
	onMount(() => {
		moving = !reducedMotion();
	});
	$effect(() => {
		if (!moving || paused) return;
		const i = current;
		const timer = setTimeout(() => (current = (i + 1) % questions.length), 4500);
		return () => clearTimeout(timer);
	});

	const ms = (n: number) => (reducedMotion() ? 0 : n);
</script>

<svelte:head>
	{@html `<script type="application/ld+json">${JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'RyderTech Labs',
		description: 'Free tools from RyderTech for founders and businesses.',
		url: 'https://www.rydertech.ng/labs'
	})}</script>`}
	<title>RyderTech Labs - Free AI Tools for Founders</title>
	<link rel="canonical" href="https://www.rydertech.ng/labs" />
	<meta
		name="description"
		content="Free AI-powered tools by RyderTech to help founders plan, validate, and build better digital products. Cost estimators, analyzers, and calculators."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="RyderTech" />
	<meta property="og:title" content="RyderTech Labs - Free AI Tools for Founders" />
	<meta property="og:description" content="Free AI-powered tools by RyderTech: cost estimators, analyzers, and calculators to help founders plan, validate, and build better digital products." />
	<meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />
	<meta property="og:url" content="https://www.rydertech.ng/labs" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="RyderTech Labs - Free AI Tools for Founders" />
	<meta name="twitter:description" content="Free AI-powered tools by RyderTech: cost estimators, analyzers, and calculators for founders." />
	<meta name="twitter:image" content="https://www.rydertech.ng/og-image.jpg" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<NewsLetterModel show={showNewsletter} onClose={handleNewsletterClose} onSubscribe={handleNewsletterSubscribe} />

<div class="brand labs">
	<div class="hero">
		<div class="wrap">
			<nav class="bar" aria-label="RyderTech">
				<a class="logo" href="/">RYDER<span>TECH</span></a>
				<a href="/services">Services</a>
				<a href="/work">Work</a>
				<a class="wide" href="/blog">Blog</a>
				<a href="/contact">Contact</a>
			</nav>

			<div class="split">
				<div>
					<h1>
						<span class="row"><span style="--d: 0">Free AI tools</span></span>
						<span class="row"><span style="--d: 1">to help founders</span></span>
						<span class="row"><span style="--d: 2">plan, validate,</span></span>
						<span class="row"><span style="--d: 3">and build faster.</span></span>
					</h1>
					<p class="lead">Built by our engineers to the same standard as client work. No signup. No credit card.</p>
					<p class="ctas"><a class="pill solid" href="#tools">Explore the tools</a></p>
				</div>

				<div
					class="ask"
					role="group"
					aria-label="Questions our tools answer"
					onmouseenter={() => (paused = true)}
					onmouseleave={() => (paused = false)}
					onfocusin={() => (paused = true)}
					onfocusout={() => (paused = false)}
				>
					<div class="question">
						{#key current}
							<div in:fly={{ y: 48, duration: ms(450) }}>
								<p>{questions[current].q}</p>
								<a class="pill fill" href={questions[current].href}>Find out with {questions[current].tool}</a>
							</div>
						{/key}
					</div>
					<div class="dots">
						{#each questions as q, i (q.href)}
							<button type="button" aria-label={q.q} aria-pressed={current === i} onclick={() => (current = i)}>
								{#if current === i}<i class:running={moving && !paused}></i>{/if}
							</button>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</div>

	<dl class="wrap stats">
		{#each stats as s (s.label)}
			<div>
				<dt use:countUp={s.n}>{s.n}{s.suffix}</dt>
				<dd>{s.label}</dd>
			</div>
		{/each}
	</dl>

	<section class="wrap tools" id="tools">
		<h2 class="mega" use:reveal>Pick a problem</h2>
		<div class="finder">
			<div class="chips" role="group" aria-label="Filter tools">
				<button type="button" aria-pressed={chip === 'all'} onclick={() => (chip = 'all')}>All</button>
				{#each groups as g (g.id)}
					<button type="button" aria-pressed={chip === g.id} onclick={() => (chip = g.id)}>{g.chip}</button>
				{/each}
			</div>
			<label>
				<span class="sr">Search tools</span>
				<input type="search" bind:value={query} placeholder="Search tools, e.g. contract" />
			</label>
		</div>

		{#each visible as group (group.id)}
			<div class="group" style="--c: {group.colour}">
				<h3>{group.name}</h3>
				<ul>
					{#each group.tools as tool (tool.title)}
						<li animate:flip={{ duration: ms(400) }} in:scale={{ start: 0.9, duration: ms(300) }}>
							{#if tool.comingSoon}
								<button type="button" class="tile soon" onclick={() => (showNewsletter = true)}>
									<strong>{tool.title}</strong>
									<span>{tool.description}</span>
									<em>Coming soon. Tell me when it is ready</em>
								</button>
							{:else}
								<a class="tile" href={tool.href}>
									<strong>{tool.title}{#if tool.new} <b>New</b>{/if}</strong>
									<span>{tool.description}</span>
									<em>{tool.action}</em>
								</a>
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/each}

		{#if visible.length === 0}
			<p class="sub">No tool matches that yet. <a href="/contact">Tell us what you need.</a></p>
		{/if}
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Need this built for your business?</h2>
			<p>These tools show how we engineer. Tell us about your project.</p>
			<div class="ctas">
				<a class="pill solid" href="/contact">Contact RyderTech</a>
				<button type="button" class="pill ghost" onclick={() => (showNewsletter = true)}>Join the Labs newsletter</button>
			</div>
		</div>
	</section>
</div>

<style>
	button {
		font: inherit;
		cursor: pointer;
	}
	.labs .hero {
		padding-top: 24px;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 24px;
		margin-bottom: 64px;
		font-weight: 600;
	}
	.bar a {
		padding-block: 8px;
	}
	.bar a:not(.logo):hover {
		text-decoration: underline;
	}
	.logo {
		margin-right: auto;
		font-size: 22px;
		font-weight: 700;
	}
	.logo span {
		color: #d4af37;
	}
	/* Keeps the menu on one line on a phone. */
	@media (max-width: 480px) {
		.bar {
			gap: 14px;
			font-size: 15px;
		}
		.logo {
			font-size: 18px;
		}
		.bar .wide {
			display: none;
		}
	}
	.split {
		display: grid;
		gap: 48px;
		align-items: center;
	}
	@media (min-width: 960px) {
		.split {
			grid-template-columns: 1.2fr 1fr;
		}
	}
	.split > div {
		min-width: 0;
	}
	.labs h1 {
		font-size: clamp(min(44px, 11vw), 6vw, 84px);
	}
	.lead {
		margin: 28px 0;
	}

	/* Rotating question */
	.ask {
		background: #fff;
		color: #0e1533;
		border-radius: 24px;
		padding: clamp(24px, 3vw, 40px);
	}
	.question {
		min-height: 300px;
		display: grid;
		align-content: center;
		overflow: hidden;
	}
	.question p {
		margin: 0 0 24px;
		font-family: 'Bricolage Grotesque', 'Display Fallback', system-ui, sans-serif;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(36px, 4vw, 56px);
		line-height: 1.02;
	}
	.dots {
		display: flex;
		gap: 8px;
	}
	.dots button {
		flex: 1;
		height: 28px;
		padding: 0;
		border: 0;
		position: relative;
		background: linear-gradient(#e4e7f3, #e4e7f3) center / 100% 6px no-repeat;
	}
	.dots i {
		position: absolute;
		inset: 11px 0;
		border-radius: 3px;
		background: #12206b;
		transform-origin: left;
	}
	.dots i.running {
		animation: fill 4.5s linear both;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 16px;
		margin-block: 0;
		padding-block: 56px 24px;
	}
	dt {
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-size: clamp(36px, 6vw, 56px);
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	dd {
		margin: 4px 0 0;
		color: #4a5275;
	}

	/* Tools */
	.tools {
		padding-block: 48px 96px;
		scroll-margin-top: 16px;
	}
	.finder {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 16px;
		margin: 32px 0 48px;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.chips button {
		font-weight: 700;
		border: 2px solid #12206b;
		border-radius: 999px;
		background: transparent;
		color: #12206b;
		padding: 10px 20px;
		transition: 0.2s;
	}
	.chips button[aria-pressed='true'] {
		background: #12206b;
		color: #fff;
	}
	input {
		width: min(320px, 100%);
		padding: 12px 20px;
		border: 2px solid #c3c9e4;
		border-radius: 999px;
		background: #fff;
		font: inherit;
		font-size: 16px;
	}
	label {
		flex: 0 1 320px;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.group + .group {
		margin-top: 56px;
	}
	.group h3 {
		margin: 0 0 20px;
		font-weight: 800;
		font-stretch: 85%;
		font-size: 32px;
	}
	.group ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
		gap: 16px;
	}
	.tile {
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 100%;
		height: 100%;
		padding: 24px;
		text-align: left;
		background: #fff;
		color: #0e1533;
		border: 0;
		border-top: 6px solid var(--c);
		border-radius: 16px;
		transition:
			transform 0.25s cubic-bezier(0.2, 1.6, 0.4, 1),
			background-color 0.25s,
			color 0.25s;
	}
	.tile:hover,
	.tile:focus-visible {
		transform: translateY(-6px);
		background: #12206b;
		color: #fff;
	}
	.tile strong {
		font-family: 'Bricolage Grotesque', sans-serif;
		font-stretch: 85%;
		font-size: 24px;
		line-height: 1.15;
	}
	.tile b {
		display: inline-block;
		padding: 2px 10px;
		border-radius: 999px;
		background: #f2b92c;
		color: #0e1533;
		font-family: 'Instrument Sans', sans-serif;
		font-size: 12px;
		vertical-align: middle;
	}
	.tile span {
		opacity: 0.8;
	}
	.tile em {
		margin-top: auto;
		padding-top: 12px;
		font-style: normal;
		font-weight: 700;
		text-decoration: underline;
	}
	.soon {
		background: transparent;
		border: 2px dashed #8c9be0;
		border-top: 6px solid var(--c);
	}
	.sub a {
		font-weight: 700;
		text-decoration: underline;
	}
	.closer button {
		background: transparent;
	}

	@keyframes fill {
		from {
			transform: scaleX(0);
		}
	}
</style>
