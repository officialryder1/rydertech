<script lang="ts">
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	const stats = [
		{ value: '100+', label: 'Products shipped' },
		{ value: '50+', label: 'Clients served' },
		{ value: '99%', label: 'Client satisfaction' },
		{ value: 'Worldwide', label: 'Remote delivery' }
	];

	const regions = [
		{ id: 'abuja', name: 'Abuja', note: 'HQ: strategy and delivery' },
		{ id: 'lagos', name: 'Lagos', note: 'Commercial and fintech hub' },
		{ id: 'ph', name: 'Port Harcourt', note: 'Enterprise and energy' },
		{ id: 'remote', name: 'Remote / Worldwide', note: 'Async, borderless delivery' }
	];

	const values = [
		{ title: 'Outcome obsession', description: 'We measure success by the result, not the deliverable: revenue, efficiency and growth.' },
		{ title: 'Craft', description: 'Senior engineers and designers. No shortcuts, no template slop. Every line earns its place.' },
		{ title: 'Trust and discretion', description: 'NDA-grade handling of your data, your IP and the details you would not post publicly.' },
		{ title: 'Global standard', description: 'We build to the bar of the best studios in the world, then price for the markets we know best.' }
	];

	const process = [
		{ title: 'Discover', description: 'We pressure-test the idea, map the users and define what winning looks like in numbers.' },
		{ title: 'Design', description: 'Product thinking and interface design that feel inevitable: fast, clear and on-brand.' },
		{ title: 'Build', description: 'Modern web, mobile and cloud stacks, with AI where it actually moves the needle.' },
		{ title: 'Scale', description: 'We ship, measure and harden, then hand you the keys with docs and a path to scale.' }
	];

	// Real founder only; disciplines are shown as functions, not invented people.
	const disciplines = [
		{ name: 'Engineering', note: 'Web, mobile and cloud' },
		{ name: 'AI and ML', note: 'LLMs, vision, automation' },
		{ name: 'Product design', note: 'Research and interface' },
		{ name: 'Client success', note: 'Delivery and support' }
	];
</script>

