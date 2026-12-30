<script lang="ts" module>
	// Real coordinates (the same ones each page puts in its structured data).
	const places = [
		{ id: 'abuja', name: 'Abuja', lat: 9.076, lon: 7.399 },
		{ id: 'lagos', name: 'Lagos', lat: 6.524, lon: 3.379 },
		{ id: 'port-harcourt', name: 'Port Harcourt', lat: 4.816, lon: 7.05 },
		{ id: 'kano', name: 'Kano', lat: 12.002, lon: 8.592 },
		{ id: 'ibadan', name: 'Ibadan', lat: 7.378, lon: 3.947 },
		{ id: 'enugu', name: 'Enugu', lat: 6.524, lon: 7.522 },
		{ id: 'kaduna', name: 'Kaduna', lat: 10.522, lon: 7.438 },
		{ id: 'benin-city', name: 'Benin City', lat: 6.335, lon: 5.604 }
	];
	// Same scale north to south and east to west, so relative positions stay true.
	const points = places.map((p) => ({
		...p,
		x: Math.round((p.lon - 3.379) * 59.3) + 16,
		y: Math.round((12.002 - p.lat) * 60) + 24
	}));
	const hub = points[0];

	export { plot };
</script>

<script lang="ts">
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	type Block = { title: string; text: string };
	type Props = {
		city: string;
		breadcrumbs: { name: string; url: string; current?: boolean }[];
		h1: string;
		lead: string;
		ctas: { href: string; label: string }[];
		local: Block & { link: string };
		prices: { label: string; value: string }[];
		build: { title: string; intro: string; items: string[] };
		why: Block;
		tools?: { title: string; intro: string; items: { href: string; label: string; text: string }[] };
		cases?: { title: string; items: Block[] };
		call: Block & { button: string };
		notes: Block[];
		faqs: { question: string; answer: string }[];
		talk?: string;
	};
	let {
		city,
		breadcrumbs,
		h1,
		lead,
		ctas,
		local,
		prices,
		build,
		why,
		tools,
		cases,
		call,
		notes,
		faqs,
		talk
	}: Props = $props();
</script>

