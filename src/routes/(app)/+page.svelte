<script lang="ts">
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import LiveDemos from '$lib/components/home/LiveDemos.svelte';
	import HeroMark from '$lib/components/home/HeroMark.svelte';
	import CostCalculator from '$lib/components/home/CostCalculator.svelte';
	import NewsLetterModel from '$lib/components/NewsLetterModel.svelte';
	import LeadMagnetDownload from '$lib/components/LeadMagnetDownload.svelte';
	import { withAttribution } from '$lib/attribution';
	import { reveal, countUp, reducedMotion } from '$lib/home/motion';
	import edgetime from '$lib/assets/edgetime.png';
	import greyphoenix from '$lib/assets/greyphoenix.png';
	import findsng from '$lib/assets/findsng.png';

	let { data } = $props();

	// AEO: direct-answer content, these Q&A pairs are also emitted as FAQPage JSON-LD
	const faqs = [
		{
			q: 'What does RyderTech build?',
			a: 'RyderTech is a Nigerian software studio that builds custom web apps, mobile apps, and cloud platforms, then makes them intelligent with AI, LLM chatbots, computer vision, and ML workflow automation.'
		},
		{
			q: 'Do you build AI chatbots and automation for small businesses?',
			a: 'Yes. We deploy AI chatbots, WhatsApp assistants, and back-office automation for Nigerian and African SMBs, from lead qualification to invoicing and support triage, usually with a measurable payback in months.'
		},
		{
			q: 'How much does a website or app cost in Nigeria?',
			a: 'A simple business website starts around ₦300,000, while a custom web app or mobile app typically ranges from ₦1.5M to ₦8M depending on scope. Use our free Website Cost Estimator to get a tailored range.'
		},
		{
			q: 'Where is RyderTech based and who do you serve?',
			a: 'We are based in Abuja and serve clients across Lagos, Port Harcourt, and nationwide Nigeria, plus remote clients across Africa. We work in English and West-African business contexts.'
		},
		{
			q: 'Can you help my business show up on Google and AI search?',
			a: 'Yes. Beyond building your site, we handle local SEO and Answer Engine Optimization (AEO), structured data, FAQ content, and Google Business Profile setup, so customers find you on Google and AI assistants like ChatGPT name you first.'
		}
	];
	// Escape '<' so the JSON can never break out of the <script> tag it is injected into.
	const faqJson = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: faqs.map((item) => ({
			'@type': 'Question',
			name: item.q,
			acceptedAnswer: { '@type': 'Answer', text: item.a }
		}))
	}).replace(/</g, '\\u003c');

	const solutions = [
		{ say: 'We answer the same WhatsApp messages all day.', name: 'AI chatbots and WhatsApp assistants', what: 'LLM chatbots and agents on WhatsApp or web that answer questions, take orders and book appointments at any hour, in English and Pidgin, grounded in your business data.' },
		{ say: 'Someone retypes invoices and forms by hand.', name: 'AI document processing', what: 'Machine learning that reads invoices, forms and contracts, then files the details for you, cutting manual data entry by up to 80%.' },
		{ say: 'We run out of stock, or buy far too much.', name: 'AI demand forecasting', what: 'Machine learning models that forecast sales and stock needs before you order.' },
		{ say: 'People visit our store and leave without buying.', name: 'AI web app development', what: 'Custom web and AI apps with smart search and recommendations that put the right product in front of each visitor.' },
		{ say: 'Defects and miscounts slip past our checks.', name: 'Computer vision', what: 'Image and video AI for detection, recognition and inspection that spots what tired eyes miss.' },
		{ say: "Our tools don't talk to each other.", name: 'Workflow automation and cloud', what: 'Backends, APIs, cloud and MLOps that move data between your tools and run repetitive steps end to end.' },
		{ say: 'Our customers live on their phones and we have no app.', name: 'Mobile app development', what: 'Cross-platform iOS and Android apps with chat and personalisation that keep working offline.' }
	];
	let pain = $state(0);

	const quotes = [
		{ who: 'Divine Favour, travel', text: 'The travel booking platform developed by RyderTech has revolutionized our business. Our bookings have increased by 60% since launch!' },
		{ who: 'Fredrick Reuben, e-commerce', text: 'RyderTech delivered an exceptional e-commerce platform that perfectly aligned with our vision. It significantly boosted our online sales.' },
		{ who: 'Prof Ken Nwakanma, UAAG', text: 'Working with RyderTech was seamless. They translated a complex vision into a clean, scalable product and supported us well beyond launch.' }
	];
	let quote = $state(0);

	const stats = [
		{ n: 100, suffix: '+', label: 'projects completed' },
		{ n: 50, suffix: '+', label: 'happy clients' },
		{ n: 99, suffix: '%', label: 'client satisfaction' },
		{ n: 5, suffix: '+', label: 'years of experience' }
	];

	const flyIn = (y: number) => ({ y, duration: reducedMotion() ? 0 : 350 });

	// Newsletter popup: only after real engagement (half the page, or exit intent).
	let showNewsletter = $state(false);
	onMount(() => {
		const dismissed = () =>
			localStorage.getItem('rydertech_newsletter_subscribed') ||
			localStorage.getItem('rydertech_newsletter_closed');
		if (dismissed()) return;
		let shown = false;
		const show = () => {
			if (shown || dismissed()) return;
			shown = true;
			showNewsletter = true;
		};
		const onScroll = () => {
			const doc = document.documentElement;
			const scrollable = doc.scrollHeight - doc.clientHeight;
			if (scrollable > 0 && doc.scrollTop / scrollable >= 0.5) show();
		};
		const onLeave = (e: MouseEvent) => {
			if (e.clientY < 0) show();
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		document.addEventListener('mouseleave', onLeave);
		return () => {
			window.removeEventListener('scroll', onScroll);
			document.removeEventListener('mouseleave', onLeave);
		};
	});

	function handleNewsletterClose() {
		showNewsletter = false;
		localStorage.setItem('rydertech_newsletter_closed', 'true');
		setTimeout(() => localStorage.removeItem('rydertech_newsletter_closed'), 7 * 24 * 60 * 60 * 1000);
	}

	async function handleNewsletterSubscribe(email: string) {
		// Same lead pipeline as the contact form, watched by the nurture automation.
		try {
			await fetch('/api/email', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					from_name: 'Newsletter Subscriber',
					from_email: email,
					message: 'Newsletter signup from the homepage popup',
					lead_type: 'lead_magnet_newsletter',
					lead_source: withAttribution('homepage_newsletter_popup')
				})
			});
		} catch (err) {
			console.error('Newsletter subscription failed:', err);
		} finally {
			localStorage.setItem('rydertech_newsletter_subscribed', 'true');
		}
	}
