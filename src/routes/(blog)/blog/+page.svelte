<script lang="ts">
	import { topics, topicOf, type TopicId } from '$lib/blog/topics';
	import { withAttribution } from '$lib/attribution';
	import { toDateKey } from '$lib/postPublish';
	import '$lib/styles/brand.css';

	let { data } = $props();

	const posts = $derived(
		data.posts.map((p: any) => ({
			...p,
			topic: topics.find((t) => t.id === topicOf(p.category))!,
			summary: p.excerpt || p.description || '',
			// Our own pictures load from whichever host is serving the page.
			image: p.image?.replace('https://www.rydertech.ng/', '/'),
			day: toDateKey(p.date ?? p.published)
		}))
	);

	// Each question is answered by one post. A question shows only once its post is published.
	const questions = [
		['What does a website cost in Nigeria?', 'web-design-cost-nigeria'],
		['Why is my website not bringing sales?', 'website-revenue-leaks-audit-2026'],
		['Can AI answer my WhatsApp messages?', 'whatsapp-ai-assistant-nigeria'],
		['How much time is manual work costing me?', 'five-processes-stealing-hours'],
		['What if my developer disappears?', 'you-paid-a-developer-who-disappeared']
	];
	const answers = $derived(questions.filter(([, slug]) => posts.some((p) => p.slug === slug)));

	const lead = $derived(posts[0]);
	const next = $derived(posts.slice(1, 4));

	const STEP = 10;
	let topic = $state<TopicId | 'all'>('all');
	let query = $state('');
	let limit = $state(STEP);

	const results = $derived(
		posts.filter((p) => {
			if (topic !== 'all' && p.topic.id !== topic) return false;
			const text = [p.title, p.summary, p.category, ...(p.tags ?? [])].join(' ').toLowerCase();
			return text.includes(query.trim().toLowerCase());
		})
	);

	function pick(id: TopicId | 'all') {
		topic = id;
		limit = STEP;
	}

	function formatDay(day: string) {
		return day
			? new Date(day).toLocaleDateString('en-GB', {
					day: 'numeric',
					month: 'short',
					year: 'numeric',
					timeZone: 'UTC'
				})
			: '';
	}

	// A picture that fails to load leaves the topic colour behind it.
	const hideBroken = (e: Event) => ((e.currentTarget as HTMLImageElement).style.display = 'none');

	let email = $state('');
	let signup = $state<'idle' | 'sending' | 'done' | 'failed'>('idle');

	async function subscribe(e: SubmitEvent) {
		e.preventDefault();
		signup = 'sending';
		try {
			const res = await fetch('/api/email', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					from_name: 'Newsletter Subscriber',
					from_email: email,
					message: 'Newsletter signup from the blog',
					lead_type: 'lead_magnet_newsletter',
					lead_source: withAttribution('blog_newsletter')
				})
			});
			signup = res.ok ? 'done' : 'failed';
			if (res.ok) localStorage.setItem('rydertech_newsletter_subscribed', 'true');
		} catch {
			signup = 'failed';
		}
	}
</script>

