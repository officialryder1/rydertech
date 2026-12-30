<script lang="ts">
  import Faq from '$lib/components/Faq.svelte';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

    const services = [
        {
            slug: 'web',
            title: 'Web Development',
            description: 'Custom web applications built with SvelteKit, React, and Node.js - with AI features like smart search, recommendations, and LLM assistants baked in.',
            features: ['Responsive Design', 'SEO Optimized', 'AI-Ready UI/UX', 'Modern Frameworks'],
            price: 'From $500 / ₦500,000',
            timeline: '4-8 weeks',
            weeks: [4, 8],
            projects: '50+ completed'
        },
        {
            slug: 'mobile',
            title: 'Mobile Apps',
            description: 'Cross-platform iOS/Android apps with on-device and cloud AI - chat, vision, and personalization that keep users engaged.',
            features: ['Native Performance', 'Offline Capability', 'On-device AI', 'Push Notifications'],
            price: 'From $700 / ₦1,000,000',
            timeline: '6-12 weeks',
            weeks: [6, 12],
            projects: '30+ completed'
        },
        {
            slug: 'backend',
            title: 'Backend & APIs',
            description: 'Scalable server architecture and APIs - including vector stores and model-serving endpoints that power your AI features.',
            features: ['RESTful APIs', 'Microservices', 'Vector DBs', 'API Documentation'],
            price: 'From $600 / ₦700,000',
            timeline: '4-10 weeks',
            weeks: [4, 10],
            projects: '40+ completed'
        },
        {
            slug: 'cloud',
            title: 'Cloud & MLOps',
            description: 'Deployment, migration, and managed cloud on AWS/Azure/GCP - plus MLOps pipelines and serverless inference for your models.',
            features: ['Cloud Migration', 'DevOps', 'MLOps Pipelines', 'Auto Scaling'],
            price: 'From $1,000 / ₦1,200,000',
            timeline: '2-6 weeks',
            weeks: [2, 6],
            projects: '35+ completed'
        },
        {
            slug: 'security',
            title: 'Security & Compliance',
            description: 'Enterprise-grade security and compliance - extended to AI systems with model risk, data governance, and safe-deployment reviews.',
            features: ['Security Audits', 'GDPR Compliance', 'Data Protection', 'AI Risk Review'],
            price: 'From $1,000 / ₦1,500,000',
            timeline: '2-4 weeks',
            weeks: [2, 4],
            projects: '25+ completed'
        },
        {
            slug: 'custom',
            title: 'Custom Software',
            description: 'Tailored software that solves your unique challenges - from internal tools to full AI products, built end-to-end.',
            features: ['Custom Workflows', 'AI Integration', 'Maintenance', 'Technical Support'],
            price: 'Custom Quote',
            timeline: 'Varies',
            weeks: null,
            projects: '60+ completed'
        },
        {
            slug: 'chatbots',
            title: 'LLM Chatbots & Agents',
            description: 'Conversational assistants and autonomous agents for support, bookings, and tasks - grounded in your business data, on WhatsApp or web.',
            features: ['Customer Support Bots', 'Autonomous Agents', 'RAG Knowledge Base', 'WhatsApp / Web'],
            price: 'From $800 / ₦900,000',
            timeline: '2-5 weeks',
            weeks: [2, 5],
            projects: '15+ completed'
        },
        {
            slug: 'ml',
            title: 'ML & Intelligent Automation',
            description: 'Machine-learning models and process automation that cut manual work - forecasting, classification, and document processing.',
            features: ['Predictive Models', 'Workflow Automation', 'Document Intelligence', 'PoC to Production'],
            price: 'From $900 / ₦1,000,000',
            timeline: '3-8 weeks',
            weeks: [3, 8],
            projects: '12+ completed'
        },
        {
            slug: 'vision',
            title: 'Computer Vision',
            description: 'Image and video AI for detection, recognition, and inspection - from retail analytics to quality control.',
            features: ['Object Detection', 'OCR / Face Recognition', 'Visual Inspection', 'Camera Analytics'],
            price: 'From $1,000 / ₦1,200,000',
            timeline: '3-8 weeks',
            weeks: [3, 8],
            projects: '10+ completed'
        }
    ];

	// The timeline chart's right edge, in weeks.
	const AXIS = 12;
	const ticks = [0, 2, 4, 6, 8, 10, 12];

	// How the services sit on each other, top to bottom. Each block opens its row below.
	const layers = [
		[{ slug: 'chatbots', label: 'Chatbots' }, { slug: 'ml', label: 'Automation' }, { slug: 'vision', label: 'Vision' }],
		[{ slug: 'web', label: 'Web apps' }, { slug: 'mobile', label: 'Mobile apps' }],
		[{ slug: 'custom', label: 'Custom software' }, { slug: 'backend', label: 'Backend and APIs' }],
		[{ slug: 'cloud', label: 'Cloud and MLOps' }],
		[{ slug: 'security', label: 'Security and compliance' }]
	];

	let open = $state('web');

	// Opens the row; the link's own anchor does the scrolling.
	function show(slug: string) {
		open = slug;
	}

	const steps = [
		{ title: 'Discovery and planning', description: 'We analyse your requirements and create a detailed project plan.' },
		{ title: 'Design and prototyping', description: 'Wireframes and prototypes so you can see the solution before it is built.' },
		{ title: 'Development', description: 'Agile development with regular updates and feedback sessions.' },
		{ title: 'Testing and quality', description: 'Thorough testing for quality and performance.' },
		{ title: 'Deployment', description: 'A smooth launch of your application.' },
		{ title: 'Support and maintenance', description: 'Ongoing support after launch.' }
	];

	const specialist = [
		{ href: '/services/ai', title: 'AI and machine learning', what: 'Chatbots, computer vision, ML automation and AI-ready apps.' },
		{ href: '/services/fintech-and-wealthtech', title: 'Fintech and wealthtech', what: 'Money products that hold up when they grow.' },
		{ href: '/services/web-design-in-nigeria', title: 'Web design in Nigeria', what: 'Professional, responsive websites for businesses in Lagos, Abuja and every state.' }
	];
