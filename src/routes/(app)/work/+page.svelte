<script>
    import FindsNg from '$lib/assets/findsng.png';
    import KingCourt from '$lib/assets/king-court.png';
    import EdgeTime from '$lib/assets/edgetime.png';
    import GreyPhoenix from '$lib/assets/greyphoenix.png';
    import { tick } from 'svelte';
    import { flip } from 'svelte/animate';
    import { scale } from 'svelte/transition';
    import { reveal, countUp, reducedMotion } from '$lib/home/motion';

    // --- Case-study data (real builds; NDA builds shown as private/client work) ---
    const caseStudies = [
        {
            slug: 'edgetime',
            title: 'EdgeTime',
            filter: 'Web Apps',
            category: 'Sports Tech',
            tagline: 'Track & field meet management',
            summary: 'A full meet-management platform for athletics: online entries, seeded start lists, and live results from the finish line to the public board - with a two-official approval flow so nothing goes official by accident.',
            image: EdgeTime,
            metrics: [
                { value: 'Live', label: 'Public results board' },
                { value: '2-person', label: 'Approval flow' },
                { value: 'NDPA', label: 'Minor-safe data' }
            ],
            results: ['Entries & start lists without paper', 'Provisional-to-official result workflow', 'Light on mobile networks at venues'],
            tech: ['Next.js', 'Supabase', 'PostgreSQL', 'Vercel'],
            liveUrl: 'https://edgetime.ng/'
        },
        {
            slug: 'greyphoenix',
            title: 'Grey Phoenix Energy',
            filter: 'Web Apps',
            category: 'Corporate Web',
            tagline: 'Integrated energy company platform',
            summary: 'A corporate presence for an integrated energy company operating upstream, midstream and downstream - leadership, partners, activities and a contact flow that converts global partnership inquiries.',
            image: GreyPhoenix,
            metrics: [
                { value: '3', label: 'Value-chain segments' },
                { value: 'Global', label: 'Market focus' },
                { value: 'WhatsApp', label: 'Direct CTA' }
            ],
            results: ['Fast, professional corporate site', 'Clear activities & partnership story', 'Direct WhatsApp contact channel'],
            tech: ['Responsive Web', 'SEO', 'Performance'],
            liveUrl: 'https://www.greyphoenixenergy.com/'
        },
        {
            slug: 'findsng',
            title: 'FindsNg',
            filter: 'Web Apps',
            category: 'Web & E-Commerce',
            tagline: 'Multi-vendor marketplace engine',
            summary: 'A high-scale marketplace where hundreds of vendors sell from one storefront - vendor dashboards, commissions, and a frictionless checkout.',
            image: FindsNg,
            metrics: [
                { value: 'Multi-tenant', label: 'Vendor architecture' },
                { value: 'Stripe', label: 'Payments & payouts' },
                { value: 'Mobile-first', label: 'Buyer UX' }
            ],
            results: ['Hundreds of concurrent vendors', 'Built-in commission & payout engine', 'Sub-2s product load times'],
            tech: ['SvelteKit', 'Node.js', 'PostgreSQL', 'Stripe'],
            liveUrl: 'https://findsng.vercel.app/'
        },
        {
            slug: 'ryderx',
            title: 'RyderX',
            filter: 'Web Apps',
            category: 'Web & Fintech',
            tagline: 'Crypto trading site',
            summary: 'A crypto exchange website: coin price tables with 24-hour change, a BTC/USDT chart, and sections for markets, trading, derivatives and earn.',
            image: '/image/ryderx.png',
            metrics: [
                { value: 'BTC/USDT', label: 'Price chart' },
                { value: '24h', label: 'Price change' },
                { value: '4', label: 'Trading sections' }
            ],
            results: ['Coin price table with 24-hour change', 'Price chart with 1H to 1Y ranges', 'Markets, Trade, Derivatives and Earn sections'],
            tech: ['SvelteKit', 'Vercel'],
            liveUrl: 'https://ryderx.vercel.app/'
        },
        {
            slug: 'kingcourt',
            title: 'King Court Restaurant',
            filter: 'Custom Software',
            category: 'Custom Software',
            tagline: 'Booking & table management',
            summary: 'An end-to-end reservation and operations system - live table management, order tracking, and a polished guest booking flow.',
            image: KingCourt,
            metrics: [
                { value: 'Live', label: 'Table grid' },
                { value: 'Order', label: 'Tracking' },
                { value: 'Vercel', label: 'Hosted' }
            ],
            results: ['Real-time table availability', 'Kitchen order sync', 'Branded booking widget'],
            tech: ['Svelte', 'Supabase', 'Vercel'],
            liveUrl: 'https://king-restaurant.vercel.app/'
        },
        {
            slug: 'flowspense',
            title: 'FLOW-SPENSE',
            filter: 'Mobile Apps',
            category: 'Mobile & PWA',
            tagline: 'Personal finance, simplified',
            summary: 'A personal-finance PWA with expense tracking, budgets, and insights - installable like a native app, usable offline.',
            image: '/flow.png',
            metrics: [
                { value: 'PWA', label: 'Installable' },
                { value: 'Offline', label: 'Capable' },
                { value: 'Insights', label: 'Dashboards' }
            ],
            results: ['Auto-categorised spending', 'Budget alerts & trends', 'Works with no signal'],
            tech: ['SvelteKit', 'Node.js', 'PWA', 'Cloudflare'],
            liveUrl: 'https://flow-spense.pages.dev/'
        },
        {
            slug: 'maison',
            title: 'Maison',
            filter: 'Web Apps',
            category: 'Web & Real Estate',
            tagline: 'Discreet property advisory',
            summary: 'A luxury real-estate advisory site with curated residence listings, private-viewing booking, and an elegant, conversion-focused buyer journey.',
            image: '/work-maison.png',
            metrics: [
                { value: '₦850M', label: 'Top listing' },
                { value: 'Search', label: 'Smart filters' },
                { value: 'Dark', label: '+ Light mode' }
            ],
            results: ['Curated residence catalogue', 'Private viewing enquiry flow', 'Premium, on-brand UX'],
            tech: ['SvelteKit', 'Tailwind CSS', 'Vercel'],
            liveUrl: 'https://maison-estate-ten.vercel.app/'
        },
        {
                    slug: 'odera',
                    title: 'Odera',
                    filter: 'Web Apps',
                    category: 'Web & AI',
                    tagline: 'AI Business & Contract Risk Consultant',
                    summary: 'An intelligent consultant that analyzes contracts, business ideas, and decisions to identify risks, hidden assumptions, and weaknesses before they cost money.',
                    image: '/odera-screenshot.png',
                    featured: true,
                    metrics: [
                        { value: '8+', label: 'Analysis types' },
                        { value: '25+', label: 'Risk categories' },
                        { value: '100%', label: 'Critical review' }
                    ],
                    results: ['AI-powered risk identification', 'Evidence-driven recommendations', 'Multi-jurisdiction support'],
                    tech: ['SvelteKit', 'Supabase', 'Gemini AI'],
                    liveUrl: 'https://odera-beta.vercel.app'
                },
        {
            slug: 'realestate',
            title: 'Real Estate Platform',
            filter: 'Web Apps',
            category: 'Web & AI',
            tagline: 'Listings, tours & AI match',
            summary: 'A property listing and management system with virtual tours and AI-powered recommendations that surface the right homes to every buyer.',
            image: null,
            nda: true,
            metrics: [
                { value: 'AI', label: 'Recommendations' },
                { value: 'Virtual', label: 'Tours' },
                { value: 'Enterprise', label: 'Scale' }
            ],
            results: ['Smart property matching', 'Immersive virtual walkthroughs', 'Agent lead routing'],
            tech: ['Vue.js', 'Laravel', 'MySQL', 'AWS'],
            liveUrl: null
        },
        {
                    slug: 'supplychain',
                    title: 'Supply Chain Management',
                    filter: 'Custom Software',
                    category: 'Enterprise Software',
                    tagline: 'Logistics & inventory at scale',
                    summary: 'An enterprise supply-chain solution with inventory optimization and live logistics tracking across warehouses and regions.',
                    image: null,
                    nda: true,
                    metrics: [
                        { value: 'Optimised', label: 'Inventory' },
                        { value: 'Live', label: 'Tracking' },
                        { value: 'Azure', label: 'Cloud' }
                    ],
                    results: ['Demand-based stocking', 'Multi-warehouse visibility', 'Route & ETA tracking'],
                    tech: ['Angular', 'Java', 'Oracle', 'Azure'],
                    liveUrl: null
                },
                {
                                    slug: 'keystone-asset',
                                    title: 'Keystone Asset Management',
                                    filter: 'Web Apps',
                                    category: 'Web & Real Estate',
                                    tagline: 'Institutional CRE landing with interactive 3D massing',
                                    summary: 'A premium commercial real estate investment landing page featuring a procedural WebGL massing study (22-floor tower) with floor-by-floor underwriting data, camera views, and investor access form. Built for sale as a white-label template.',
                                    image: '/work-keystone.svg',
                                    metrics: [
                                        { value: '22', label: 'Floors modelled' },
                                        { value: '4', label: 'Camera views' },
                                        { value: '9.4KB', label: 'Initial JS' }
                                    ],
                                    results: ['Procedural 3D engine (no external models)', 'Lazy-loaded Three.js (470KB deferred)', 'GTM-ready analytics layer'],
                                    tech: ['Vite', 'Three.js', 'Vanilla JS', 'Tailwind CSS'],
                                    liveUrl: 'https://meridian-partners-one.vercel.app/',
                                    buyName: 'Keystone Asset Management'
                                            },
        {
            slug: 'veripasshub',
            title: 'VeripassHub',
            filter: 'Automation',
            category: 'Automation & AI',
            tagline: 'QR event access control',
            summary: 'Automated gate check-in with unique QR tickets, 0.4-second scan validation and a real-time attendance dashboard - replacing manual gate lists at sold-out events.',
            image: '/work-veripass.png',
            metrics: [
                { value: '50,000+', label: 'Verified scans' },
                { value: '0.4s', label: 'Scan validation' },
                { value: '-70%', label: 'Gate staffing cost' }
            ],
            results: ['12 gate agents per venue replaced with zero', 'Duplicate-ticket fraud caught in real time', 'Paid for itself inside one quarter'],
            tech: ['SvelteKit', 'Supabase', 'QR scanning', 'Vercel'],
            liveUrl: 'https://www.rydertech.ng/blog/veripasshub-event-gate-costs-case-study',
            linkLabel: 'Read case study'
        },
        {
            slug: 'whatsapp-automation',
            title: 'WhatsApp Order Automation',
            filter: 'Automation',
            category: 'Automation & AI',
            tagline: 'n8n AI agent for WhatsApp orders',
            summary: 'A free n8n template that reads WhatsApp order messages, checks inventory, generates Paystack invoice links and logs every order - replacing 16 hours a month of manual admin.',
            image: '/work-whatsapp.png',
            metrics: [
                { value: '16 hrs', label: 'Saved monthly' },
                { value: 'N1.04M', label: 'Admin cost yearly' },
                { value: '5', label: 'Steps automated' }
            ],
            results: ['AI reads and replies to order messages', 'Paystack invoice links generated automatically', 'Every order logged without a spreadsheet'],
            tech: ['n8n', 'WhatsApp API', 'Gemini AI', 'Paystack'],
            liveUrl: 'https://www.rydertech.ng/blog/whatsapp-order-automation-n8n-template-2026',
            linkLabel: 'Get the template'
        },
        {
            slug: 'gymhouse',
            title: 'Gym House',
            filter: 'Web Apps',
            category: 'Custom Software',
            tagline: 'Gym management platform',
            summary: 'A role-based gym operations platform with offline-capable QR member check-in, automated billing cycles and a full attendance audit trail.',
            image: '/work-gymhouse.png',
            metrics: [
                { value: '3', label: 'Roles (RBAC)' },
                { value: 'PWA', label: 'Offline check-in' },
                { value: '15/15', label: 'Checks passed' }
            ],
            results: ['Offline QR check-in with audit trail', 'Automated billing and retention signals', 'Verified end-to-end before any client demo'],
            tech: ['SvelteKit 3', 'Tailwind 4', 'PWA', 'Vercel'],
            liveUrl: 'https://gym-house-gules.vercel.app/'
        },
        {
            slug: 'courses',
            title: 'Courses Platform',
            filter: 'Web Apps',
            category: 'Web & E-Commerce',
            tagline: 'Sell courses with Paystack',
            summary: 'A course platform where creators publish lessons and get paid in NGN through Paystack - auth, progress tracking and payouts handled in one place.',
            image: '/work-courses.png',
            metrics: [
                { value: 'Paystack', label: 'NGN payments' },
                { value: 'Supabase', label: 'Auth & data' },
                { value: 'Live', label: 'On rydertech.ng' }
            ],
            results: ['Paystack checkout in naira', 'Student progress tracking', 'Creator dashboard and payouts'],
            tech: ['SvelteKit', 'Supabase', 'Paystack'],
            liveUrl: 'https://www.rydertech.ng/courses',
            linkLabel: 'View platform'
        },
        {
            slug: 'labs',
            title: 'RyderTech Labs',
            filter: 'AI',
            category: 'Web & AI',
            tagline: '18 free AI tools in production',
            summary: 'Our own acquisition lab: 18 live AI tools (cost estimator, website rater, clause scanner, ops-drain calculator) powered by Gemini, running on the same stack we sell to clients.',
            image: '/work-labs.png',
            metrics: [
                { value: '18', label: 'Live tools' },
                { value: 'Gemini', label: 'AI engine' },
                { value: 'Free', label: 'To use' }
            ],
            results: ['Real Gemini-powered analysis, not demos', 'Built as our own lead funnel', 'Same stack we ship for clients'],
            tech: ['SvelteKit', 'Gemini AI', 'FastAPI', 'Vercel'],
            liveUrl: 'https://www.rydertech.ng/labs',
            linkLabel: 'Try the tools'
        },
        {
            slug: 'therealme',
            title: 'THEREALME Global',
            filter: 'Web Apps',
            category: 'Web & Education',
            tagline: 'Global education & training platform',
            summary: 'Site for a professional development org training students and leaders across 4 continents - program catalogs, a 100+ institution network and consultation funnels.',
            image: '/work-therealme.png',
            metrics: [
                { value: '2,000+', label: 'Professionals trained' },
                { value: '100+', label: 'Institutions' },
                { value: '4', label: 'Continents' },
                { value: '94%', label: 'Satisfaction' }
            ],
            results: ['Program catalog with request-details funnels', 'Global institution network with legal disclaimers handled', 'Consultation and contact forms wired end to end'],
            tech: ['SvelteKit', 'Tailwind CSS', 'Vercel'],
            liveUrl: 'https://www.therealmeglobal.com/'
        },
        {
            slug: 'swmf',
            title: 'Sanctuary Wealth Foundation',
            filter: 'Web Apps',
            category: 'Web & Non-Profit',
            tagline: 'NGO site with donation funnel',
            summary: 'Foundation website for SWMF - mission and SDG pages, founder story, core pillars and a live donation page to mobilize community support.',
            image: '/work-swmf.png',
            metrics: [
                { value: '5,000', label: 'Families empowered' },
                { value: '12+', label: 'Communities' },
                { value: '150', label: 'Workshops held' }
            ],
            results: ['Live /donate page to drive contributions', 'SDG-aligned content structure for credibility', 'Contact form with a 24-hour response promise'],
            tech: ['SvelteKit', 'Tailwind CSS', 'Vercel'],
            liveUrl: 'https://www.sanctuarywealthmf.com/'
        }
                        ];

    const featured = caseStudies.find((p) => p.featured) ?? caseStudies[0];
    // Value-ordered for investors: highest-impact builds first, NDA placeholders last
    const priority = ['edgetime', 'greyphoenix', 'therealme', 'swmf', 'veripasshub', 'labs', 'whatsapp-automation', 'gymhouse', 'courses', 'findsng', 'ryderx', 'kingcourt', 'flowspense', 'maison', 'keystone-asset', 'realestate', 'supplychain'];
    const rest = caseStudies
        .filter((p) => !p.featured)
        .sort((a, b) => (priority.indexOf(a.slug) ?? 99) - (priority.indexOf(b.slug) ?? 99));

	const filters = ['All', 'Web Apps', 'Mobile Apps', 'Custom Software', 'Automation', 'AI'];
	let activeFilter = $state('All');
	let visible = $derived(
		activeFilter === 'All'
			? rest
			: rest.filter((p) => (activeFilter === 'AI' ? p.category.includes('AI') : p.filter === activeFilter))
	);
	// Builds with a public screen get a picture; private client work is listed as text.
	let shown = $derived(visible.filter((p) => p.image));
	let privateWork = $derived(visible.filter((p) => !p.image));

	// The moving screenshots in the hero: two lanes, each rendered twice so the loop has no seam.
	const reel = [featured, ...rest.filter((p) => p.image)];
	const lanes = [reel.filter((_, i) => i % 2 === 0), reel.filter((_, i) => i % 2 === 1)];

	/** @param {MouseEvent} event @param {string} slug */
	async function jump(event, slug) {
		event.preventDefault();
		activeFilter = 'All';
		await tick();
		document
			.getElementById(`p-${slug}`)
			?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
	}

	/** @param {string} name */
	const buyHref = (name) =>
		`https://wa.me/2349033147769?text=${encodeURIComponent(`Hello RyderTech, I want to buy the ${name} template.`)}`;

	/** @param {number} n */
	const ms = (n) => (reducedMotion() ? 0 : n);

	const stats = [
		{ n: 100, suffix: '+', label: 'projects shipped' },
		{ n: 50, suffix: '+', label: 'happy clients' },
		{ n: 18, suffix: '', label: 'live AI tools' },
		{ n: 99, suffix: '%', label: 'client satisfaction' },
		{ n: 3, suffix: '', label: 'ventures incubated' }
	];

	// What we automate for clients (real, shipped work)
	const automations = [
		{ title: 'WhatsApp order flows', desc: 'An AI agent reads orders, checks inventory, sends Paystack invoice links and logs every order.' },
		{ title: 'Lead nurture and follow-ups', desc: 'Email and WhatsApp messages sent on schedule, paced to protect your sender reputation.' },
		{ title: 'Contract and document scanning', desc: 'A clause-by-clause risk scan with a plain-English report before anything gets signed.' },
		{ title: 'Content repurposing', desc: 'One blog post becomes posts, threads and a newsletter.' },
		{ title: 'Event access and QR gates', desc: 'VeripassHub checks a ticket in 0.4 seconds, shows attendance live and catches copies.' },
		{ title: 'Gym and membership operations', desc: 'Offline QR check-in, billing cycles and an attendance record.' }
	];
