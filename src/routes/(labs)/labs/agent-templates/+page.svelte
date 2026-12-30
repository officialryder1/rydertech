<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	const template = {
		id: 'whatsapp-order-manager',
		title: 'WhatsApp Order Manager',
		download_url: '/labs-templates/whatsapp-order-manager.json',
		blog_post: '/blog/whatsapp-order-automation-n8n-template-2026'
	};

	// Mirrors static/labs-templates/whatsapp-order-manager.json.
	const path = [
		{ name: 'Message arrives', does: 'Twilio sends it to a webhook' },
		{ name: 'Inventory', does: 'Read from your Google Sheet' },
		{ name: 'AI reads the order', does: 'Product, quantity, address' },
		{ name: 'Price and stock', does: 'Taken from your sheet' },
		{ name: 'Paystack', does: 'Creates a payment link' },
		{ name: 'Reply', does: 'Sends the total and link' },
		{ name: 'Order log', does: 'Adds a row to the sheet' }
	];

	const other = [
		'Questions get the list of items in stock',
		'Out of stock gets told so',
		'Unusual quantities go to a person'
	];

	const fixes = [
		{
			title: 'Fill in the settings',
			body: 'Add your shop name, Google Sheet ID and email domain, then the Inventory and Orders tabs described in the note inside the file.'
		},
		{
			title: 'Add your credentials',
			body: 'Google Sheets, OpenAI and Paystack. Start with a Paystack test key.'
		},
		{
			title: 'Point Twilio at it',
			body: 'Set the webhook address as the place incoming WhatsApp messages are sent.'
		},
		{
			title: 'Check payment yourself',
			body: 'The workflow sends a payment link but does not confirm that money arrived or reduce stock. Check Paystack before you deliver.'
		},
		{
			title: 'Verify Twilio requests',
			body: 'The webhook accepts any request. Add signature checking before real customers use it.'
		}
	];

	const needs = [
		'n8n, self-hosted or cloud',
		'An OpenAI API key',
		'A Google Sheet for stock and orders',
		'A Paystack account',
		'A Twilio WhatsApp sender'
	];

	const chat = (text: string) => `https://wa.me/2349033147769?text=${encodeURIComponent(text)}`;
	const setupChat = chat('Hello RyderTech, I want help setting up the WhatsApp Order Manager template.');
	const customChat = chat('Hello RyderTech, I want a custom automation workflow for my business.');
</script>

