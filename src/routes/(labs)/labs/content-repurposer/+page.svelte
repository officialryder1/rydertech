<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { sendLeadEmail } from '$lib/email';
	import { scoreLead } from '$lib/leadScore';
	import { reveal, reducedMotion } from '$lib/home/motion';
	import '$lib/styles/brand.css';
	import { tick } from 'svelte';
	import { page } from '$app/stores';
	import type { RepurposedPost, RepurposeInput } from '$lib/content-repurposer/types';

	// The same bounds the API enforces.
	const MIN = 50;
	const MAX = 30000;

	const PLATFORMS = [
		{ id: 'linkedin', name: 'LinkedIn', makes: 'A post with a hook', ink: '#0a66c2' },
		{ id: 'twitter', name: 'Twitter/X', makes: 'A short thread', ink: '#0e1533' },
		{ id: 'newsletter', name: 'Newsletter', makes: 'A blurb to send', ink: '#6b35b5' },
		{ id: 'tiktok', name: 'TikTok', makes: 'A video script', ink: '#b3124f' },
		{ id: 'instagram', name: 'Instagram', makes: 'A caption and tags', ink: '#a8410a' },
		{ id: 'blog', name: 'Blog intro', makes: 'An opening paragraph', ink: '#17663a' }
	];

	const CONTENT_TYPES: { value: RepurposeInput['contentType']; label: string }[] = [
		{ value: 'blog', label: 'Blog post' },
		{ value: 'article', label: 'Article' },
		{ value: 'video', label: 'Video transcript' },
		{ value: 'podcast', label: 'Podcast transcript' },
		{ value: 'other', label: 'Other' }
	];

	const TONES: { value: RepurposeInput['tone']; label: string }[] = [
		{ value: 'professional', label: 'Professional' },
		{ value: 'casual', label: 'Casual' },
		{ value: 'engaging', label: 'Engaging' },
		{ value: 'authoritative', label: 'Authoritative' }
	];

	let sourceContent = $state('');
	let contentType = $state<RepurposeInput['contentType']>('blog');
	let tone = $state<RepurposeInput['tone']>('professional');
	let selected = $state<string[]>(['linkedin', 'twitter']);
	let loading = $state(false);
	let error = $state('');
	let posts = $state<RepurposedPost[]>([]);
	let copiedId = $state('');
	let copyError = $state('');

	let email = $state('');
	let company = $state('');
	let sending = $state(false);
	let leadError = $state('');
	let leadSent = $state(false);

	// Capture lead source from URL params (utm_source, tool)
	const _utmSource = $page.url.searchParams.get('utm_source');
	const _toolParam = $page.url.searchParams.get('tool');
	const leadSource = $derived(
		[_utmSource ? `utm:${_utmSource}` : '', _toolParam ? `tool:${_toolParam}` : '']
			.filter(Boolean)
			.join('|') || 'direct'
	);

	const whatsapp = `https://wa.me/2349033147769?text=${encodeURIComponent(
		'Hello RyderTech, I want to talk about getting more out of the content my business makes.'
	)}`;

	const info = (id: string) =>
		PLATFORMS.find((p) => p.id === id) ?? { id, name: id, makes: '', ink: '#12206b' };

	// The writer separates thread tweets with a marker line; show and copy them without it.
	const parts = (content: string) =>
		content
			.split(/\s*---TWEET BREAK---\s*/)
			.map((s) => s.trim())
			.filter(Boolean);

	const postText = (p: RepurposedPost) =>
		parts(p.content).join('\n\n') + (p.hashtags.length ? '\n\n' + p.hashtags.join(' ') : '');

	function toggle(id: string) {
		selected = selected.includes(id) ? selected.filter((p) => p !== id) : [...selected, id];
	}

	async function copy(text: string, id: string) {
		copyError = '';
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			copyError = 'Your browser blocked copying. Select the text and copy it by hand.';
			return;
		}
		copiedId = id;
		setTimeout(() => (copiedId = ''), 2000);
	}

	async function show(id: string) {
		await tick();
		const el = document.getElementById(id);
		el?.focus({ preventScroll: true });
		el?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
	}

	async function generate() {
		error = '';
		if (sourceContent.trim().length < MIN) {
			error = `Paste at least ${MIN} characters of your content.`;
			return;
		}
		if (selected.length === 0) {
			error = 'Pick at least one platform.';
			return;
		}
		loading = true;
		posts = [];
		show('out');
		try {
			const res = await fetch('/api/repurpose', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ sourceContent, contentType, targetPlatforms: selected, tone })
			});
			const j = await res.json().catch(() => null);
			if (!res.ok || !j?.success || !j.posts?.length) {
				error = j?.error ?? 'Could not write your posts. Please try again.';
				return;
			}
			posts = j.posts;
			show('out');
		} catch {
			error = 'Network error. Check your connection and retry.';
		} finally {
			loading = false;
		}
	}

	function startOver() {
		posts = [];
		sourceContent = '';
		selected = ['linkedin', 'twitter'];
		error = '';
		show('workbench');
	}

	async function sendLead() {
		leadError = '';
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			leadError = 'Enter a valid email address.';
			return;
		}
		sending = true;
		try {
			const lead = scoreLead({
				tool: 'cost_estimator',
				impactValue: posts.length * 100000,
				revenueAtRisk: posts.length * 200000
			});
			const summary = [
				`Content type: ${contentType}`,
				`Platforms: ${selected.join(', ')}`,
				`Tone: ${tone}`,
				'',
				`Source (${sourceContent.length} chars):`,
				sourceContent.slice(0, 300) + (sourceContent.length > 300 ? '...' : ''),
				'',
				`Generated ${posts.length} posts.`,
				...posts.slice(0, 3).map((p, i) => `#${i + 1} [${p.platform}] ${p.content.slice(0, 120)}`)
			].join('\n');
			// The server saves the lead before emailing it.
			await sendLeadEmail({
				from_name: company || 'Content Repurposer lead',
				from_email: email,
				company,
				budget: `${posts.length} posts generated`,
				timeline: `Platforms: ${selected.join(', ')}`,
				message: `New AI Content Repurposer result (source: /labs/content-repurposer).\nLead score: ${lead.points}/100 (${lead.tier}).\n\n${summary}`,
				lead_type: 'lead_magnet_content_repurposer',
				lead_score: lead.points,
				lead_tier: lead.tier,
				lead_source: leadSource
			});
			leadSent = true;
			try {
				localStorage.setItem('rydertech_repurposer_email', email);
				localStorage.setItem('rydertech_lead_captured', '1');
			} catch {}
		} catch (err) {
			console.warn('Content Repurposer lead email failed:', err);
			leadError = 'Your details did not reach us. Please try again.';
		} finally {
			sending = false;
		}
	}