</script>

<svelte:head>
    <title>Our Services - RyderTech | Web, Mobile, Cloud & AI Development</title>
    <link rel="canonical" href="https://www.rydertech.ng/services" />
    <meta name="description" content="Web, mobile and cloud software made smarter with AI: LLM chatbots, computer vision and ML automation for businesses in Nigeria and abroad." />
    <meta name="keywords" content="software development Nigeria, web development, mobile apps, cloud MLOps, AI chatbot, computer vision, ML automation, custom software Lagos, Abuja" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="RyderTech" />
    <meta property="og:title" content="Our Services - RyderTech | Web, Mobile, Cloud & AI Development" />
    <meta property="og:description" content="Web, mobile, and cloud software made intelligent with AI: LLM chatbots, computer vision, and ML automation for Nigerian and global businesses." />
    <meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />
    <meta property="og:url" content="https://www.rydertech.ng/services" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Our Services - RyderTech | Web, Mobile, Cloud & AI Development" />
    <meta name="twitter:description" content="Web, mobile, and cloud software made intelligent with AI: LLM chatbots, computer vision, and ML automation." />
    <meta name="twitter:image" content="https://www.rydertech.ng/og-image.jpg" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="brand services">
	<div class="hero">
		<section class="wrap split">
			<div>
				<h1>
					<span class="row"><span style="--d: 0">Software</span> <span style="--d: 1">and AI</span></span>
					<span class="row"><span style="--d: 2">solutions</span></span>
				</h1>
				<p class="lead">
					We build the platforms that run your business, then make them intelligent: web and mobile apps, LLM chatbots, computer
					vision and ML automation under one roof.
				</p>
				<p class="ctas">
					<a class="pill solid" href="/contact">Start your project</a>
					<a class="pill ghost" href="#prices">See prices and timelines</a>
				</p>
			</div>
			<div class="stack" role="group" aria-label="What we build, layer by layer">
				{#each layers as layer, i (i)}
					<div class="layer" style="--i: {layers.length - 1 - i}">
						{#each layer as block (block.slug)}
							<a href="#s-{block.slug}" onclick={() => show(block.slug)}>{block.label}</a>
						{/each}
					</div>
				{/each}
				<i class="signal" aria-hidden="true"></i>
			</div>
		</section>
	</div>

	<section class="wrap pad" id="prices">
		<h2 class="mega" use:reveal>What it costs and how long it takes</h2>
		<p class="sub">Starting prices and usual timelines. Open a service to see what is included.</p>

		<div class="axis" aria-hidden="true">
			<span></span>
			<span class="scale">
				{#each ticks as t (t)}<b style="left: {(t / AXIS) * 100}%">{t}</b>{/each}
				<em>weeks</em>
			</span>
			<span></span>
		</div>

		<ul class="chart">
			{#each services as s (s.slug)}
				<li id="s-{s.slug}" use:reveal>
					<details open={open === s.slug} ontoggle={(e) => {
						if (e.currentTarget.open) open = s.slug;
						else if (open === s.slug) open = '';
					}}>
						<summary>
							<h3>{s.title}</h3>
							<span class="when">
								<span class="track">
								{#if s.weeks}
									<i style="left: {(s.weeks[0] / AXIS) * 100}%; width: {((s.weeks[1] - s.weeks[0]) / AXIS) * 100}%"></i>
								{:else}
									<i class="varies"></i>
								{/if}
								</span>
								<small>{s.timeline}</small>
							</span>
							<span class="price">{s.price}</span>
						</summary>
						<div class="body">
							<p>{s.description}</p>
							<ul>
								{#each s.features as feature (feature)}<li>{feature}</li>{/each}
							</ul>
							<p class="done">{s.projects}</p>
							<p class="ctas"><a class="pill fill" href="/contact">Get a quote</a></p>
						</div>
					</details>
				</li>
			{/each}
		</ul>
	</section>

	<section class="how">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>How we work</h2>
			<p class="sub">Six steps, with you seeing progress along the way.</p>
			<ol use:reveal>
				{#each steps as step, i (step.title)}
					<li style="--i: {i}">
						<span class="n">{i + 1}</span>
						<h3>{step.title}</h3>
						<p>{step.description}</p>
					</li>
				{/each}
			</ol>
		</div>
	</section>

	<section class="wrap pad">
		<h2 class="mega" use:reveal>Go deeper</h2>
		<p class="sub">Pages on the work we are asked about most.</p>
		<ul class="more">
			{#each specialist as page (page.href)}
				<li>
					<a href={page.href}><strong>{page.title}</strong> <span>{page.what}</span></a>
				</li>
			{/each}
		</ul>
	</section>

	<Faq
    title="Questions people ask us"
    items={[
      ['How much does a website or app cost?', 'Web development starts from ₦500,000 (or $500), mobile apps from ₦1,000,000 ($700) and LLM chatbots from ₦900,000 ($800). The final quote depends on what your project needs.'],
      ['How long does a project take?', 'Usually 4 to 8 weeks for web development, 6 to 12 weeks for a mobile app and 2 to 5 weeks for a chatbot.'],
      ['What does RyderTech build?', 'Web and mobile apps, backends and APIs, cloud and MLOps, security reviews, LLM chatbots and agents, machine learning automation and computer vision.'],
      ['Where is RyderTech based?', 'In Abuja, Nigeria. We work with businesses in Lagos, Abuja, Port Harcourt, across Nigeria and abroad.']
    ]}
  />

  <section class="closer">
		<div class="wrap">
			<h2 use:reveal>Ready to start your project?</h2>
			<p>Tell us what you need and we will propose a way to build it.</p>
			<div class="ctas">
				<a class="pill solid" href="/contact">Schedule a call</a>
				<a class="pill ghost" href="https://wa.me/2349033147769" target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
				<a class="pill ghost" href="mailto:rydertech.ng@gmail.com">Send an email</a>
			</div>
		</div>
	</section>
</div>

<style>
	.split {
		display: grid;
		gap: 56px 48px;
		align-items: center;
	}
	@media (min-width: 960px) {
		.split {
			grid-template-columns: 1.15fr 1fr;
		}
	}
	.split > div {
		min-width: 0;
	}
	.lead {
		margin: 28px 0;
	}

	/* The stack: each layer drops onto the one below, foundation first. */
	.stack {
		position: relative;
		display: grid;
		gap: 10px;
		padding-left: 24px;
	}
	.layer {
		display: flex;
		gap: 10px;
		animation: drop 0.7s cubic-bezier(0.2, 1.5, 0.4, 1) calc(var(--i) * 160ms + 200ms) both;
	}
	.layer a {
		flex: 1;
		min-width: 0;
		display: grid;
		place-items: center;
		min-height: 64px;
		padding: 8px 10px;
		border-radius: 14px;
		background: #fff;
		color: #12206b;
		font-weight: 700;
		font-size: clamp(13px, 3.5vw, 16px);
		text-align: center;
		line-height: 1.2;
		transition: transform 0.2s cubic-bezier(0.2, 1.8, 0.4, 1);
	}
	.layer a:hover {
		transform: translateY(-4px);
	}
	.layer:first-child a {
		background: #f2b92c;
		color: #0e1533;
	}
	.layer:nth-child(4) a,
	.layer:nth-child(5) a {
		background: #3142a0;
		color: #fff;
	}
	/* A pulse climbing from the foundation to the AI layer. */
	.stack::before {
		content: '';
		position: absolute;
		inset: 8px auto 8px 4px;
		width: 4px;
		border-radius: 4px;
		background: #3142a0;
	}
	.signal {
		position: absolute;
		left: 0;
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: #35c6e8;
		animation: climb 3.2s cubic-bezier(0.6, 0, 0.4, 1) 1.4s infinite both;
	}

	/* Price and timeline chart */
	.axis {
		display: none;
	}
	.chart > li {
		border-top: 1px solid #c3c9e4;
		scroll-margin-top: 96px;
	}
	.chart > li:last-child {
		border-bottom: 1px solid #c3c9e4;
	}
	summary {
		display: grid;
		gap: 8px 32px;
		align-items: center;
		padding: 20px 0;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary h3 {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		margin: 0;
		font-weight: 800;
		font-stretch: 85%;
		font-size: 28px;
		line-height: 1.1;
	}
	summary h3::after {
		content: '+';
		transition: transform 0.25s;
	}
	details[open] summary h3::after {
		transform: rotate(45deg);
	}
	.when {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.track {
		flex: 1;
		position: relative;
		display: block;
		height: 34px;
		border-radius: 8px;
		background: #e4e7f3;
	}
	.track i {
		position: absolute;
		inset-block: 0;
		border-radius: 8px;
		background: #12206b;
		transform-origin: left;
	}
	.track i.varies {
		left: 0;
		width: 100%;
		background: repeating-linear-gradient(-45deg, #c3c9e4 0 8px, #e4e7f3 8px 16px);
	}
	.when small {
		flex: none;
		width: 80px;
		font-size: 13px;
		font-weight: 700;
	}
	.chart > li:global(.pre) .track i {
		transform: scaleX(0);
	}
	.chart > li:global(.pre.in) .track i {
		transform: none;
		transition: transform 1s cubic-bezier(0.7, 0, 0.2, 1) 0.1s;
	}
	.price {
		font-weight: 700;
		color: #3142a0;
	}
	.body {
		max-width: 68ch;
		padding-bottom: 28px;
		animation: open 0.35s ease-out;
	}
	.body p {
		margin: 0 0 16px;
		font-size: 18px;
	}
	.body ul {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 16px;
	}
	.body li {
		padding: 6px 14px;
		border-radius: 999px;
		background: #fff;
		border: 1px solid #c3c9e4;
		font-size: 14px;
		font-weight: 600;
	}
	.body .done {
		font-size: 14px;
		color: #4a5275;
	}
	@media (min-width: 960px) {
		summary,
		.axis {
			grid-template-columns: 340px minmax(0, 1fr) 230px;
		}
		.axis {
			display: grid;
			gap: 0 32px;
			margin-bottom: 8px;
			font-size: 13px;
			color: #4a5275;
		}
		.scale {
			position: relative;
			margin-right: 92px;
			height: 20px;
		}
		.scale b {
			position: absolute;
			transform: translateX(-50%);
			font-weight: 600;
		}
		.scale em {
			position: absolute;
			left: calc(100% + 16px);
			font-style: normal;
		}
		.price {
			text-align: right;
		}
	}

	/* Process */
	.how {
		background: #fff;
	}
	.how ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
		gap: 40px 32px;
	}
	.how li {
		position: relative;
		padding-top: 24px;
	}
	.how li::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: 4px;
		background: #12206b;
		transform-origin: left;
	}
	.how ol:global(.pre) li::before {
		transform: scaleX(0);
	}
	.how ol:global(.pre.in) li::before {
		transform: none;
		transition: transform 0.45s cubic-bezier(0.6, 0, 0.3, 1) calc(var(--i) * 250ms);
	}
	.n {
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-size: 56px;
		line-height: 1;
		color: #3142a0;
	}
	.how h3 {
		margin: 8px 0 4px;
		font-size: 24px;
		font-weight: 800;
		font-stretch: 85%;
	}
	.how li p {
		margin: 0;
		color: #4a5275;
	}

	/* Specialist pages */
	.more li {
		border-top: 1px solid #c3c9e4;
	}
	.more a {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 32px;
		padding: 24px 0;
		transition:
			padding 0.25s,
			background-color 0.25s,
			color 0.25s;
	}
	.more a:hover,
	.more a:focus-visible {
		padding-inline: 20px;
		background: #12206b;
		color: #fff;
	}
	.more strong {
		flex: 1 1 280px;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-stretch: 85%;
		font-size: 34px;
		line-height: 1.1;
	}
	.more span {
		flex: 1 1 320px;
	}

	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-48px) scaleX(1.08);
		}
	}
	@keyframes climb {
		0% {
			bottom: 8px;
			opacity: 0;
		}
		15%,
		85% {
			opacity: 1;
		}
		100% {
			bottom: calc(100% - 20px);
			opacity: 0;
		}
	}
	@keyframes open {
		from {
			opacity: 0;
			transform: translateY(-8px);
		}
	}
</style>