<!-- `current` is the city to highlight; leave it empty to show every line from Abuja. -->
{#snippet plot(current: string = '')}
	<figure class="plot">
		<svg viewBox="0 0 440 480" role="group" aria-label="Where the cities sit relative to Abuja">
			{#each points.slice(1) as p (p.id)}
				<line
					class:on={!current || current === 'abuja' || current === p.id}
					x1={hub.x}
					y1={hub.y}
					x2={p.x}
					y2={p.y}
					pathLength="1"
				/>
			{/each}
			{#each points as p (p.id)}
				<a href="/locations/{p.id}-web-design" aria-current={current === p.id ? 'page' : undefined}>
					<circle class="hit" cx={p.x} cy={p.y} r="20" />
					<circle class="dot" class:home={p.id === 'abuja'} cx={p.x} cy={p.y} r={current === p.id ? 13 : 7} />
					<text x={p.x + (current === p.id ? 19 : 13)} y={p.y + 6}>{p.name}</text>
				</a>
			{/each}
		</svg>
		<figcaption>Cities placed by their coordinates. Lines run from Abuja, where RyderTech is based.</figcaption>
	</figure>
{/snippet}

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="brand">
	<div class="hero city-hero">
		<div class="wrap">
			<div class="crumbs"><Breadcrumbs items={breadcrumbs} /></div>
			<div class="top">
				<div>
					<h1>{h1}</h1>
					<p class="lead">{lead}</p>
					<p class="ctas">
						{#each ctas as c, i (c.href)}
							<a class="pill {i ? 'ghost' : 'solid'}" href={c.href}>{c.label}</a>
						{/each}
					</p>
				</div>
				{@render plot(city)}
			</div>
		</div>
	</div>

	<section class="wrap pad split">
		<div>
			<h2 class="mid">{local.title}</h2>
			<p class="sub">{local.text}</p>
			<a class="pill fill" href="/contact">{local.link}</a>
		</div>
		<dl>
			{#each prices as p (p.label)}
				<div>
					<dt>{p.label}</dt>
					<dd>{p.value}</dd>
				</div>
			{/each}
		</dl>
	</section>

	<section class="band">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>{build.title}</h2>
			<p class="sub">{build.intro}</p>
			<ul class="builds">
				{#each build.items as item (item)}
					<li>{item}</li>
				{/each}
			</ul>
		</div>
	</section>

	<section class="wrap pad split">
		<div>
			<h2 class="mid">{why.title}</h2>
			<p class="body">{why.text}</p>
		</div>
		<div class="notes">
			{#each notes as n (n.title)}
				<div>
					<h3>{n.title}</h3>
					<p>{n.text}</p>
				</div>
			{/each}
		</div>
	</section>

	{#if tools}
		<section class="tools">
			<div class="wrap pad">
				<h2 class="mid">{tools.title}</h2>
				<p class="sub">{tools.intro}</p>
				<ul>
					{#each tools.items as t (t.href)}
						<li><a href={t.href}>{t.label}</a> <span>{t.text}</span></li>
					{/each}
				</ul>
			</div>
		</section>
	{/if}

	{#if cases}
	<section class="wrap pad">
		<h2 class="mid">{cases.title}</h2>
		<div class="cases">
			{#each cases.items as c (c.title)}
				<article>
					<h3>{c.title}</h3>
					<p>{c.text}</p>
				</article>
			{/each}
		</div>
	</section>
	{/if}

	<section class="wrap faq">
		<h2 class="mid">Frequently asked questions</h2>
		{#each faqs as f (f.question)}
			<details>
				<summary>{f.question}</summary>
				<p>{f.answer}</p>
			</details>
		{/each}
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>{call.title}</h2>
			<p>{call.text}</p>
			<div class="ctas">
				<a class="pill solid" href="/contact">{call.button}</a>
				<a class="pill ghost" href="tel:+2349033147769">Call: +234 903 314 7769</a>
			</div>
			{#if talk}
				<p class="talk"><a href="/contact">{talk}</a></p>
			{/if}
		</div>
	</section>
</div>

<style>
	.city-hero {
		padding-top: 104px;
	}
	.crumbs :global(nav) {
		padding-inline: 0;
		margin-bottom: 24px;
	}
	.crumbs :global(a),
	.crumbs :global(span),
	.crumbs :global(svg) {
		color: #d9def7;
	}
	.top {
		display: grid;
		gap: 48px;
		align-items: center;
	}
	.top > * {
		min-width: 0;
	}
	.city-hero h1 {
		font-size: clamp(min(46px, 12vw), 6vw, 82px);
		overflow-wrap: break-word;
	}
	.lead {
		margin: 24px 0 28px;
	}
	@media (min-width: 960px) {
		.top {
			grid-template-columns: 1.25fr 1fr;
		}
	}

	/* City plot */
	.plot {
		width: 100%;
		max-width: 440px;
		margin: 0 auto;
	}
	.plot svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.plot line {
		stroke: #3a4aa0;
		stroke-width: 2;
		stroke-dasharray: 3 5;
	}
	.plot line.on {
		stroke: #f2b92c;
		stroke-width: 3;
		stroke-dasharray: 1;
		animation: draw 1.2s ease-out both;
	}
	.plot .hit {
		fill: transparent;
	}
	.plot .dot {
		fill: #8c9be0;
	}
	.plot .dot.home {
		fill: #fff;
	}
	.plot a[aria-current] .dot {
		fill: #f2b92c;
		stroke: #fff;
		stroke-width: 3;
	}
	.plot text {
		fill: #d9def7;
		font-size: 17px;
		font-weight: 600;
	}
	.plot a[aria-current] text {
		fill: #fff;
		font-size: 22px;
		font-weight: 700;
	}
	.plot a:hover text,
	.plot a:focus-visible text {
		fill: #35c6e8;
		text-decoration: underline;
	}
	figcaption {
		margin-top: 8px;
		font-size: 14px;
		color: #b4bce8;
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
	}

	.split {
		display: grid;
		gap: 40px 72px;
		align-items: start;
	}
	.split > * {
		min-width: 0;
	}
	@media (min-width: 900px) {
		.split {
			grid-template-columns: 1fr 1fr;
		}
	}
	.mid {
		margin: 0 0 16px;
		font-size: clamp(34px, 4.5vw, 56px);
		font-weight: 800;
		font-stretch: 82%;
		line-height: 1.02;
	}
	.split .sub {
		margin-bottom: 24px;
	}
	dl {
		margin: 0;
	}
	dl div {
		padding: 20px 0;
		border-top: 3px solid #12206b;
	}
	dt {
		font-weight: 600;
		color: #4a5275;
	}
	dd {
		margin: 4px 0 0;
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: clamp(28px, 3.6vw, 42px);
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1.1;
	}

	.band {
		background: #f2b92c;
	}
	.band .sub {
		color: #0e1533;
	}
	.builds {
		columns: 2 320px;
		column-gap: 56px;
	}
	.builds li {
		break-inside: avoid;
		padding: 18px 0;
		border-top: 2px solid #0e1533;
		font-size: 22px;
		font-weight: 600;
		line-height: 1.3;
	}
	.body {
		margin: 0;
		font-size: 19px;
	}
	.notes {
		display: grid;
		gap: 28px;
	}
	.notes h3,
	.cases h3 {
		margin: 0 0 6px;
		font-size: 24px;
		font-weight: 800;
		font-stretch: 85%;
		line-height: 1.15;
	}
	.notes p,
	.cases p {
		margin: 0;
		color: #4a5275;
	}

	.tools {
		background: #e4e7f3;
	}
	.tools li {
		padding: 20px 0;
		border-top: 2px solid #12206b;
	}
	.tools a {
		display: inline-block;
		margin-right: 12px;
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: clamp(26px, 4vw, 44px);
		font-weight: 800;
		font-stretch: 80%;
		color: #12206b;
		text-decoration: underline;
		text-underline-offset: 6px;
	}

	.cases {
		display: grid;
		gap: 32px 72px;
		margin-top: 32px;
	}
	@media (min-width: 800px) {
		.cases {
			grid-template-columns: 1fr 1fr;
		}
	}
	.cases article {
		border-left: 6px solid #35c6e8;
		padding-left: 20px;
	}

	.faq {
		padding-bottom: 96px;
	}
	details {
		border-top: 2px solid #12206b;
	}
	summary {
		padding: 20px 0;
		font-size: 20px;
		font-weight: 700;
		cursor: pointer;
	}
	details p {
		max-width: 70ch;
		margin: 0 0 24px;
		color: #4a5275;
	}
	.closer .talk {
		margin: 28px 0 0;
		font-size: 17px;
		text-decoration: underline;
	}
</style>
