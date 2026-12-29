<script lang="ts">
	import { Instagram, Linkedin, Mail } from '@lucide/svelte';
	import { reveal } from '$lib/home/motion';

	const columns = [
		{
			title: 'What we do',
			links: [
				['Services', '/services'],
				['AI services', '/services/ai'],
				['Work', '/work'],
				['Free tools', '/labs'],
				['Blog', '/blog']
			]
		},
		{
			title: 'Company',
			links: [
				['About', '/about'],
				['Reviews', '/reviews'],
				['Locations', '/locations'],
				['Contact', '/contact']
			]
		}
	];
	// X has no Lucide icon (its `x` is a close cross), so that one is drawn below.
	const socials = [
		{ label: 'LinkedIn: Victor Kenneth', href: 'https://www.linkedin.com/in/victor-kenneth-789976435', icon: Linkedin },
		{ label: 'Instagram: @rydertechafrica', href: 'https://www.instagram.com/rydertechafrica', icon: Instagram },
		{ label: 'X: @official_ryder0', href: 'https://x.com/official_ryder0', icon: null },
		{ label: 'Email: rydertech.ng@gmail.com', href: 'mailto:rydertech.ng@gmail.com', icon: Mail }
	];
	const year = new Date().getFullYear();
</script>

<svelte:head>
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<footer>
	<div class="wrap">
		<div class="top">
			<p class="pitch">We build web, mobile and cloud platforms, then make them intelligent with AI.</p>
			<a class="chat" href="https://wa.me/2349033147769?text=Hello%20RyderTech%2C%20I%20want%20to%20talk%20about%20a%20project." target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
		</div>

		<div class="columns">
			{#each columns as column (column.title)}
				<nav aria-label={column.title}>
					<h2>{column.title}</h2>
					<ul>
						{#each column.links as [label, href] (href)}
							<li><a {href}>{label}</a></li>
						{/each}
					</ul>
				</nav>
			{/each}
			<div class="reach">
				<h2>Reach us</h2>
				<ul>
					<li><a href="tel:+2349033147769">+234 903 314 7769</a></li>
					<li>Jabi Lake Mall, Abuja, Nigeria</li>
				</ul>
				<ul class="social">
					{#each socials as { label, href, icon: Icon } (href)}
						<li>
							<a {href} aria-label={label} title={label} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
								{#if Icon}
									<Icon size={22} aria-hidden="true" />
								{:else}
									<svg class="x" viewBox="0 0 24 24" aria-hidden="true">
										<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
									</svg>
								{/if}
							</a>
						</li>
					{/each}
				</ul>
			</div>
		</div>

		<div class="mark" use:reveal aria-hidden="true">
			<svg viewBox="0 0 1000 176">
				<text x="0" y="160" textLength="1000" lengthAdjust="spacingAndGlyphs">RYDER<tspan>TECH</tspan></text>
			</svg>
		</div>

		<div class="base">
			<p>&copy; {year} RyderTech</p>
			<a href="/terms">Terms &amp; Conditions</a>
			<a href="/privacy">Privacy Policy</a>
			<button type="button" onclick={() => window.scrollTo({ top: 0 })}>Back to top</button>
		</div>
	</div>
</footer>

<style>
	/* Positioned so it paints above the layout's fixed background shapes. */
	footer {
		position: relative;
		background: #0e1533;
		color: #c3c9e4;
		font-family: 'Instrument Sans', system-ui, sans-serif;
		line-height: 1.55;
		overflow: hidden;
	}
	.wrap {
		max-width: 1200px;
		margin-inline: auto;
		/* The bottom space keeps the floating chat buttons off the legal links. */
		padding: 72px 24px 104px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	a:hover,
	button:hover {
		color: #fff;
		text-decoration: underline;
	}
	a:focus-visible,
	button:focus-visible {
		outline: 3px solid #35c6e8;
		outline-offset: 3px;
	}

	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 24px 48px;
		padding-bottom: 48px;
		border-bottom: 2px solid #2a356e;
	}
	.pitch {
		margin: 0;
		max-width: 24ch;
		color: #fff;
		font-family: 'Bricolage Grotesque', system-ui, sans-serif;
		font-weight: 600;
		font-size: clamp(28px, 3.6vw, 44px);
		line-height: 1.15;
	}
	.chat {
		padding: 16px 28px;
		border-radius: 999px;
		background: #25d366;
		color: #06301a;
		font-weight: 700;
		transition: transform 0.2s cubic-bezier(0.2, 1.8, 0.4, 1);
	}
	.chat:hover {
		color: #06301a;
		text-decoration: none;
		transform: translateY(-3px);
	}

	.columns {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 40px 24px;
		padding-block: 48px;
	}
	.reach {
		grid-column: 1 / -1;
		overflow-wrap: anywhere;
	}
	@media (min-width: 800px) {
		.columns {
			grid-template-columns: 1fr 1fr 1.6fr;
		}
		.reach {
			grid-column: auto;
		}
	}
	h2 {
		margin: 0 0 12px;
		color: #fff;
		font-family: 'Bricolage Grotesque', system-ui, sans-serif;
		font-weight: 800;
		font-stretch: 85%;
		font-size: 22px;
	}
	li a,
	.reach li {
		display: block;
		padding-block: 6px;
	}
	.social {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 20px;
	}
	.social a {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		padding: 0;
		border: 2px solid #2a356e;
		border-radius: 50%;
		color: #fff;
		transition: transform 0.2s cubic-bezier(0.2, 1.8, 0.4, 1);
	}
	.social a:hover {
		border-color: #fff;
		background: #fff;
		color: #0e1533;
		transform: translateY(-3px);
	}
	.social .x {
		width: 19px;
		height: 19px;
		fill: currentColor;
	}

	/* The name, edge to edge; it rises into place as the footer arrives. */
	.mark {
		overflow: hidden;
	}
	.mark svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.mark text {
		fill: #fff;
		font-family: 'Bricolage Grotesque', 'Arial Narrow', system-ui, sans-serif;
		font-weight: 800;
		font-stretch: 75%;
		font-size: 216px;
	}
	tspan {
		fill: #d4af37;
	}
	.mark:global(.pre) svg {
		transform: translateY(100%);
	}
	.mark:global(.pre.in) svg {
		transform: none;
		transition: transform 0.9s cubic-bezier(0.2, 0.9, 0.2, 1);
	}

	.base {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 28px;
		margin-top: 32px;
		font-size: 15px;
		/* The floating chat buttons sit over the right edge below about 1344px wide. */
		padding-right: clamp(0px, calc(672px - 50vw), 72px);
	}
	.base p {
		margin: 0 auto 0 0;
	}
	@media (max-width: 640px) {
		.base p {
			flex-basis: 100%;
		}
	}
	button {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	@media print {
		footer {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.chat,
		.social a,
		.mark svg {
			transition: none !important;
		}
		.mark:global(.pre) svg {
			transform: none;
		}
	}
</style>