<svelte:head>
	{@html `<script type="application/ld+json">${JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'RyderTech Blog',
		description: 'Guides on web development, AI automation and software for Nigerian and African businesses.',
		url: 'https://www.rydertech.ng/blog'
	})}</script>`}
	<title>Blog - RyderTech | Insights, Case Studies & Nigeria Tech</title>
	<meta
		name="description"
		content="RyderTech blog: practical guides on web development, AI automation, LLMs and software engineering for Nigerian and African businesses."
	/>
	<link rel="canonical" href="https://www.rydertech.ng/blog" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="RyderTech" />
	<meta property="og:title" content="RyderTech Blog - Insights, Case Studies & Nigeria Tech" />
	<meta
		property="og:description"
		content="Practical guides on web development, AI automation, LLMs and software engineering for Nigerian and African businesses."
	/>
	<meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />
	<meta property="og:url" content="https://www.rydertech.ng/blog" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content="@official_ryder0" />
	<meta name="twitter:title" content="RyderTech Blog - Insights, Case Studies & Nigeria Tech" />
	<meta
		name="twitter:description"
		content="Practical guides on web development, AI automation, LLMs and software engineering for Nigerian and African businesses."
	/>
	<meta name="twitter:image" content="https://www.rydertech.ng/og-image.jpg" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="brand">
	<header class="hero">
		<div class="wrap split">
			<div>
				<h1>
					<span class="row"><span style="--d:0">Straight answers on</span></span>
					<span class="row"><span style="--d:1">websites, AI and</span></span>
					<span class="row"><span style="--d:2">automation.</span></span>
				</h1>
				<p class="lead">
					Written by the people who build the systems: what things cost in Nigeria, what breaks, and
					what pays off.
				</p>
			</div>
			<nav class="ask" aria-labelledby="ask-title">
				<h2 id="ask-title">What are you trying to find out?</h2>
				<ul>
					{#each answers as [question, slug], i}
						<li style="--d:{i + 2}"><a href="/blog/{slug}">{question}</a></li>
					{/each}
				</ul>
			</nav>
		</div>
	</header>

	{#if lead}
		<section class="pad" aria-labelledby="new-title">
			<div class="wrap">
				<h2 id="new-title" class="title">New on the blog</h2>
				<div class="latest">
					<a class="lead-post" href={lead.path}>
						<span class="shot" style="--c:{lead.topic.colour}">
							{#if lead.image}<img src={lead.image} alt="" onerror={hideBroken} />{/if}
						</span>
						<h3>{lead.title}</h3>
						<p>{lead.summary}</p>
						<span class="meta">{formatDay(lead.day)}{lead.readTime ? `, ${lead.readTime}` : ''}</span>
					</a>
					<ul class="also">
						{#each next as post}
							<li>
								<a href={post.path}>
									<span class="topic" style="--c:{post.topic.colour}">{post.topic.name}</span>
									<h3>{post.title}</h3>
									<span class="meta">
										{formatDay(post.day)}{post.readTime ? `, ${post.readTime}` : ''}
									</span>
								</a>
							</li>
						{/each}
					</ul>
				</div>
			</div>
		</section>
	{/if}

	<section class="pad all" aria-labelledby="all-title">
		<div class="wrap">
			<div class="head">
				<h2 id="all-title" class="title">Every article</h2>
				<label class="search">
					<span class="sr-only">Search articles</span>
					<input
						type="search"
						placeholder="Search articles"
						bind:value={query}
						oninput={() => (limit = STEP)}
					/>
				</label>
			</div>
			<div class="tools">
				<div class="chips" role="group" aria-label="Filter by topic">
					<button type="button" aria-pressed={topic === 'all'} onclick={() => pick('all')}>
						All <span>{posts.length}</span>
					</button>
					{#each topics as t}
						<button type="button" aria-pressed={topic === t.id} onclick={() => pick(t.id)}>
							{t.name} <span>{posts.filter((p) => p.topic.id === t.id).length}</span>
						</button>
					{/each}
				</div>
			</div>

			<p class="sr-only" aria-live="polite">{results.length} articles</p>

			<!-- Every match stays in the page so search engines see all the links. -->
			<ul class="list">
				{#each results as post, i (post.slug)}
					<li hidden={i >= limit}>
						<a href={post.path}>
							<span class="meta when">{formatDay(post.day)}</span>
							<span class="words">
								<h3>{post.title}</h3>
								<span class="summary">{post.summary}</span>
								<span class="topic" style="--c:{post.topic.colour}">{post.topic.name}</span>
							</span>
							<span class="shot" style="--c:{post.topic.colour}">
								{#if post.image}
									<img src={post.image} alt="" loading="lazy" onerror={hideBroken} />
								{/if}
							</span>
						</a>
					</li>
				{/each}
			</ul>

			{#if !results.length}
				<div class="none">
					<p>No article matches that. Try a shorter word, or ask us directly.</p>
					<button
						type="button"
						class="pill fill"
						onclick={() => {
							query = '';
							pick('all');
						}}>Show every article</button
					>
				</div>
			{:else if results.length > limit}
				<button type="button" class="pill fill more" onclick={() => (limit += STEP)}>
					Show {Math.min(STEP, results.length - limit)} more
				</button>
			{/if}
		</div>
	</section>

	<section class="keep">
		<div class="wrap keep-grid">
			<div>
				<h2>Get new articles by email</h2>
				{#if signup === 'done'}
					<p role="status">You're on the list. Check your inbox for a welcome note.</p>
				{:else}
					<form onsubmit={subscribe}>
						<label class="sr-only" for="blog-email">Email address</label>
						<input
							id="blog-email"
							type="email"
							required
							autocomplete="email"
							placeholder="you@company.com"
							bind:value={email}
						/>
						<button type="submit" class="pill fill" disabled={signup === 'sending'}>
							{signup === 'sending' ? 'Subscribing' : 'Subscribe'}
						</button>
					</form>
					{#if signup === 'failed'}
						<p role="alert">That did not go through. Please try again in a moment.</p>
					{/if}
				{/if}
			</div>
			<div>
				<h2>Hiring?</h2>
				<p>
					<a href="/post-a-job?promo=$1">Post a job for $1</a> (usually $49) and it stays up for 30
					days. Or <a href="/job-board">browse the job board</a>.
				</p>
			</div>
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2>Rather have it built?</h2>
			<p>Tell us what is slowing your business down and we will tell you what we would build first.</p>
			<div class="ctas">
				<a
					class="pill solid"
					href="https://wa.me/2349033147769?text=Hello%20RyderTech%2C%20I%20read%20your%20blog%20and%20want%20to%20talk%20about%20a%20project."
					target="_blank"
					rel="noopener noreferrer">Chat on WhatsApp</a
				>
				<a class="pill ghost" href="/contact">Start a project</a>
			</div>
		</div>
	</section>
</div>

<style>
	/* Not the pill buttons: they set their own text colour. */
	.brand a:not(.pill) {
		color: inherit;
		text-decoration: none;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.hero .split {
		display: grid;
		grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
		gap: 64px;
		align-items: end;
	}
	.brand .hero h1 {
		font-size: clamp(44px, 6vw, 80px);
		line-height: 0.98;
	}
	.hero .lead {
		margin: 24px 0 0;
	}
	.ask h2 {
		margin: 0 0 8px;
		font-size: 20px;
		font-weight: 600;
		color: #d9def7;
	}
	.ask li {
		border-top: 1px solid rgb(255 255 255 / 0.2);
		animation: brand-rise 0.9s cubic-bezier(0.2, 0.9, 0.2, 1) calc(var(--d) * 90ms) both;
	}
	.ask li a {
		display: block;
		padding: 16px 12px;
		margin-inline: -12px;
		border-radius: 8px;
		font-family: 'Bricolage Grotesque', 'Display Fallback', system-ui, sans-serif;
		font-size: clamp(20px, 2.2vw, 28px);
		font-weight: 600;
		line-height: 1.2;
		transition:
			background 0.15s,
			color 0.15s,
			padding 0.2s;
	}
	.ask li a:hover,
	.ask li a:focus-visible {
		background: #f2b92c;
		color: #0e1533;
		padding-inline: 20px 4px;
	}

	.title {
		margin: 0 0 32px;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(36px, 4.5vw, 56px);
		line-height: 1;
	}
	.brand h3 {
		margin: 0;
		font-weight: 600;
		line-height: 1.15;
	}
	.meta {
		font-size: 14px;
		color: #4a5275;
	}
	.topic {
		font-size: 14px;
		font-weight: 700;
		color: var(--c);
	}
	.shot {
		display: block;
		overflow: hidden;
		border-radius: 12px;
		background: var(--c);
	}
	.shot img {
		/* Some posts ship global `img` styles that reach this page. */
		margin: 0;
		border-radius: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		/* Tall screenshots should show their headline, not their middle. */
		object-position: top;
		transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	a:hover .shot img {
		transform: scale(1.05);
	}
	a:hover h3 {
		text-decoration: underline;
		text-decoration-thickness: 3px;
		text-underline-offset: 4px;
		text-decoration-color: #f2b92c;
	}

	.latest {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
		gap: 56px;
	}
	.lead-post {
		display: block;
	}
	.lead-post .shot {
		aspect-ratio: 16 / 9;
		margin-bottom: 20px;
	}
	.lead-post h3 {
		font-size: clamp(28px, 3vw, 40px);
	}
	.lead-post p {
		margin: 12px 0;
		max-width: 62ch;
		color: #4a5275;
	}
	.also li {
		border-top: 2px solid #0e1533;
		padding-block: 20px 28px;
	}
	.also h3 {
		margin-block: 6px 8px;
		font-size: 23px;
	}

	.all {
		background: #fff;
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 24px;
	}
	.head .title {
		margin: 0;
	}
	.tools {
		margin-bottom: 24px;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.chips button {
		padding: 8px 14px;
		border: 2px solid #c3c9e4;
		border-radius: 999px;
		background: none;
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.chips button span {
		margin-left: 4px;
		font-weight: 400;
		opacity: 0.75;
	}
	.chips button[aria-pressed='true'] {
		border-color: #12206b;
		background: #12206b;
		color: #fff;
	}
	input {
		width: 100%;
		padding: 10px 18px;
		border: 2px solid #c3c9e4;
		border-radius: 999px;
		background: #fff;
		font: inherit;
		color: #0e1533;
	}
	.search {
		flex: 0 1 320px;
	}

	.list li {
		border-top: 1px solid #c3c9e4;
	}
	.list a {
		display: grid;
		grid-template-columns: 120px minmax(0, 1fr) 176px;
		gap: 28px;
		padding-block: 24px;
		align-items: start;
	}
	.list h3 {
		font-size: clamp(21px, 2.2vw, 27px);
	}
	.words > * {
		display: block;
	}
	.summary {
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
		max-width: 68ch;
		margin-block: 8px;
		color: #4a5275;
	}
	.list .shot {
		aspect-ratio: 16 / 10;
	}
	.more {
		margin-top: 24px;
		cursor: pointer;
	}
	.none {
		border-top: 1px solid #c3c9e4;
		padding-top: 24px;
	}
	button.pill {
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}

	.keep {
		padding-block: 72px;
		background: #d9def7;
	}
	.keep-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
		gap: 56px;
	}
	.keep h2 {
		margin: 0 0 16px;
		font-size: 30px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.keep p {
		margin: 0;
		max-width: 48ch;
	}
	.keep p a {
		font-weight: 700;
		text-decoration: underline;
	}
	.keep form {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-bottom: 8px;
	}
	.keep input {
		flex: 1 1 240px;
		width: auto;
		border-color: #12206b;
	}

	@media (max-width: 860px) {
		.hero .split,
		.latest,
		.keep-grid {
			grid-template-columns: minmax(0, 1fr);
			gap: 40px;
		}
		.brand .hero h1 {
			font-size: clamp(36px, 10vw, 72px);
		}
		.list a {
			grid-template-columns: minmax(0, 1fr) 88px;
			gap: 16px;
		}
		.list .when,
		.summary {
			display: none;
		}
		.list .shot {
			aspect-ratio: 1;
		}
		.search {
			flex-basis: 100%;
		}
		.chips {
			flex-wrap: nowrap;
			overflow-x: auto;
			max-width: 100%;
			padding-bottom: 4px;
		}
		.chips button {
			white-space: nowrap;
		}
	}
</style>