</script>

<svelte:head>
	<title>Our Work - RyderTech Case Studies | Web, Mobile, AI & Automation Builds</title>
	<link rel="canonical" href="https://www.rydertech.ng/work" />
	<meta
		name="description"
		content="Real RyderTech case studies: marketplaces, booking systems, AI platforms, client websites and automation systems (VeripassHub QR gates, WhatsApp order automation, Gym House)."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Our Work - RyderTech Case Studies" />
	<meta property="og:description" content="Marketplaces, booking systems, client websites and AI platforms we've shipped. See what we built." />
	<meta property="og:url" content="https://www.rydertech.ng/work" />
	<meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />
	<meta name="twitter:card" content="summary_large_image" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
	{@html `<script type="application/ld+json">${JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'RyderTech Work & Case Studies',
		url: 'https://www.rydertech.ng/work',
		isPartOf: { '@type': 'WebSite', name: 'RyderTech', url: 'https://www.rydertech.ng' },
		about: { '@type': 'ProfessionalService', name: 'RyderTech', url: 'https://www.rydertech.ng' }
	})}</script>`}
</svelte:head>

<div class="showcase">
	<div class="hero">
		<section class="wrap">
			<h1>
				<span class="row"><span style="--d: 0">Proof,</span> <span style="--d: 1">not</span></span>
				<span class="row"><span style="--d: 2">promises.</span></span>
			</h1>
			<div class="intro">
				<p>What we have built for founders and businesses across web, mobile, AI and automation. Pick a screen to see the story.</p>
				<p class="ctas">
					<a class="pill solid" href="/contact">Start your project</a>
					<a class="pill ghost" href="#automation">See automation work</a>
				</p>
			</div>
		</section>

		<div class="reel">
			{#each lanes as lane, l (l)}
				<div class="lane">
					<div class="track" class:back={l === 1}>
						{#each [0, 1] as copy (copy)}
							{#each lane as p (p.slug)}
								<a
									href="#p-{p.slug}"
									onclick={(e) => jump(e, p.slug)}
									aria-hidden={copy === 1}
									tabindex={copy === 1 ? -1 : 0}
								>
									<img src="/work-thumbs/{p.slug}.webp" alt="" width="600" height="375" />
									<span>{p.title}</span>
								</a>
							{/each}
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>

	<dl class="wrap stats">
		{#each stats as s (s.label)}
			<div>
				<dt use:countUp={s.n}>{s.n}{s.suffix}</dt>
				<dd>{s.label}</dd>
			</div>
		{/each}
	</dl>

	<section class="wrap" id="p-{featured.slug}">
		<div class="featured">
			<div>
				<h2>{featured.title}</h2>
				<p class="tag">{featured.tagline}</p>
				<p>{featured.summary}</p>
				<ul class="figures">
					{#each featured.metrics as m (m.label)}
						<li><strong>{m.value}</strong> <span>{m.label}</span></li>
					{/each}
				</ul>
				<p class="tech">Built with {featured.tech.join(', ')}.</p>
				<a class="pill solid" href={featured.liveUrl} target="_blank" rel="noopener">View it live</a>
			</div>
			<a class="pan" href={featured.liveUrl} target="_blank" rel="noopener" aria-label="Open {featured.title}">
				<span class="frame" use:reveal><img src={featured.image} alt="{featured.title} homepage" loading="lazy" /></span>
			</a>
		</div>
	</section>

	<section class="wrap pad" id="builds">
		<h2 class="mega" use:reveal>Every build</h2>
		<p class="sub">Client work and our own products, side by side.</p>

		<div class="filters" role="group" aria-label="Filter projects">
			{#each filters as f (f)}
				<button type="button" aria-pressed={activeFilter === f} onclick={() => (activeFilter = f)}>{f}</button>
			{/each}
		</div>

		<ul class="grid">
			{#each shown as p (p.slug)}
				<li id="p-{p.slug}" animate:flip={{ duration: ms(500) }} in:scale={{ start: 0.92, duration: ms(350) }}>
					<a class="shot" href={p.liveUrl} target="_blank" rel="noopener" aria-label="Open {p.title}">
						<span class="frame" use:reveal><img src={p.image} alt="{p.title}: {p.tagline}" loading="lazy" /></span>
					</a>
					<div class="about">
						<h3>{p.title}</h3>
						<p class="tag">{p.tagline}</p>
						<p>{p.summary}</p>
						<ul class="figures">
							{#each p.metrics as m (m.label)}
								<li><strong>{m.value}</strong> <span>{m.label}</span></li>
							{/each}
						</ul>
						<details>
							<summary>What we built</summary>
							<ul class="points">
								{#each p.results as r (r)}
									<li>{r}</li>
								{/each}
							</ul>
							<p class="tech">Built with {p.tech.join(', ')}.</p>
						</details>
						<p class="actions">
							{#if p.buyName}
								<a class="pill buy" href={buyHref(p.buyName)} target="_blank" rel="noopener">Buy template on WhatsApp</a>
							{/if}
							<a class="pill line" href={p.liveUrl} target="_blank" rel="noopener">{p.linkLabel ?? 'View demo'}</a>
						</p>
					</div>
				</li>
			{/each}
		</ul>

		{#if privateWork.length}
			<h3 class="private-title">Private client work</h3>
			<ul class="private">
				{#each privateWork as p (p.slug)}
					<li id="p-{p.slug}">
						<strong>{p.title}</strong>
						<span>{p.summary}</span>
						<a href="/contact">Ask about it</a>
					</li>
				{/each}
			</ul>
		{/if}

		{#if visible.length === 0}
			<p class="sub">No builds in this category yet. <a href="/contact">Tell us what you need.</a></p>
		{/if}
	</section>

	<section class="auto" id="automation">
		<div class="wrap pad">
			<h2 class="mega" use:reveal>We automate the work that eats your week</h2>
			<p class="sub">Built on n8n, the WhatsApp Business API and LLM agents. If it repeats daily, we can put an agent on it.</p>
			<ul>
				{#each automations as a (a.title)}
					<li use:reveal>
						<strong>{a.title}</strong>
						<span>{a.desc}</span>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<figure class="wrap pad">
		<blockquote use:reveal>
			"The travel booking platform developed by RyderTech revolutionized our business. Our bookings have increased by 60% since launch."
		</blockquote>
		<figcaption><strong>Divine Favour</strong>, Founder and CEO, DbTravels</figcaption>
	</figure>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Your project could be our next case study.</h2>
			<p class="ctas">
				<a class="pill solid" href="/contact">Get a free build plan</a>
				<a class="pill ghost" href="/labs">Try a free tool first</a>
			</p>
			<p class="investors">
				Investors and partners: email <a href="mailto:rydertech.ng@gmail.com">rydertech.ng@gmail.com</a> for the deck, live metrics and data room.
			</p>
		</div>
	</section>
</div>

<style>
	/* Positioned so it paints above the layout's fixed background shapes. */
	.showcase {
		position: relative;
		font-family: 'Instrument Sans', system-ui, sans-serif;
		color: #0e1533;
		background: #f4f5fa;
		line-height: 1.55;
		overflow-x: clip;
	}
	.wrap {
		max-width: 1200px;
		margin-inline: auto;
		padding-inline: 24px;
	}
	.pad {
		padding-block: 96px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	button {
		font: inherit;
		cursor: pointer;
	}
	h1,
	h2,
	h3,
	blockquote,
	dt {
		font-family: 'Bricolage Grotesque', 'Display Fallback', system-ui, sans-serif;
	}
	@font-face {
		font-family: 'Display Fallback';
		src: local('Arial Bold'), local('Arial-BoldMT'), local('Roboto Bold'), local('Roboto-Bold');
		size-adjust: 80%;
	}
	.showcase :global(:focus-visible) {
		outline: 3px solid #35c6e8;
		outline-offset: 3px;
	}

	/* Hero */
	.hero {
		background: #12206b;
		color: #fff;
		padding-block: 128px 56px;
	}
	h1 {
		margin: 0;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(64px, 12vw, 172px);
		line-height: 0.9;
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
	.intro {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-end;
		gap: 24px 48px;
		margin-top: 32px;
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
		padding: 12px 22px;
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
	.line {
		border-color: #12206b;
		color: #12206b;
	}
	.buy {
		border-color: #f2b92c;
		background: #f2b92c;
		color: #0e1533;
	}

	/* Moving screenshots */
	.reel {
		margin-top: 72px;
		transform: rotate(-2deg) scale(1.03);
	}
	.lane {
		overflow-x: auto;
		scrollbar-width: none;
		padding-block: 8px;
	}
	.track {
		display: flex;
		width: max-content;
		animation: slide 70s linear infinite;
	}
	.track.back {
		animation-direction: reverse;
	}
	.lane:hover .track {
		animation-play-state: paused;
	}
	/* Keyboard users get a still lane, so the focused screen can be scrolled into view. */
	.lane:has(:focus-visible) .track {
		animation: none;
	}
	.track a {
		position: relative;
		flex: none;
		width: clamp(200px, 26vw, 330px);
		margin-right: 16px;
		border-radius: 12px;
		overflow: hidden;
		/* Shows, with the name label, until the screenshot arrives. */
		background: #c3c9e4;
		transition: transform 0.25s cubic-bezier(0.2, 1.6, 0.4, 1);
	}
	.track a:hover {
		transform: translateY(-6px);
	}
	.track img {
		display: block;
		width: 100%;
		height: auto;
	}
	.track span {
		position: absolute;
		left: 8px;
		bottom: 8px;
		padding: 4px 12px;
		border-radius: 999px;
		background: #0e1533;
		font-size: 13px;
		font-weight: 700;
	}

	/* Numbers */
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 32px 16px;
		margin-block: 0;
		padding-block: 56px;
	}
	dt {
		font-weight: 800;
		font-size: 56px;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	dd {
		margin: 4px 0 0;
		color: #4a5275;
	}

	/* Featured */
	.featured {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 40px;
		padding: clamp(24px, 4vw, 48px);
		background: #12206b;
		color: #fff;
		border-radius: 24px;
		scroll-margin-top: 100px;
	}
	.featured > div {
		flex: 1 1 320px;
		min-width: 0;
	}
	.featured h2 {
		margin: 0;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(56px, 7vw, 96px);
		line-height: 0.95;
	}
	.featured p {
		color: #d9def7;
	}
	.featured .tag {
		margin: 8px 0 16px;
		font-size: 20px;
		font-weight: 700;
		color: #f2b92c;
	}
	.pan {
		flex: 1.3 1 340px;
		min-width: 0;
	}
	.pan img {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		object-position: top;
		transition: object-position 7s linear;
	}
	.pan:hover img,
	.pan:focus-visible img {
		object-position: bottom;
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
		margin: 16px 0 40px;
		max-width: 60ch;
		font-size: 18px;
		color: #4a5275;
	}

	/* Filters */
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 40px;
	}
	.filters button {
		font-weight: 700;
		border: 2px solid #12206b;
		border-radius: 999px;
		background: transparent;
		color: #12206b;
		padding: 10px 20px;
		transition: 0.2s;
	}
	.filters button[aria-pressed='true'] {
		background: #12206b;
		color: #fff;
	}

	/* Projects */
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(460px, 100%), 1fr));
		gap: 64px 32px;
	}
	.grid > li {
		min-width: 0;
		scroll-margin-top: 100px;
	}
	/* The first build in any filter gets the full width. */
	@media (min-width: 1000px) {
		.grid > li:first-child {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: 1.5fr 1fr;
			gap: 40px;
			align-items: center;
		}
		.grid > li:first-child h3 {
			margin-top: 0;
			font-size: 56px;
		}
	}
	.shot {
		display: block;
	}
	.frame {
		position: relative;
		display: block;
		overflow: hidden;
		border-radius: 16px;
		border: 1px solid #d5d9ea;
	}
	.shot img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		object-position: top;
		transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.shot:hover img {
		transform: scale(1.05);
	}
	/* A cover slides off each screenshot. Clipping the image itself would hide it from the observer. */
	.frame:global(.pre)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		background: #12206b;
		transform-origin: right;
	}
	.featured .frame:global(.pre)::after {
		background: #3142a0;
	}
	.frame:global(.pre.in)::after {
		transform: scaleX(0);
		transition: transform 1s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.about h3 {
		margin: 20px 0 0;
		font-weight: 800;
		font-stretch: 85%;
		font-size: 38px;
		line-height: 1.05;
	}
	.about .tag {
		margin: 4px 0 12px;
		font-weight: 700;
		color: #3142a0;
	}
	.about p {
		max-width: 65ch;
		color: #4a5275;
	}
	.figures {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 32px;
		margin: 20px 0;
	}
	.figures strong {
		display: block;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-size: 24px;
		line-height: 1.1;
	}
	.figures span {
		font-size: 13px;
		opacity: 0.8;
	}
	details {
		border-block: 1px solid #c3c9e4;
	}
	summary {
		padding: 12px 0;
		font-weight: 700;
		cursor: pointer;
	}
	.points {
		list-style: square;
		padding-left: 20px;
	}
	.tech {
		font-size: 14px;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-bottom: 0;
	}

	/* Private work */
	.private-title {
		margin: 72px 0 16px;
		font-size: 32px;
		font-weight: 800;
	}
	.private li {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 32px;
		padding: 20px 0;
		border-top: 1px solid #c3c9e4;
		scroll-margin-top: 100px;
	}
	.private strong {
		flex: 1 1 240px;
		font-size: 22px;
	}
	.private span {
		flex: 2 1 320px;
		color: #4a5275;
	}
	.private a,
	.sub a {
		font-weight: 700;
		text-decoration: underline;
	}

	/* Automation */
	.auto {
		background: #fff;
	}
	.auto ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr));
		gap: 0 48px;
	}
	.auto li {
		position: relative;
		padding: 24px 0 28px;
	}
	.auto li::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: 4px;
		background: #12206b;
		transform-origin: left;
	}
	.auto li:global(.pre)::before {
		transform: scaleX(0);
	}
	.auto li:global(.pre.in)::before {
		transform: none;
		transition: transform 1s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.auto strong {
		display: block;
		margin-bottom: 4px;
		font-size: 22px;
	}
	.auto span {
		color: #4a5275;
	}

	/* Review */
	figure {
		margin-block: 0;
	}
	blockquote {
		margin: 0;
		max-width: 28ch;
		font-weight: 600;
		font-size: clamp(30px, 4.4vw, 60px);
		line-height: 1.12;
	}
	blockquote:global(.pre) {
		opacity: 0;
		transform: translateY(32px);
	}
	blockquote:global(.pre.in) {
		opacity: 1;
		transform: none;
		transition: 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	figcaption {
		margin-top: 24px;
		color: #4a5275;
	}

	/* Closing */
	.closer {
		background: #12206b;
		color: #fff;
		padding-block: 96px;
	}
	.closer h2 {
		margin: 0 0 36px;
		max-width: 14ch;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(52px, 8vw, 112px);
		line-height: 0.95;
	}
	.investors {
		margin: 40px 0 0;
		color: #d9def7;
	}
	.investors a {
		font-weight: 700;
		text-decoration: underline;
		overflow-wrap: anywhere;
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(0.7em) rotate(4deg) scaleX(1.12);
		}
	}
	@keyframes slide {
		to {
			transform: translateX(-50%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.row span,
		.track {
			animation: none;
		}
		.showcase * {
			transition: none;
		}
	}
</style>