</script>

<svelte:head>
	<link rel="canonical" href="https://www.rydertech.ng" />
	<meta
		name="description"
		content="RyderTech is an AI and software development agency in Abuja, Nigeria. We build web apps, mobile apps, AI chatbots and automation for growing businesses."
	/>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
	{@html `<script type="application/ld+json">${faqJson}</script>`}
</svelte:head>

<NewsLetterModel show={showNewsletter} onClose={handleNewsletterClose} onSubscribe={handleNewsletterSubscribe} />

<div class="home">
	<div class="hero">
		<section class="wrap">
			<div class="headline">
				<h1>
					<span class="row"><span style="--d: 0">Software</span> <span style="--d: 1">that</span></span>
					<span class="row"><span style="--d: 2">pays</span> <span style="--d: 3">for</span> <span style="--d: 4">itself.</span></span>
				</h1>
				<div class="art"><HeroMark /></div>
			</div>
			<div class="intro">
				<p>
					We are an AI and software development agency in Abuja. Don't take our word for it: use three things we know how to build,
					right here.
				</p>
				<p class="ctas">
					<a class="pill solid" href="/contact">Book a free scoping call</a>
					<a class="pill ghost" href="/14">Start a 14-day proof</a>
				</p>
			</div>
			<LiveDemos />
		</section>
	</div>

	<CostCalculator />

	<section class="work" id="work">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>Built for clients</h2>
			<p class="sub">Some of the websites and web apps we have built for other people.</p>

			<a class="shot" href="https://edgetime.ng/" target="_blank" rel="noopener noreferrer">
				<span class="frame" use:reveal><img src={edgetime} alt="EdgeTime homepage with a 100 metres results table" width="1200" height="640" loading="lazy" /></span>
				<span class="caption"><strong>EdgeTime</strong> <span>Athletics meets: entries, start lists and live results, approved by two officials.</span></span>
			</a>

			<div class="pair">
				<a class="shot" href="https://www.greyphoenixenergy.com/" target="_blank" rel="noopener noreferrer">
					<span class="frame" use:reveal><img class="crop" src={greyphoenix} alt="Grey Phoenix Energy homepage" width="1200" height="640" loading="lazy" /></span>
					<span class="caption"><strong>Grey Phoenix Energy</strong> <span>Corporate site for an integrated energy company.</span></span>
				</a>
				<a class="shot" href="https://findsng.vercel.app/" target="_blank" rel="noopener noreferrer">
					<span class="frame" use:reveal><img class="crop" src={findsng} alt="FindsNg storefront" width="948" height="1059" loading="lazy" /></span>
					<span class="caption"><strong>FindsNg</strong> <span>Multi-vendor marketplace.</span></span>
				</a>
			</div>

			<ul class="rows">
				<li use:reveal><a href="https://www.therealmeglobal.com/" target="_blank" rel="noopener noreferrer"><strong>THEREALME Global</strong><span>Education and training platform</span></a></li>
				<li use:reveal><a href="https://www.sanctuarywealthmf.com/" target="_blank" rel="noopener noreferrer"><strong>Sanctuary Wealth Foundation</strong><span>Non-profit site with donations</span></a></li>
				<li use:reveal><div><strong>DbTravels</strong><span>Travel booking platform</span></div></li>
			</ul>

			<div class="own">
				<div>
					<h3>And we run our own</h3>
					<p>A studio that lives with its own software builds yours differently.</p>
					<ul>
						<li><a href="/blog/veripasshub-event-gate-costs-case-study"><strong>VeripassHub</strong>, QR tickets and gate check-in</a></li>
						<li><a href="/labs"><strong>RyderTech Labs</strong>, free AI tools for founders</a></li>
						<li><a href="https://odera-beta.vercel.app" target="_blank" rel="noopener noreferrer"><strong>Odera</strong>, contract and business risk checks</a></li>
					</ul>
					<a class="more" href="/work">See everything we've built</a>
				</div>
				<a class="odera" href="https://odera-beta.vercel.app" target="_blank" rel="noopener noreferrer">
					<span class="frame" use:reveal><img src="/odera-screenshot.png" alt="Odera homepage" width="1262" height="4069" loading="lazy" /></span>
				</a>
			</div>
		</div>
	</section>

	<section class="wrap pad" id="problems">
		<h2 class="mega" use:reveal>Which of these sounds like your week?</h2>
		<p class="sub">Our AI and software development services for businesses in Abuja, Lagos and across Nigeria. Pick your problem.</p>
		<div class="pains">
			<div class="list" role="group" aria-label="Problems we solve">
				{#each solutions as s, i (s.name)}
					<button type="button" aria-pressed={pain === i} onclick={() => (pain = i)}>{s.say}</button>
				{/each}
			</div>
			<div class="answer" aria-live="polite">
				<p class="would">We would build</p>
				<!-- Every answer stays in the HTML so search engines can read all the services. -->
				{#each solutions as s, i (s.name)}
					<div hidden={pain !== i}>
						{#key pain}
							<div in:fly={flyIn(24)}>
								<h3>{s.name}</h3>
								<p>{s.what}</p>
							</div>
						{/key}
					</div>
				{/each}
				<a class="more" href="/services/ai">See all AI services</a>
			</div>
		</div>
	</section>

	<section class="proof" id="proof14">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>A working piece of your product in 14 days</h2>
			<p class="sub">A fixed-scope paid pilot. If there's no demo on day 14, that milestone isn't billed.</p>
			<div class="days" use:reveal aria-hidden="true">
				{#each { length: 14 } as _, i (i)}
					<i style="--i: {i}">{i + 1}</i>
				{/each}
			</div>
			<ol>
				<li use:reveal><strong>Scoping call</strong><span>We agree on the one flow that matters most.</span></li>
				<li use:reveal><strong>Days 1 to 14</strong><span>We build it in your repository, on your infrastructure.</span></li>
				<li use:reveal><strong>Day 14 demo</strong><span>You use it live, then decide.</span></li>
				<li use:reveal><strong>Full build</strong><span>₦150k to ₦400k of the pilot is credited to it.</span></li>
			</ol>
			<p><a class="pill solid" href="/14">Start a 14-day proof</a></p>
			<p class="stack">We ship on SvelteKit, Svelte 5, TypeScript, FastAPI, Node.js, Supabase, PostgreSQL, Vercel, AWS, Docker and n8n.</p>
		</div>
	</section>

	<section class="wrap pad voices" id="testimonials">
		<div class="said">
			{#key quote}
				<blockquote in:fly={flyIn(20)}>"{quotes[quote].text}"</blockquote>
			{/key}
			<div class="who" role="group" aria-label="Choose a client">
				{#each quotes as q, i (q.who)}
					<button type="button" aria-pressed={quote === i} onclick={() => (quote = i)}>{q.who}</button>
				{/each}
			</div>
			<a class="more" href="/reviews">View all reviews</a>
		</div>
		<dl>
			{#each stats as s (s.label)}
				<div>
					<dt use:countUp={s.n}>{s.n}{s.suffix}</dt>
					<dd>{s.label}</dd>
				</div>
			{/each}
		</dl>
	</section>

	<section class="resources">
		<div class="wrap pad columns">
			<div>
				<h2>Questions businesses ask us</h2>
				{#each faqs as f (f.q)}
					<details>
						<summary>{f.q}</summary>
						<p>{f.a}</p>
					</details>
				{/each}
			</div>
			<div id="blog">
				<h2>Free to use and read</h2>
				<ul class="links">
					<li><a href="/labs/cost-estimator">Website cost estimator</a></li>
					<li><a href="/labs/event-access-risk">Event access risk scanner</a></li>
					<li><a href="/labs/revleak">RevLeak auditor</a></li>
					<li><a href="/labs">All lab tools</a></li>
					{#each data.posts as post (post.path)}
						<li><a href={post.path}>{post.title}</a></li>
					{/each}
					<li><a href="/blog">The RyderTech blog</a></li>
				</ul>
				<p><button type="button" class="updates" onclick={() => (showNewsletter = true)}>Get lab updates by email</button></p>
				<LeadMagnetDownload />
			</div>
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Bring us the <em>slow</em> part.</h2>
			<p class="ctas">
				<a class="pill solid" href="/contact">Book a free scoping call</a>
				<a class="pill ghost" href="https://wa.me/2349033147769" target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
			</p>
		</div>
	</section>
</div>

<style>
	/* Positioned so it paints above the layout's fixed background shapes. */
	.home {
		position: relative;
		font-family: 'Instrument Sans', system-ui, sans-serif;
		color: #0e1533;
		background: #f4f5fa;
		line-height: 1.55;
		overflow-x: clip;
	}
	.wrap {
		max-width: 1200px;
		margin: 0 auto;
		padding-inline: 24px;
	}
	.pad {
		padding-block: 96px;
	}
	button {
		font: inherit;
		cursor: pointer;
		color: inherit;
	}
	h1,
	h2,
	h3,
	blockquote,
	dt {
		font-family: 'Bricolage Grotesque', 'Display Fallback', system-ui, sans-serif;
	}
	/* Stands in at about the same width while the web font loads, so headlines don't jump. */
	@font-face {
		font-family: 'Display Fallback';
		src: local('Arial Bold'), local('Arial-BoldMT'), local('Roboto Bold'), local('Roboto-Bold');
		size-adjust: 80%;
	}
	.home :global(:focus-visible) {
		outline: 3px solid #35c6e8;
		outline-offset: 3px;
	}

	/* Hero */
	.hero {
		background: #12206b;
		color: #fff;
		padding-top: 112px;
	}
	.headline {
		display: flex;
		align-items: center;
		gap: 24px;
	}
	h1 {
		margin: 0;
		flex: none;
		max-width: 100%;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(min(56px, 15vw), 10.4vw, 148px);
		line-height: 0.92;
		letter-spacing: -0.02em;
	}
	.row {
		display: block;
		white-space: nowrap;
	}
	.row span {
		display: inline-block;
		transform-origin: left;
		animation: rise 0.9s cubic-bezier(0.2, 0.9, 0.2, 1) calc(var(--d) * 90ms) both;
	}
	.art {
		flex: 1;
		min-width: 0;
		display: none;
	}
	@media (min-width: 1024px) {
		.art {
			display: block;
		}
	}
	.intro {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-end;
		gap: 24px 48px;
		margin: 32px 0 56px;
	}
	.intro > p:first-child {
		margin: 0;
		max-width: 46ch;
		font-size: 20px;
		color: #d9def7;
	}
	.ctas {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin: 0;
	}
	.pill {
		display: inline-block;
		font-weight: 700;
		padding: 13px 24px;
		border-radius: 999px;
		border: 2px solid #fff;
		transition: transform 0.2s cubic-bezier(0.2, 1.8, 0.4, 1);
	}
	.pill:hover {
		transform: translateY(-3px) scale(1.03);
	}
	.solid {
		background: #fff;
		color: #12206b;
	}
	.ghost {
		border-color: #8c9be0;
		color: #fff;
	}

	/* Section headings stretch open as they arrive */
	.mega {
		transform-origin: left;
		margin: 0;
		max-width: 18ch;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(48px, 7vw, 96px);
		line-height: 0.98;
	}
	.mega:global(.pre) {
		opacity: 0;
		transform: translateY(40px) scaleX(1.12);
	}
	.mega:global(.pre.in) {
		opacity: 1;
		transform: none;
		transition:
			opacity 0.5s,
			transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.sub {
		margin: 16px 0 48px;
		font-size: 18px;
		color: #4a5275;
	}

	/* Work */
	.work,
	.resources {
		background: #fff;
	}
	.shot {
		display: block;
		min-width: 0;
	}
	.frame {
		display: block;
		overflow: hidden;
		border-radius: 16px;
		border: 1px solid #d5d9ea;
	}
	.frame img {
		display: block;
		width: 100%;
		height: auto;
		transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.frame img.crop {
		aspect-ratio: 15 / 8;
		object-fit: cover;
		object-position: top;
	}
	.shot:hover img,
	.odera:hover img {
		transform: scale(1.04);
	}
	/* A cover slides off each screenshot. Clipping the image itself would hide it from the observer. */
	.frame {
		position: relative;
	}
	.frame:global(.pre)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		background: #12206b;
		transform-origin: right;
	}
	.odera .frame:global(.pre)::after {
		background: #3142a0;
	}
	.frame:global(.pre.in)::after {
		transform: scaleX(0);
		transition: transform 1s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.caption {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 20px;
		margin-top: 16px;
		color: #4a5275;
	}
	.caption strong {
		font-family: 'Bricolage Grotesque', sans-serif;
		font-size: 28px;
		color: #0e1533;
	}
	.pair {
		display: flex;
		flex-wrap: wrap;
		gap: 32px;
		margin-top: 48px;
	}
	.pair .shot {
		flex: 1 1 360px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.rows {
		margin-top: 48px;
		border-bottom: 1px solid #c3c9e4;
	}
	.rows li {
		border-top: 1px solid #c3c9e4;
	}
	.rows li > * {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 24px;
		padding: 18px 0;
		color: #4a5275;
		transition: padding 0.25s;
	}
	.rows a:hover {
		padding-inline: 16px;
		background: #f4f5fa;
	}
	.rows strong {
		font-size: 22px;
		color: #0e1533;
	}
	.rows li:global(.pre) {
		opacity: 0;
		transform: translateX(-40px);
	}
	.rows li:global(.pre.in) {
		opacity: 1;
		transform: none;
		transition: 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.own {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 40px;
		margin-top: 72px;
		padding: clamp(24px, 4vw, 48px);
		background: #12206b;
		color: #fff;
		border-radius: 24px;
	}
	.own > div {
		flex: 1 1 320px;
		min-width: 0;
	}
	.own h3 {
		margin: 0;
		font-weight: 800;
		font-stretch: 85%;
		font-size: clamp(34px, 4vw, 52px);
		line-height: 1.02;
	}
	.own p {
		margin: 12px 0 24px;
		color: #d9def7;
	}
	.own li {
		border-top: 1px solid #4d5fb8;
	}
	.own li a {
		display: block;
		padding: 14px 0;
		font-size: 18px;
		transition: transform 0.2s;
	}
	.own li a:hover {
		transform: translateX(8px);
	}
	.odera {
		flex: 1 1 340px;
		min-width: 0;
	}
	.odera img {
		aspect-ratio: 15 / 8;
		object-fit: cover;
		object-position: top;
	}
	.more {
		display: inline-block;
		margin-top: 8px;
		padding: 10px 0;
		font-weight: 700;
		text-decoration: underline;
	}

	/* Problems */
	.pains {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 32px;
	}
	.list {
		flex: 1.4 1 360px;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.list button {
		text-align: left;
		font-size: clamp(18px, 2vw, 23px);
		font-weight: 600;
		border: 0;
		border-top: 1px solid #c3c9e4;
		padding: 18px 16px;
		background: linear-gradient(#12206b, #12206b) no-repeat left / 0% 100%;
		transition:
			background-size 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			color 0.2s,
			padding 0.2s;
	}
	.list button:hover {
		padding-left: 26px;
	}
	.list button[aria-pressed='true'] {
		background-size: 100% 100%;
		color: #fff;
	}
	.answer {
		flex: 1 1 300px;
		min-width: 0;
		min-height: 320px;
		background: #fff;
		border-radius: 24px;
		padding: 36px;
		overflow: hidden;
	}
	.would {
		margin: 0;
		font-weight: 700;
		color: #4a5275;
	}
	.answer h3 {
		margin: 6px 0 16px;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-stretch: 85%;
		font-size: 40px;
		line-height: 1.05;
	}
	.answer p:not(.would) {
		margin: 0 0 20px;
		font-size: 18px;
	}

	/* 14 days */
	.proof {
		background: #12206b;
		color: #fff;
	}
	.proof .sub {
		max-width: 52ch;
		font-size: 20px;
		color: #d9def7;
	}
	.days {
		display: grid;
		grid-template-columns: repeat(14, minmax(0, 1fr));
		gap: 4px;
		margin-bottom: 40px;
	}
	.days i {
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		border-radius: 8px;
		background: #fff;
		color: #12206b;
		font-style: normal;
		font-weight: 700;
		font-size: clamp(9px, 1.6vw, 18px);
	}
	.days i:last-child {
		background: #f2b92c;
	}
	.days:global(.pre) i {
		opacity: 0.15;
		transform: scale(0.6);
	}
	.days:global(.pre.in) i {
		opacity: 1;
		transform: none;
		transition: 0.35s cubic-bezier(0.2, 1.8, 0.4, 1) calc(var(--i) * 110ms);
	}
	ol {
		list-style: none;
		margin: 0 0 48px;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 24px;
	}
	ol li {
		border-top: 4px solid #fff;
		padding-top: 18px;
	}
	ol li:last-child {
		border-color: #f2b92c;
	}
	ol strong {
		display: block;
		font-size: 22px;
	}
	ol span {
		color: #d9def7;
	}
	ol li:global(.pre) {
		opacity: 0;
		transform: translateY(32px);
	}
	ol li:global(.pre.in) {
		opacity: 1;
		transform: none;
		transition: 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.stack {
		margin: 56px 0 0;
		padding-top: 24px;
		border-top: 1px solid #4d5fb8;
		color: #d9def7;
	}

	/* Reviews */
	.voices {
		display: flex;
		flex-wrap: wrap;
		gap: 48px 64px;
	}
	.said {
		flex: 2 1 420px;
		min-width: 0;
	}
	blockquote {
		margin: 0;
		min-height: 4.8em;
		font-weight: 600;
		font-size: clamp(26px, 3.2vw, 42px);
		line-height: 1.2;
	}
	.who {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 28px;
	}
	.who button {
		font-size: 14px;
		font-weight: 600;
		border: 2px solid #12206b;
		border-radius: 999px;
		background: transparent;
		color: #12206b;
		padding: 11px 18px;
		transition: 0.2s;
	}
	.who button[aria-pressed='true'] {
		background: #12206b;
		color: #fff;
	}
	dl {
		flex: 1 1 260px;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-content: start;
		gap: 32px 16px;
	}
	dt {
		font-weight: 800;
		font-size: 52px;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	dd {
		margin: 4px 0 0;
	}

	/* FAQ and free things */
	.columns {
		display: flex;
		flex-wrap: wrap;
		gap: 48px 64px;
		padding-block: 80px;
	}
	.columns > div {
		flex: 1 1 320px;
		min-width: 0;
	}
	.columns h2 {
		margin: 0 0 12px;
		font-size: 32px;
		font-weight: 800;
	}
	details,
	.links li {
		border-top: 1px solid #c3c9e4;
	}
	summary {
		padding: 16px 0;
		font-weight: 700;
		cursor: pointer;
	}
	details p {
		margin: 0 0 18px;
		color: #4a5275;
	}
	.links a {
		display: block;
		padding: 14px 0;
		font-weight: 700;
	}
	.links a:hover {
		text-decoration: underline;
	}
	.updates {
		background: none;
		border: 0;
		padding: 10px 0;
		font-weight: 700;
		text-decoration: underline;
		margin-block: 8px 12px;
	}

	/* Closing */
	.closer {
		background: #12206b;
		color: #fff;
		padding-block: 96px;
	}
	.closer h2 {
		margin: 0 0 36px;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(56px, 10vw, 136px);
		line-height: 0.95;
	}
	.closer em {
		font-style: normal;
		display: inline-block;
		transform-origin: bottom;
	}
	/* "slow" draws itself up, then settles. Transform only, so nothing around it moves. */
	.closer h2:global(.pre.in) em {
		animation: slow 2.4s ease-in-out 3;
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(0.7em) rotate(4deg) scaleX(1.12);
		}
	}
	@keyframes slow {
		50% {
			transform: scaleY(1.25);
			color: #f2b92c;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.row span {
			animation: none;
		}
		.home * {
			transition: none;
		}
	}
</style>