<svelte:head>
	<meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />
	<meta name="twitter:card" content="summary_large_image" />
	<title>About RyderTech - Software & AI Studio, Built for the World</title>
	<link rel="canonical" href="https://www.rydertech.ng/about" />
	<meta name="description" content="RyderTech is a software and AI studio born in Nigeria and built for a global stage - engineering web, mobile, and AI products that compete worldwide." />
	<meta property="og:title" content="About RyderTech - Software & AI Studio" />
	<meta property="og:description" content="Born in Nigeria. Built for the world. We engineer web, mobile, and AI products that compete on a global stage." />
	<meta property="og:url" content="https://www.rydertech.ng/about" />
	<meta name="twitter:card" content="summary_large_image" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="brand about">
	<div class="hero">
		<section class="wrap split">
			<div>
				<h1>
					<span class="row"><span style="--d: 0">Born in</span> <span style="--d: 1">Africa.</span></span>
					<span class="row"><span style="--d: 2">Built for</span> <span style="--d: 3">the <em>world.</em></span></span>
				</h1>
				<p class="lead">
					RyderTech is a software and AI studio. We engineer web, mobile and cloud products to a global standard, then ship them
					from Lagos to London, Abuja to anywhere.
				</p>
				<p class="ctas">
					<a class="pill solid" href="/contact">Start a project</a>
					<a class="pill ghost" href="/work">See our work</a>
				</p>
			</div>

			<div class="reach">
				<h2>Where we build</h2>
				<div class="orbit">
					<i class="ring outer" aria-hidden="true"></i>
					<i class="ring inner" aria-hidden="true"></i>
					<i class="sweep" aria-hidden="true"></i>
					<ul>
						{#each regions as r (r.id)}
							<li class={r.id}><strong>{r.name}</strong> <span>{r.note}</span></li>
						{/each}
					</ul>
				</div>
				<p>Local roots, borderless delivery. We work in your timezone when it matters and async when it doesn't.</p>
			</div>
		</section>

		<dl class="wrap stats">
			{#each stats as s (s.label)}
				<div>
					<dt>{s.label}</dt>
					<dd>{s.value}</dd>
				</div>
			{/each}
		</dl>
	</div>

	<section class="wrap pad">
		<h2 class="mega" use:reveal>A global bar and a founder's obsession</h2>
		<div class="story">
			<p class="belief">
				Businesses in Nigeria and across Africa deserve software as sharp, fast and reliable as anything shipped from Silicon
				Valley or London, without the enterprise price tag or the hand-off to juniors.
			</p>
			<div>
				<p>RyderTech started with that simple, stubborn belief.</p>
				<p>
					Six years on, we engineer production-grade web apps, mobile products and AI systems for founders, enterprises and
					governments, with the same discipline we'd demand for our own company.
				</p>
				<p>We are not an agency that disappears after launch. We are the technical co-founder you wish you'd hired earlier.</p>
			</div>
		</div>
	</section>

	<section class="white">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>Four standards we never trade</h2>
			<p class="sub">They show up in every engagement, from first call to final deploy.</p>
			<ul class="values">
				{#each values as v (v.title)}
					<li>
						<h3>{v.title}</h3>
						<p>{v.description}</p>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<section class="wrap pad">
		<h2 class="mega" use:reveal>From idea to scale, in four moves</h2>
		<p class="sub">A clear, senior-led process. No mystery, no junior gap.</p>
		<ol class="moves" use:reveal>
			{#each process as p, i (p.title)}
				<li style="--i: {i}">
					<span class="n">{i + 1}</span>
					<h3>{p.title}</h3>
					<p>{p.description}</p>
				</li>
			{/each}
		</ol>
	</section>

	<section class="white">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>Senior by default</h2>
			<p class="sub">The people who own your outcome, and the disciplines behind every build.</p>
			<div class="team">
				<div class="founder">
					<span class="initials" aria-hidden="true">VK</span>
					<h3>Victor Kenneth N</h3>
					<p class="role">Founder and CEO</p>
					<p>6+ years building software and the companies behind it. Sets the bar for craft and client outcomes.</p>
				</div>
				<ul class="disciplines">
					{#each disciplines as d (d.name)}
						<li><h3>{d.name}</h3> <span>{d.note}</span></li>
					{/each}
				</ul>
			</div>
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Let's build something the world notices.</h2>
			<p>Tell us what you're making. We'll show you exactly how we'd ship it, with the same bar we hold for every client.</p>
			<div class="ctas">
				<a class="pill solid" href="/contact">Start your project</a>
				<a class="pill ghost" href="mailto:rydertech.ng@gmail.com">rydertech.ng@gmail.com</a>
			</div>
		</div>
	</section>
</div>

<style>
	.split {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 56px 48px;
		align-items: center;
	}
	@media (min-width: 960px) {
		.split {
			grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		}
	}
	h1 em {
		font-style: normal;
		color: #f2b92c;
	}
	.lead {
		margin: 28px 0;
	}

	/* Reach: Abuja at the centre, the rest orbiting it. */
	.reach {
		width: 100%;
		max-width: 480px;
		justify-self: center;
		text-align: center;
	}
	.reach h2 {
		margin: 0 0 16px;
		font-size: 24px;
		font-weight: 800;
	}
	.reach > p {
		margin: 16px 0 0;
		font-size: 15px;
		color: #d9def7;
	}
	.orbit {
		position: relative;
		aspect-ratio: 1;
		container-type: inline-size;
	}
	.ring,
	.sweep {
		position: absolute;
		border-radius: 50%;
	}
	.ring {
		border: 2px solid #3142a0;
	}
	.outer {
		inset: 6%;
		border-style: dashed;
	}
	.inner {
		inset: 24%;
	}
	.sweep {
		inset: 6%;
		background: conic-gradient(transparent 70%, rgb(53 198 232 / 0.35));
		animation: turn 8s linear infinite;
	}
	.orbit li {
		position: absolute;
		translate: -50% -50%;
		display: grid;
		width: max-content;
		max-width: 44%;
		padding: 8px 12px;
		border-radius: 14px;
		background: #fff;
		color: #12206b;
		line-height: 1.2;
	}
	.orbit strong {
		font-size: clamp(13px, 4cqi, 17px);
	}
	.orbit span {
		font-size: clamp(11px, 2.8cqi, 13px);
		color: #4a5275;
	}
	.orbit .abuja {
		left: 50%;
		top: 50%;
		background: #f2b92c;
	}
	.orbit .abuja span {
		color: #0e1533;
	}
	.orbit .lagos {
		left: 24%;
		top: 27%;
	}
	.orbit .ph {
		left: 76%;
		top: 69%;
	}
	.orbit .remote {
		left: 36%;
		top: 91%;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
		margin-block: 64px 0;
	}
	@media (min-width: 760px) {
		.stats {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.stats div {
		display: flex;
		flex-direction: column-reverse;
		justify-content: flex-end;
		border-top: 2px solid #3142a0;
		padding-top: 12px;
	}
	.stats dd {
		margin: 0;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(32px, 5vw, 56px);
		line-height: 1.1;
	}
	.stats dt {
		font-size: 14px;
		color: #d9def7;
	}

	.story {
		display: grid;
		gap: 24px 64px;
		margin-top: 40px;
		font-size: 18px;
	}
	.story p {
		margin: 0 0 16px;
	}
	.story .belief {
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 600;
		font-size: clamp(24px, 3vw, 34px);
		line-height: 1.25;
		color: #12206b;
	}
	@media (min-width: 860px) {
		.story {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
	}

	.white {
		background: #fff;
	}

	.values li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 8px 32px;
		padding: 28px 0;
		border-top: 1px solid #c3c9e4;
	}
	.values h3 {
		flex: 1 1 320px;
		margin: 0;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(32px, 4.5vw, 52px);
		line-height: 1.05;
		color: #12206b;
	}
	.values p {
		flex: 1 1 320px;
		margin: 0;
		font-size: 18px;
		color: #4a5275;
	}

	/* The four moves step upward on wide screens. */
	.moves {
		display: grid;
		gap: 32px 24px;
		align-items: end;
	}
	.moves li {
		position: relative;
		padding-top: 24px;
	}
	.moves li::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: 6px;
		background: #12206b;
		transform-origin: left;
	}
	.moves:global(.pre) li::before {
		transform: scaleX(0);
	}
	.moves:global(.pre.in) li::before {
		transform: none;
		transition: transform 0.45s cubic-bezier(0.6, 0, 0.3, 1) calc(var(--i) * 250ms);
	}
	@media (min-width: 860px) {
		.moves {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.moves li {
			padding-bottom: calc(var(--i) * 40px);
		}
	}
	.n {
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-size: 56px;
		line-height: 1;
		color: #3142a0;
	}
	.moves h3 {
		margin: 8px 0 4px;
		font-size: 28px;
		font-weight: 800;
		font-stretch: 85%;
	}
	.moves p {
		margin: 0;
		color: #4a5275;
	}

	.team {
		display: grid;
		gap: 40px 64px;
		align-items: start;
	}
	@media (min-width: 860px) {
		.team {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
	}
	.founder {
		padding: 32px;
		border-radius: 24px;
		background: #12206b;
		color: #fff;
	}
	.initials {
		display: block;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-stretch: 80%;
		font-size: 112px;
		line-height: 1;
		color: #f2b92c;
	}
	.founder h3 {
		margin: 16px 0 0;
		font-size: 32px;
		font-weight: 800;
	}
	.role {
		margin: 0 0 12px;
		font-weight: 700;
		color: #35c6e8;
	}
	.founder p:last-child {
		margin: 0;
		color: #d9def7;
	}
	.disciplines li {
		padding: 20px 0;
		border-top: 1px solid #c3c9e4;
	}
	.disciplines h3 {
		margin: 0;
		font-size: 30px;
		font-weight: 800;
		font-stretch: 85%;
	}
	.disciplines span {
		color: #4a5275;
	}
	.closer .pill {
		max-width: 100%;
		overflow-wrap: anywhere;
	}

	@keyframes turn {
		to {
			rotate: 1turn;
		}
	}
</style>
