<script lang="ts">
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	const niche = 'Fintech & WealthTech';
	const painPoints = [
		{ title: 'Compliance-First', desc: "HIPAA and SOC2 isn't an afterthought for us." },
		{ title: 'Sub-Second Latency', desc: 'Engineered for high-frequency financial data.' },
		{ title: 'Legacy Migration', desc: 'Moving COBOL/Old SQL to modern cloud infra.' }
	];

	// Guilloche: the engraved line work on banknotes, drawn as rotated copies of one wavy ring.
	function ring(radius: number, depth: number, waves: number) {
		let d = '';
		for (let i = 0; i <= 360; i += 2) {
			const a = (i * Math.PI) / 180;
			const r = radius + depth * Math.sin(a * waves);
			d += `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
		}
		return d + 'Z';
	}
	const rosette = [
		{ d: ring(168, 24, 18), copies: 6, step: 20 / 6, color: '#35c6e8' },
		{ d: ring(112, 28, 12), copies: 6, step: 5, color: '#f2b92c' },
		{ d: ring(58, 20, 8), copies: 5, step: 9, color: '#fff' }
	];
</script>

<svelte:head>
	<meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />
	<meta name="twitter:card" content="summary_large_image" />
	<title>Fintech and Wealthtech Software Development | RyderTech</title>
	<link rel="canonical" href="https://www.rydertech.ng/services/fintech-and-wealthtech" />
	<meta name="description" content="Software engineering for fintech and wealthtech companies from RyderTech in Abuja: fast, secure platforms and legacy system migration." />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="brand fintech">
	<div class="hero">
		<svg class="rosette" viewBox="-200 -200 400 400" aria-hidden="true" focusable="false">
			{#each rosette as band, b (b)}
				<g class="band" stroke={band.color}>
					{#each { length: band.copies } as _, i (i)}
						<path d={band.d} transform="rotate({i * band.step})" />
					{/each}
				</g>
			{/each}
		</svg>
		<section class="wrap">
			<p class="niche">2026 {niche} Specialized Agency</p>
			<h1>
				<span class="row"><span style="--d: 0">Stop building</span></span>
				<span class="row"><span style="--d: 1">apps that</span></span>
				<span class="row"><span style="--d: 2" class="gold">break at scale.</span></span>
			</h1>
			<p class="lead">
				RyderTech provides specialized engineering for {niche} companies who need more than just "clean code." We build
				mission-critical infrastructure.
			</p>
			<p class="ctas">
				<a class="pill solid" href="/contact">Get a tech audit</a>
				<a class="pill ghost" href="/work">View case studies</a>
			</p>
		</section>
	</div>

	<section class="wrap pad story">
		<div>
			<h2 class="mega" use:reveal>The "success trap"</h2>
			<p>
				Growth is great until your infrastructure can't keep up. We see it constantly: brilliant companies held hostage by
				tech debt. RyderTech was founded to break that cycle.
			</p>
		</div>
	</section>

	<section class="ledger">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>Why generalist agencies fail {niche}</h2>
			<ul use:reveal>
				{#each painPoints as item, i (item.title)}
					<li style="--i: {i}">
						<h3>{item.title}</h3>
						<p>{item.desc}</p>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<section class="wrap pad tactical">
		<div>
			<h2 class="mega" use:reveal>Tactical engineering</h2>
			<p>
				We don't just throw developers at a problem. We embed deeply into your business logic to ensure every line of code we
				write adds to your bottom line.
			</p>
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Ready to scale your platform?</h2>
			<p>Book a 15-minute engineering consult. No sales pitch, just a technical deep dive into your roadmap.</p>
			<div class="ctas">
				<a class="pill solid" href="/contact">Schedule discovery call</a>
			</div>
		</div>
	</section>
</div>

<style>
	.hero {
		position: relative;
		overflow: hidden;
	}
	.hero section {
		position: relative;
	}
	.niche {
		margin: 0 0 20px;
		font-weight: 600;
		color: #35c6e8;
	}
	.gold {
		color: #f2b92c;
	}
	.lead {
		margin: 28px 0;
	}

	/* Sits faintly in the corner on phones, comes forward beside the headline on wide screens. */
	.rosette {
		position: absolute;
		top: 40px;
		right: -180px;
		width: 460px;
		height: 460px;
		fill: none;
		stroke-width: 0.6;
		opacity: 0.25;
		pointer-events: none;
	}
	@media (min-width: 1000px) {
		.rosette {
			top: 50%;
			right: max(-60px, calc(50% - 660px));
			width: 600px;
			height: 600px;
			margin-top: -280px;
			opacity: 0.85;
		}
	}
	.band {
		animation: spin 90s linear infinite;
	}
	.band:nth-child(2) {
		animation-direction: reverse;
	}

	.story,
	.tactical {
		display: grid;
		gap: 48px;
		align-items: center;
	}
	
	.story > div,
	.tactical > div {
		min-width: 0;
	}
	.story p,
	.tactical p {
		max-width: 52ch;
		margin: 24px 0 0;
		font-size: 20px;
		color: #4a5275;
	}

	/* Account book: ruled lines, a red margin, one entry per row. */
	.ledger {
		background: #fff;
	}
	.ledger ul {
		margin-top: 56px;
		border-top: 4px double #12206b;
		border-bottom: 4px double #12206b;
	}
	.ledger li {
		position: relative;
		display: grid;
		gap: 8px 32px;
		align-items: baseline;
		padding: 28px 0 28px 24px;
	}
	.ledger li::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: 4px;
		border-inline: 1px solid #c4475a;
	}
	.ledger li::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		height: 1px;
		background: #c3c9e4;
		transform-origin: left;
	}
	.ledger li:last-child::after {
		display: none;
	}
	@media (min-width: 800px) {
		.ledger li {
			grid-template-columns: 1fr 1fr;
		}
	}
	.ledger h3 {
		margin: 0;
		font-size: clamp(30px, 4vw, 48px);
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1.05;
		color: #12206b;
	}
	.ledger p {
		margin: 0;
		font-size: 18px;
	}
	.ledger ul:global(.pre) li > * {
		opacity: 0;
		transform: translateX(-24px);
	}
	.ledger ul:global(.pre.in) li > * {
		opacity: 1;
		transform: none;
		transition:
			opacity 0.5s calc(var(--i) * 160ms),
			transform 0.5s calc(var(--i) * 160ms);
	}


	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