<SEOMeta
	data={{
		title: 'Free AI Agent Templates for African Businesses',
		description:
			'Download a free n8n workflow that takes WhatsApp orders, checks your stock sheet and sends a Paystack payment link.',
		canonical: 'https://www.rydertech.ng/labs/agent-templates'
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

<div class="brand agents">
	<header class="hero">
		<div class="wrap">
			<nav class="bar" aria-label="RyderTech">
				<a class="logo" href="/">RYDER<span>TECH</span></a>
				<a href="/labs">All tools</a>
				<a href="/services">Services</a>
				<a class="wide" href="/blog">Blog</a>
				<a href="/contact">Contact</a>
			</nav>
			<h1>
				<span class="row"><span style="--d: 0">Don't start from</span></span>
				<span class="row"><span style="--d: 1">a blank canvas.</span></span>
			</h1>
			<p class="lead">
				Free agent workflows you can import into n8n and make your own. The first one takes WhatsApp
				orders. Add your own accounts, test it, then switch it on.
			</p>
			<p class="ctas">
				<a class="pill solid" href={template.download_url} download="{template.id}.json">Download the JSON</a>
				<a class="pill ghost" href="#inside">See what's inside</a>
			</p>
		</div>
	</header>

	<section class="wrap pad" id="inside" aria-labelledby="inside-h">
		<h2 class="mega" id="inside-h" use:reveal>{template.title}</h2>
		<p class="sub">
			One n8n workflow file. This is the route an order takes through it.
		</p>

		<div class="canvas" use:reveal>
			<ol class="flow" aria-label="Order route">
				{#each path as node, i (node.name)}
					<li style="--i: {i}"><b>{node.name}</b><span>{node.does}</span></li>
				{/each}
			</ol>
			<p class="loose-h" id="loose-h">When it is not a straightforward order</p>
			<ul class="loose" aria-labelledby="loose-h">
				{#each other as name (name)}
					<li>{name}</li>
				{/each}
			</ul>
		</div>

		<p class="ctas actions">
			<a class="pill fill" href={template.download_url} download="{template.id}.json">Download template</a>
			<a class="pill outline" href={template.blog_post}>Read the guide</a>
		</p>
	</section>

	<section class="finish">
		<div class="wrap pad split">
			<div>
				<h2 class="mega" use:reveal>Before it goes live</h2>
				<ol class="fixes">
					{#each fixes as fix (fix.title)}
						<li>
							<h3>{fix.title}</h3>
							<p>{fix.body}</p>
						</li>
					{/each}
				</ol>
			</div>
			<aside aria-labelledby="needs-h">
				<h2 id="needs-h">What you bring</h2>
				<ul>
					{#each needs as need (need)}
						<li>{need}</li>
					{/each}
				</ul>
				<p class="note">These services may charge their own fees.</p>
				<a class="pill fill" href={setupChat} target="_blank" rel="noopener noreferrer">Get help setting it up</a>
			</aside>
		</div>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Want one built around you?</h2>
			<p>
				We build custom n8n or Make workflows from ₦150,000, including setup, training and 30 days of
				support.
			</p>
			<div class="ctas">
				<a class="pill solid" href={customChat} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=agent-templates">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.agents .hero { padding-block: 28px 80px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }
	.agents h1 { font-size: clamp(min(46px, 12vw), 7.4vw, 108px); }
	.agents .lead { margin-block: 24px 32px; }
	.agents .ghost { background: transparent; }
	#inside { scroll-margin-top: 16px; }
	.agents .mega { font-size: clamp(min(44px, 11vw), 5.6vw, 80px); }

	/* A dotted editor canvas, the way the file looks once imported. */
	.canvas {
		padding: 32px; border: 2px solid #c3caf0; border-radius: 24px;
		background: radial-gradient(#c3caf0 1.2px, transparent 1.3px) 0 0 / 22px 22px, #fff;
	}
	.flow { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 36px 28px; counter-reset: n; }
	.flow li {
		position: relative; counter-increment: n; padding: 16px; border: 2px solid #12206b; border-radius: 14px;
		background: #fff; box-shadow: 4px 4px 0 #12206b;
	}
	.flow li::before { content: counter(n); display: block; margin-bottom: 8px; font-size: 14px; font-weight: 700; color: #4a5275; }
	/* Wire to the next node; row ends rely on the numbering. */
	.flow li:not(:nth-child(4n))::after { content: ''; position: absolute; top: 50%; left: calc(100% + 6px); width: 22px; height: 3px; background: #35c6e8; }
	.flow b, .flow span { display: block; }
	.flow span { margin-top: 4px; font-size: 15px; color: #4a5275; }
	/* One order travels the route once the canvas is seen. */
	:global(.canvas.in) .flow li { animation: run 0.7s ease-out calc(var(--i) * 0.28s) both; }
	@keyframes run {
		40% { background: #e2f7fc; transform: translateY(-6px); }
	}
	.loose-h { margin: 32px 0 12px; font-weight: 700; }
	.loose { display: flex; flex-wrap: wrap; gap: 12px; }
	.loose li { padding: 10px 16px; border: 2px dashed #7a5200; border-radius: 12px; background: #fff; color: #7a5200; font-weight: 600; }

	.actions { margin-top: 28px !important; }
	.outline { border-color: #12206b; background: #fff; color: #12206b; }
	.note { margin: 14px 0; font-size: 15px; color: #4a5275; }

	.finish { background: #fff; }
	.split { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 56px; align-items: start; }
	.fixes { margin-top: 32px !important; }
	.fixes li { padding-block: 20px; border-top: 1px solid #c3caf0; }
	.fixes h3 { margin: 0 0 6px; font-size: 22px; }
	.fixes p { margin: 0; color: #4a5275; overflow-wrap: anywhere; }
	aside { padding: 32px; border-radius: 24px; background: #e2f7fc; }
	aside h2 { margin: 0 0 12px; font-size: 28px; font-weight: 800; font-stretch: 80%; }
	aside li { padding-block: 10px; border-top: 1px solid #b4e3ee; overflow-wrap: anywhere; }

	@media (max-width: 900px) {
		.split { grid-template-columns: minmax(0, 1fr); }
		.flow { grid-template-columns: minmax(0, 1fr); gap: 24px; }
		.flow li:not(:nth-child(4n))::after { content: none; }
		.flow li:not(:last-child)::after { content: ''; position: absolute; top: calc(100% + 6px); left: 28px; width: 3px; height: 16px; background: #35c6e8; }
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.canvas, aside { padding: 18px; }
		.agents .pill { text-align: center; }
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.canvas.in) .flow li { animation: none !important; }
	}
</style>