</script>

<SEOMeta
	data={{
		title: 'AI Content Repurposer - Turn One Post Into 6 Platform Posts',
		description:
			'Turn your blog posts, articles, and video transcripts into platform-native LinkedIn posts, Twitter threads, newsletter blurbs, and TikTok scripts - all AI-powered. Free to try.',
		canonical: 'https://www.rydertech.ng/labs/content-repurposer'
	}}
/>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="brand split">
	<header class="hero">
		<div class="wrap">
			<nav class="bar" aria-label="RyderTech">
				<a class="logo" href="/">RYDER<span>TECH</span></a>
				<a href="/labs">All tools</a>
				<a href="/services">Services</a>
				<a class="wide" href="/blog">Blog</a>
				<a href="/contact">Contact</a>
			</nav>
			<div class="top">
				<div>
					<h1>
						<span class="row"><span style="--d: 0">Write it once.</span></span>
						<span class="row"><span style="--d: 1">Post it six ways.</span></span>
					</h1>
					<p class="lead">
						Paste an article or transcript and get a draft for each platform you pick: LinkedIn,
						Twitter/X, newsletter, TikTok, Instagram and a blog intro. Free, with no signup.
					</p>
				</div>
				<!-- One source, six branches. The branches follow the platforms picked below. -->
				<svg class="fan" viewBox="0 0 520 380" aria-hidden="true">
					<g class="source">
						<rect x="6" y="120" width="120" height="140" rx="8" />
						{#each [148, 168, 188, 208, 228] as y, i}
							<line x1="24" x2={i === 4 ? 76 : 108} y1={y} y2={y} />
						{/each}
					</g>
					{#each PLATFORMS as p, i (p.id)}
						{@const y = 35 + i * 62}
						<g class="branch" class:on={selected.includes(p.id)} style="--d: {i}">
							<path d="M126 190 C 230 190, 230 {y}, 330 {y}" pathLength="1" />
							<rect x="330" y={y - 23} width="184" height="46" rx="23" />
							<text x="422" y={y + 7} text-anchor="middle">{p.name}</text>
						</g>
					{/each}
				</svg>
			</div>
		</div>
	</header>

	<form
		class="wrap board"
		id="workbench"
		tabindex="-1"
		novalidate
		onsubmit={(e) => {
			e.preventDefault();
			generate();
		}}
	>
		<div class="panel sheet">
			<h2>Your original</h2>
			<div class="pair">
				<label class="field">
					What is it?
					<select bind:value={contentType}>
						{#each CONTENT_TYPES as t (t.value)}
							<option value={t.value}>{t.label}</option>
						{/each}
					</select>
				</label>
				<label class="field">
					Tone
					<select bind:value={tone}>
						{#each TONES as t (t.value)}
							<option value={t.value}>{t.label}</option>
						{/each}
					</select>
				</label>
			</div>
			<label class="field">
				Your content
				<textarea
					bind:value={sourceContent}
					maxlength={MAX}
					aria-describedby="sheet-note"
					placeholder="Paste your blog post, article, video transcript or podcast script here"
				></textarea>
			</label>
			<p class="muted note">
				{sourceContent.length.toLocaleString()} of {MAX.toLocaleString()} characters (at least {MIN})
			</p>
		</div>

		<div class="panel pick">
			<h2 id="pick-h">Split it into</h2>
			<div class="outlets" role="group" aria-labelledby="pick-h">
				{#each PLATFORMS as p (p.id)}
					<button
						type="button"
						class="outlet"
						style="--ink: {p.ink}"
						aria-pressed={selected.includes(p.id)}
						onclick={() => toggle(p.id)}
					>
						<b>{p.name}</b>
						<span>{p.makes}</span>
					</button>
				{/each}
			</div>
			{#if error}
				<p class="error" role="alert">
					{error}
					<a href={whatsapp} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
				</p>
			{/if}
			<button type="submit" class="pill fill go" disabled={loading}>
				{#if loading}
					Writing your posts…
				{:else}
					Write my posts ({selected.length} {selected.length === 1 ? 'platform' : 'platforms'})
				{/if}
			</button>
			<p class="muted note" id="sheet-note">
				Your text goes to our server and on to Google's Gemini AI. Drafts are not saved, so copy what
				you want to keep before you leave.
			</p>
		</div>
	</form>

	<section class="wrap out" id="out" tabindex="-1" aria-label="Your posts" aria-busy={loading}>
		{#if loading}
			<p class="sr" role="status">Writing your posts</p>
			<div class="grid" aria-hidden="true">
				{#each selected as id, i (id)}
					<div class="post wait" style="--ink: {info(id).ink}; --d: {i}">
						<h3>{info(id).name}</h3>
						<i></i><i></i><i></i>
					</div>
				{/each}
			</div>
		{:else if posts.length}
			<div class="outhead">
				<h2>{posts.length} {posts.length === 1 ? 'draft' : 'drafts'}</h2>
				<div class="ctas">
					<button
						type="button"
						class="pill fill"
						onclick={() =>
							copy(posts.map((p) => `${info(p.platform).name}\n\n${postText(p)}`).join('\n\n\n'), 'all')}
					>
						{copiedId === 'all' ? 'Copied' : 'Copy all'}
					</button>
					<button type="button" class="pill outline" onclick={startOver}>New content</button>
				</div>
			</div>
			<p class="muted">
				Written by AI. Check facts, names and length against your original before you publish.
			</p>
			{#if copyError}
				<p class="error" role="alert">{copyError}</p>
			{/if}
			<div class="grid">
				{#each posts as post, i (post.id)}
					{@const chunks = parts(post.content)}
					<article class="post" style="--ink: {info(post.platform).ink}; --d: {i}">
						<p class="chip">{info(post.platform).name}</p>
						<h3>{post.title}</h3>
						{#if chunks.length > 1}
							<ol class="thread">
								{#each chunks as chunk}
									<li>
										<p>{chunk}</p>
										<small>{chunk.length} characters</small>
									</li>
								{/each}
							</ol>
						{:else}
							<p class="body">{chunks[0]}</p>
							<small>{post.content.length.toLocaleString()} characters</small>
						{/if}
						{#if post.hashtags.length}
							<p class="tags">{post.hashtags.join(' ')}</p>
						{/if}
						<button type="button" class="pill outline" onclick={() => copy(postText(post), post.id)}>
							{copiedId === post.id ? 'Copied' : 'Copy'}<span class="sr">
								{info(post.platform).name} draft</span
							>
						</button>
					</article>
				{/each}
			</div>
		{/if}
	</section>

	<section class="wrap pad follow">
		<div>
			<h2 class="mega" use:reveal>Want the whole routine handled?</h2>
			<p class="sub">
				Leave your email and RyderTech can follow up about your content and automation.
			</p>
			<p>
				Working on the headline first?
				<a class="text" href="/labs/headline-studio">Try AI Headline Studio</a>
			</p>
		</div>
		<form
			class="panel"
			novalidate
			onsubmit={(e) => {
				e.preventDefault();
				sendLead();
			}}
		>
			{#if leadSent}
				<p class="done" role="status">Thanks, your details reached us.</p>
			{:else}
				<label class="field">
					Email
					<input type="email" bind:value={email} placeholder="you@company.com" autocomplete="email" />
				</label>
				<label class="field">
					Company (optional)
					<input type="text" bind:value={company} autocomplete="organization" />
				</label>
				<p class="muted note">
					This sends RyderTech your email, company, chosen settings, the first 300 characters of your
					content and the start of up to three drafts. It adds you to our email list. It does not
					email you the drafts.
				</p>
				{#if leadError}
					<p class="error" role="alert">
						{leadError}
						<a href={whatsapp} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
					</p>
				{/if}
				<button type="submit" class="pill fill go" disabled={sending}>
					{sending ? 'Sending…' : 'Keep me posted'}
				</button>
			{/if}
		</form>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Make one piece go further.</h2>
			<p>Talk to RyderTech about automating the content work in your business.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=content-repurposer">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.split .hero { padding-block: 28px 140px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }
	.top { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 48px; align-items: center; }
	.split h1 { font-size: clamp(min(44px, 11vw), 6vw, 84px); }
	.split .hero .lead { margin-top: 20px; }

	.fan { display: block; width: 100%; height: auto; }
	.source rect { fill: #fff; }
	.source line { stroke: #12206b; stroke-width: 5; stroke-linecap: round; opacity: 0.35; }
	.branch path { fill: none; stroke: #47579f; stroke-width: 3; stroke-dasharray: 1; animation: draw 0.7s ease-out calc(0.5s + var(--d) * 0.12s) both; }
	.branch rect { fill: transparent; stroke: #47579f; stroke-width: 2; transition: fill 0.25s, stroke 0.25s; }
	.branch text { fill: #c3caf0; font-size: 21px; font-weight: 700; }
	.branch.on path { stroke: #ffe45c; stroke-width: 4; }
	.branch.on rect { fill: #ffe45c; stroke: #ffe45c; }
	.branch.on text { fill: #0e1533; }

	.board { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 24px; align-items: start; margin-top: -88px; }
	.panel { min-width: 0; padding: 32px; border-radius: 24px; background: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.16); }
	.sheet { border-radius: 8px; }
	.panel h2 { margin: 0; font-size: 28px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }
	.pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
	.field { display: block; margin-top: 18px; font-weight: 600; }
	select, input, textarea {
		display: block; box-sizing: border-box; width: 100%; margin-top: 6px; padding: 10px 12px;
		border: 2px solid #c3caf0; border-radius: 12px; background: #fff; color: #0e1533; font: inherit; font-size: 16px; font-weight: 400;
	}
	textarea { min-height: 360px; resize: vertical; border-radius: 6px; font: 16px/1.8 Georgia, 'Times New Roman', serif; }

	.outlets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 18px; }
	.outlet {
		padding: 14px; border: 2px solid #c3caf0; border-left-width: 8px; border-radius: 12px; background: #fff;
		color: #0e1533; font: inherit; text-align: left; cursor: pointer; transition: transform 0.2s, background 0.2s, border-color 0.2s;
	}
	.outlet b, .outlet span { display: block; }
	.outlet span { font-size: 14px; color: #4a5275; }
	.outlet[aria-pressed='true'] { border-color: var(--ink); background: color-mix(in srgb, var(--ink) 9%, #fff); transform: translateX(4px); }
	.outlet[aria-pressed='true'] b::after { content: ' ✓'; color: var(--ink); }

	button.pill { font: inherit; font-weight: 700; cursor: pointer; }
	button.go { width: 100%; margin-top: 18px; }
	button:disabled { opacity: 0.6; cursor: wait; }
	.outline { border-color: #12206b; background: #fff; color: #12206b; }
	.muted { color: #4a5275; }
	.note { margin: 10px 0 0; font-size: 14px; }
	.error { margin: 14px 0 0; color: #a3200d; font-weight: 600; overflow-wrap: anywhere; }
	.error a, .text { text-decoration: underline; text-underline-offset: 4px; }

	.out { scroll-margin-top: 16px; }
	.outhead { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; margin-top: 72px; }
	.outhead h2 { margin: 0; font-size: clamp(40px, 6vw, 64px); font-weight: 800; font-stretch: 80%; line-height: 1; }
	.grid { columns: 2; column-gap: 24px; margin-top: 24px; }
	.post {
		break-inside: avoid; margin-bottom: 24px; padding: 28px; border-top: 8px solid var(--ink); border-radius: 8px 8px 24px 24px;
		background: #fff; box-shadow: 0 16px 40px rgb(14 21 51 / 0.1); overflow-wrap: anywhere;
		animation: deal 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) calc(var(--d) * 0.1s) both;
	}
	.chip { margin: 0; color: var(--ink); font-weight: 700; }
	.post h3 { margin: 4px 0 16px; font-size: 24px; line-height: 1.2; }
	.body, .thread p { margin: 0; white-space: pre-wrap; }
	small { display: block; margin-top: 8px; font-size: 14px; color: #4a5275; }
	.thread li { padding: 4px 0 16px 18px; border-left: 3px solid #c3caf0; }
	.tags { color: var(--ink); font-weight: 600; }
	.post button { margin-top: 18px; }
	.wait i { display: block; height: 12px; margin-top: 14px; border-radius: 6px; background: #e3e6f3; animation: pulse 1.2s ease-in-out calc(var(--d) * 0.15s) infinite alternate; }
	.wait i:last-child { width: 60%; }

	.follow { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 48px; align-items: start; }
	.split .mega { font-size: clamp(44px, 5.4vw, 76px); }
	.follow .field:first-child { margin-top: 0; }
	.done { margin: 0; font-size: 20px; font-weight: 700; color: #17663a; }
	.split .closer .ghost { background: transparent; }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

	@keyframes draw { from { stroke-dashoffset: 1; } }
	@keyframes deal { from { opacity: 0; transform: translateY(24px) rotate(-1.5deg); } }
	@keyframes pulse { to { opacity: 0.4; } }
	@media (max-width: 900px) {
		.top, .board, .follow { grid-template-columns: minmax(0, 1fr); }
		.grid { columns: 1; }
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.panel, .post { padding: 20px; }
		.pair { grid-template-columns: minmax(0, 1fr); }
		textarea { min-height: 280px; }
		.split .pill { text-align: center; }
	}
</style>
