<script lang="ts">
	import { topics, topicOf, related } from '$lib/blog/topics';
	import { labsTool } from '$lib/blog/tools';
	import { snippet } from '$lib/seo';
	import { toDateKey } from '$lib/postPublish';
	import '$lib/styles/brand.css';

	let { data } = $props();

	// Derived, not destructured: moving between articles reuses this component.
	const slug = $derived(data.slug);
	const meta: any = $derived(data.post.metadata);
	const Body = $derived(data.post.default);

	const topic = $derived(topics.find((t) => t.id === topicOf(meta.category))!);
	const seoTitle = $derived(meta.seoTitle || meta.title);
	const summary = $derived(meta.excerpt || meta.description || '');
	const author = $derived(meta.author || 'RyderTech');
	const day = $derived(toDateKey(meta.date ?? meta.published));
	const tool = $derived(labsTool(meta.labs_tool));
	const more = $derived(related((data as any).posts as any[], slug));

	// Always the real origin: $page.url can be a build placeholder.
	const url = $derived(`https://www.rydertech.ng/blog/${slug}`);
	// Inline `data:` pictures cannot be shared, so those posts get the generated card too.
	const shareImage = $derived(
		meta.image && !meta.image.startsWith('data:')
			? new URL(meta.image, 'https://www.rydertech.ng').href
			: `https://www.rydertech.ng/api/og?title=${encodeURIComponent(meta.title)}&tag=${encodeURIComponent((meta.category || 'Blog').toUpperCase())}`
	);
	// Our own pictures load from whichever host is serving the page.
	const image = $derived(meta.image?.replace('https://www.rydertech.ng/', '/'));

	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'BlogPosting',
			headline: meta.title,
			description: summary,
			datePublished: day,
			dateModified: day,
			author: { '@type': 'Organization', name: author },
			publisher: {
				'@type': 'Organization',
				name: 'RyderTech',
				logo: { '@type': 'ImageObject', url: 'https://www.rydertech.ng/og-image.jpg' }
			},
			mainEntityOfPage: { '@type': 'WebPage', '@id': url },
			keywords: (meta.tags || []).join(', '),
			articleSection: meta.category,
			image: [shareImage, 'https://www.rydertech.ng/og-image.jpg']
		}).replace(/</g, '\\u003c')
	);

	const share = $derived([
		['WhatsApp', `https://wa.me/?text=${encodeURIComponent(`${meta.title} ${url}`)}`],
		['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`],
		['X', `https://twitter.com/intent/tweet?text=${encodeURIComponent(meta.title)}&url=${encodeURIComponent(url)}`]
	]);

	let copied = $state(false);
	async function copyLink() {
		try {
			await navigator.clipboard.writeText(url);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {
			prompt('Copy this link:', url);
		}
	}

	const formatDay = (d: string) =>
		d
			? new Date(d).toLocaleDateString('en-GB', {
					day: 'numeric',
					month: 'short',
					year: 'numeric',
					timeZone: 'UTC'
				})
			: '';

	let sections = $state<{ id: string; text: string }[]>([]);
	let current = $state('');
	let progress = $state(0);
	// The contents list starts open beside the article and closed above it on phones.
	let wide = $state(true);

	// Builds the contents list from the article's own headings and follows the reader.
	function outline(node: HTMLElement) {
		const heads = [...node.querySelectorAll('h2')];
		sections = heads.map((h, i) => {
			h.id ||= `s${i + 1}-${h.textContent!.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
			return { id: h.id, text: h.textContent!.trim() };
		});
		const follow = () => {
			const box = node.getBoundingClientRect();
			progress = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
			current = heads.filter((h) => h.getBoundingClientRect().top < 140).at(-1)?.id ?? heads[0]?.id ?? '';
		};
		wide = matchMedia('(min-width: 1001px)').matches;
		follow();
		addEventListener('scroll', follow, { passive: true });
		return { destroy: () => removeEventListener('scroll', follow) };
	}

	const hideBroken = (e: Event) => ((e.currentTarget as HTMLImageElement).style.display = 'none');
</script>

<svelte:head>
	<!-- Long headlines drop the brand so search results show more of them. -->
	<title>{seoTitle.length > 53 ? seoTitle : `${seoTitle} | RyderTech`}</title>
	<meta name="description" content={snippet(summary)} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={meta.title} />
	<meta property="og:description" content={snippet(summary)} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={shareImage} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={meta.title} />
	<meta name="twitter:description" content={snippet(summary)} />
	<meta name="twitter:image" content={shareImage} />
	<meta
		name="robots"
		content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
	/>
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="progress" style="transform:scaleX({progress})" aria-hidden="true"></div>

<article class="brand">
	<header class="hero" class:with-image={image}>
		<div class="wrap head">
			<p class="crumb"><a href="/blog">Blog</a> / {topic.name}</p>
			<h1>{meta.title}</h1>
			{#if summary}<p class="lead">{summary}</p>{/if}
			<p class="byline">
				{author}{day ? `, ${formatDay(day)}` : ''}{meta.readTime ? `, ${meta.readTime}` : ''}
			</p>
		</div>
	</header>

	{#if image}
		<div class="wrap">
			{#key slug}
				<img class="cover" src={image} alt="" onerror={hideBroken} />
			{/key}
		</div>
	{/if}

	<div class="wrap layout">
		<aside class="rail">
			{#if sections.length > 1}
				<nav aria-label="In this article">
					<details open={wide}>
						<summary>In this article</summary>
						<ul>
							{#each sections as s}
								<li><a href="#{s.id}" aria-current={current === s.id || undefined}>{s.text}</a></li>
							{/each}
						</ul>
					</details>
				</nav>
			{/if}
			<div class="tool">
				<h2>{tool ? tool.name : 'Free tools'}</h2>
				<p>{tool ? tool.desc : 'Calculators and checkers for your business. No signup.'}</p>
				<a href={tool ? `/labs/${tool.slug}` : '/labs'}>{tool ? 'Try it free' : 'See the tools'}</a>
			</div>
		</aside>

		<div class="column">
			{#key slug}
				<div class="article-body" use:outline><Body /></div>
			{/key}

			<div class="share">
				<span>Share this article</span>
				{#each share as [name, href]}
					<a {href} target="_blank" rel="noopener noreferrer">{name}</a>
				{/each}
				<button type="button" onclick={copyLink}>{copied ? 'Link copied' : 'Copy link'}</button>
			</div>

			{#if meta.tags?.length}
				<p class="tags">Filed under {meta.tags.join(', ')}</p>
			{/if}
		</div>
	</div>

	{#if more.length}
		<section class="more" aria-labelledby="more-title">
			<div class="wrap">
				<h2 id="more-title">Read next</h2>
				<ul>
					{#each more as post (post.slug)}
						<li>
							<a href="/blog/{post.slug}">
								<span class="topic" style="color:{topics.find((t) => t.id === topicOf(post.category))!.colour}">
									{topics.find((t) => t.id === topicOf(post.category))!.name}
								</span>
								<h3>{post.title}</h3>
								<span class="when">{formatDay(toDateKey(post.date ?? post.published))}</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		</section>
	{/if}

	<section class="closer">
		<div class="wrap">
			<h2>Want this working in your business?</h2>
			<p>Tell us where you are stuck and we will tell you what we would build first.</p>
			<div class="ctas">
				<a
					class="pill solid"
					href="https://wa.me/2349033147769?text={encodeURIComponent(`Hello RyderTech, I read "${meta.title}" and want to talk about a project.`)}"
					target="_blank"
					rel="noopener noreferrer">Chat on WhatsApp</a
				>
				{#if tool}
					<a class="pill ghost" href="/labs/{tool.slug}">Try the {tool.name}</a>
				{:else}
					<a class="pill ghost" href="/contact">Start a project</a>
				{/if}
			</div>
		</div>
	</section>
</article>

<style>
	.progress {
		position: fixed;
		inset: 0 0 auto;
		height: 4px;
		background: #f2b92c;
		transform-origin: left;
		z-index: 60;
	}
	.brand {
		background: #fff;
	}

	.brand .hero.with-image {
		padding-bottom: 136px;
	}
	.head {
		max-width: 940px;
	}
	.crumb {
		margin: 0 0 20px;
		font-weight: 600;
		color: #d9def7;
	}
	.crumb a {
		color: #fff;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.brand .hero h1 {
		font-size: clamp(34px, 4.8vw, 64px);
		line-height: 1.02;
		font-stretch: 85%;
		text-wrap: balance;
	}
	.hero .lead {
		max-width: 62ch;
		margin: 20px 0 0;
		font-size: 19px;
	}
	.byline {
		margin: 24px 0 0;
		color: #aab5e8;
		font-size: 15px;
	}
	.cover {
		position: relative;
		display: block;
		width: 100%;
		max-width: 940px;
		margin: -88px auto 0;
		aspect-ratio: 16 / 8;
		object-fit: cover;
		object-position: top;
		border-radius: 14px;
		background: #d9def7;
		box-shadow: 0 24px 48px -24px rgb(14 21 51 / 0.45);
	}

	.layout {
		display: grid;
		grid-template-columns: 252px minmax(0, 700px);
		justify-content: center;
		gap: 64px;
		padding-block: 56px 80px;
	}
	.rail {
		position: sticky;
		top: 104px;
		align-self: start;
		max-height: calc(100vh - 128px);
		overflow-y: auto;
		scrollbar-width: thin;
	}
	.rail summary {
		font-weight: 700;
		margin-bottom: 10px;
		list-style: none;
		pointer-events: none;
	}
	.rail summary::-webkit-details-marker {
		display: none;
	}
	.rail li a {
		display: block;
		padding: 7px 0 7px 14px;
		border-left: 3px solid #e3e6f5;
		font-size: 14px;
		line-height: 1.35;
		color: #4a5275;
	}
	.rail li a:hover {
		color: #0e1533;
	}
	.rail li a[aria-current] {
		border-color: #f2b92c;
		color: #0e1533;
		font-weight: 600;
	}
	.tool {
		margin-top: 28px;
		padding: 18px;
		border-radius: 12px;
		background: #f4f5fa;
	}
	.brand .tool h2 {
		margin: 0 0 6px;
		font-size: 19px;
		font-weight: 600;
		line-height: 1.2;
	}
	.tool p {
		margin: 0 0 12px;
		font-size: 14px;
		color: #4a5275;
	}
	.tool a {
		display: inline-block;
		padding: 8px 16px;
		border-radius: 999px;
		background: #12206b;
		color: #fff;
		font-weight: 700;
		font-size: 14px;
	}
	.column {
		min-width: 0;
	}

	.share {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin-top: 48px;
		padding-top: 24px;
		border-top: 2px solid #0e1533;
	}
	.share span {
		margin-right: 8px;
		font-weight: 700;
	}
	.share a,
	.share button {
		padding: 7px 14px;
		border: 2px solid #c3c9e4;
		border-radius: 999px;
		background: none;
		font: inherit;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
	}
	.share a:hover,
	.share button:hover {
		border-color: #12206b;
	}
	.tags {
		margin: 16px 0 0;
		font-size: 14px;
		color: #4a5275;
	}

	.more {
		padding-block: 72px;
		background: #f4f5fa;
	}
	.brand .more > .wrap > h2 {
		margin: 0 0 28px;
		font-size: clamp(32px, 4vw, 48px);
		font-weight: 800;
		font-stretch: 80%;
	}
	.more ul {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 32px;
	}
	.more li {
		border-top: 2px solid #0e1533;
		padding-top: 16px;
	}
	.more a {
		display: block;
	}
	.topic {
		font-size: 14px;
		font-weight: 700;
	}
	.more h3 {
		margin: 8px 0;
		font-size: 22px;
		font-weight: 600;
		line-height: 1.15;
	}
	.more a:hover h3 {
		text-decoration: underline;
		text-decoration-color: #f2b92c;
		text-decoration-thickness: 3px;
		text-underline-offset: 4px;
	}
	.when {
		font-size: 14px;
		color: #4a5275;
	}

	/*
	 * Article text. It sits in the `components` layer with low-weight selectors so
	 * that posts which bring their own utility classes still win.
	 */
	/* Restates Tailwind's order, in case this sheet loads before app.css. */
	@layer theme, base, components, utilities;
	@layer components {
		.article-body {
			font-size: 18px;
			line-height: 1.75;
			color: #2a3154;
			overflow-wrap: break-word;
		}
		.article-body :global(:where(h1, h2, h3, h4)) {
			font-family: 'Bricolage Grotesque', 'Display Fallback', system-ui, sans-serif;
			line-height: 1.2;
			scroll-margin-top: 96px;
		}
		/*
		 * Size, colour and spacing apply to the article's own blocks only. Boxes a
		 * post builds itself (dark panels, price cards) keep their own.
		 */
		.article-body > :global(:where(h2, h3, h4)) {
			color: #0e1533;
		}
		.article-body > :global(:where(h2)) {
			margin: 2.2em 0 0.7em;
			font-size: 1.7em;
			font-weight: 800;
			font-stretch: 85%;
		}
		.article-body > :global(:where(h3)) {
			margin: 1.8em 0 0.5em;
			font-size: 1.3em;
			font-weight: 600;
		}
		.article-body > :global(:where(h4)) {
			margin: 1.4em 0 0.4em;
			font-weight: 600;
		}
		.article-body > :global(:where(p, ul, ol, blockquote, pre, table)) {
			margin: 0 0 1.25em;
		}
		.article-body :global(:where(ul:not(:has(svg)))) {
			padding-left: 1.3em;
			list-style: disc;
		}
		.article-body :global(:where(ol:not(:has(svg)))) {
			padding-left: 1.3em;
			list-style: decimal;
		}
		.article-body :global(:where(li)) {
			margin-block: 0.4em;
		}
		.article-body :global(:where(li)::marker) {
			color: #2438b8;
		}
		.article-body :global(:where(a:not([class]))) {
			color: #2438b8;
			text-decoration: underline;
			text-underline-offset: 3px;
		}
		.article-body > :global(* > :where(strong)) {
			color: #0e1533;
		}
		.article-body :global(:where(blockquote)) {
			border-left: 4px solid #f2b92c;
			padding-left: 1.1em;
			font-size: 1.1em;
		}
		.article-body :global(:where(pre)) {
			padding: 20px;
			overflow-x: auto;
			border-radius: 10px;
			background: #0e1533;
			color: #e8ebfb;
			font-size: 14px;
			line-height: 1.6;
		}
		.article-body :global(:where(:not(pre) > code)) {
			padding: 0.15em 0.4em;
			border-radius: 4px;
			background: #eceefa;
			font-size: 0.88em;
		}
		.article-body :global(:where(table)) {
			display: block;
			overflow-x: auto;
			border-collapse: collapse;
			font-size: 0.9em;
		}
		.article-body :global(:where(th, td)) {
			padding: 10px 14px;
			border-bottom: 1px solid #c3c9e4;
			text-align: left;
			vertical-align: top;
		}
		.article-body :global(:where(th)) {
			border-bottom: 2px solid #0e1533;
			color: #0e1533;
		}
		.article-body :global(:where(hr)) {
			margin: 2.5em 0;
			border: 0;
			border-top: 1px solid #c3c9e4;
		}
		.article-body :global(:where(img)) {
			max-width: 100%;
			height: auto;
			margin-block: 1.5em;
			border-radius: 10px;
		}
	}

	@media (max-width: 1000px) {
		.layout {
			grid-template-columns: minmax(0, 700px);
			gap: 32px;
			padding-block: 32px 56px;
		}
		.rail {
			position: static;
			max-height: none;
		}
		.rail summary {
			pointer-events: auto;
			cursor: pointer;
			margin: 0;
			padding: 12px 16px;
			border: 2px solid #c3c9e4;
			border-radius: 12px;
		}
		.rail summary::after {
			content: '+';
			float: right;
		}
		.rail details[open] summary::after {
			content: '−';
		}
		.rail details ul {
			padding-top: 10px;
		}
		.tool {
			display: none;
		}
		.more ul {
			grid-template-columns: minmax(0, 1fr);
		}
		.brand .hero.with-image {
			padding-bottom: 104px;
		}
		.cover {
			margin-top: -72px;
			aspect-ratio: 16 / 10;
		}
	}
</style>
