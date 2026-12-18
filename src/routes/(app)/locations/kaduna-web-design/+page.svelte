<script lang="ts">
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Web Design & Software Development in Kaduna - RyderTech';
	const description = 'RyderTech builds fast, conversion-focused websites, portals, and custom software for businesses and organisations in Kaduna, Kaduna State. Free estimates from an experienced Nigerian software agency.';
	const canonical = 'https://www.rydertech.ng/locations/kaduna-web-design';
	const keywords = 'web design Kaduna, web development Kaduna, software company Kaduna, Kaduna web designers, app development Kaduna, SEO Kaduna, software agency Kaduna Nigeria';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@rydertech', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Kaduna Web Design', url: '/locations/kaduna-web-design', current: true }
	];
	let faq1 = false;
	let faq2 = false;
	let faq3 = false;
	let faq4 = false;

	const jsonLd = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'LocalBusiness',
				'@id': 'https://www.rydertech.ng/#business',
				name: 'RyderTech',
				url: 'https://www.rydertech.ng',
				logo: 'https://www.rydertech.ng/logo.png',
				image: 'https://www.rydertech.ng/icons/og-image.png',
				description: 'Nigerian web development and software agency serving businesses and organisations in Kaduna with websites, portals, and AI automation.',
				telephone: '+234-903-314-7769',
				email: 'rydertech.ng@gmail.com',
				priceRange: '\u20a6\u20a6\u20a6',
				address: {
					'@type': 'PostalAddress',
					addressCountry: 'NG',
					addressRegion: 'Kaduna State',
					addressLocality: 'Kaduna'
				},
				geo: {
					'@type': 'GeoCoordinates',
					latitude: 10.5222,
					longitude: 7.4383
				},
				areaServed: 'Kaduna, Nigeria',
				sameAs: [
					'https://twitter.com/official_ryder0',
					'https://instagram.com/rydertech.ng'
				]
			},
			{
				'@type': 'Service',
				serviceType: 'Web Development',
				provider: { '@id': 'https://www.rydertech.ng/#business' },
				areaServed: 'Kaduna, Nigeria',
				name: 'Kaduna Web Design & Development',
				url: 'https://www.rydertech.ng/locations/kaduna-web-design'
			},
			{
				'@type': 'Service',
				serviceType: 'Software Development',
				provider: { '@id': 'https://www.rydertech.ng/#business' },
				areaServed: 'Kaduna, Nigeria',
				name: 'Kaduna Custom Software & Portals',
				url: 'https://www.rydertech.ng/locations/kaduna-web-design'
			}
		]
	};

	// FAQs also rendered as FAQPage structured data for rich results.
	const faqs = [
		{
			question: 'How much does a website cost for a business in Kaduna?',
			answer: 'A small business website typically costs ₦250,000–₦550,000. Portals and online stores run ₦500,000–₦1,500,000, and custom software starts from ₦1,500,000. Use our free Website Cost Estimator for a tailored range in under two minutes.'
		},
		{
			question: 'Are you based in Kaduna? Can we meet?',
			answer: 'RyderTech is headquartered in Abuja — two hours from Kaduna — and works with Kaduna organisations fully remotely. Because we\'re close, onsite visits are easy to arrange by appointment when a project needs one.'
		},
		{
			question: 'Can you build a data-collection or reporting system for an NGO or programme?',
			answer: 'Yes. We build field data collection (works on low-end phones), validation, dashboards, and donor-ready exports — designed so programme staff can use it without training weeks.'
		},
		{
			question: 'How do you handle projects with procurement or documentation requirements?',
			answer: 'We provide structured proposals, scope documents, and milestone reporting that procurement teams can work with, and we\'re happy to fit your organisation\'s approval process before work starts.'
		}
	];
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<div class="container mx-auto px-4 py-30">
	<Breadcrumbs items={breadcrumbs} />

	<header class="grid gap-6 md:grid-cols-3 items-start mb-8">
		<div class="md:col-span-2">
			<h1 class="text-3xl md:text-4xl font-extrabold leading-tight">Web Design & Software Development in Kaduna</h1>
			<p class="mt-3 text-muted-foreground max-w-3xl">Kaduna's institutions, agro-businesses, and NGOs need software that works with intermittent power, real-world networks, and strict reporting requirements — not glossy templates. RyderTech builds websites, data portals, and custom software for Kaduna organisations, delivered remotely by an experienced Nigerian agency.</p>

			<div class="mt-6 flex flex-wrap gap-3">
				<a href="/contact" class="inline-flex items-center px-5 py-3 bg-primary text-white rounded-md shadow-sm hover:opacity-95">Get a free estimate</a>
				<a href="/services" class="inline-flex items-center px-5 py-3 border rounded-md text-foreground hover:bg-gray-50">See our services</a>
			</div>
		</div>

		<aside class="rounded-lg border p-5 bg-white/50">
			<h3 class="font-semibold">Serving Kaduna organisations</h3>
			<p class="text-sm text-muted-foreground mt-2">Abuja-based agency (2 hours away), remote delivery across Kaduna State. Onsite visits available by appointment for qualifying projects.</p>
			<dl class="mt-4 space-y-2 text-sm">
				<div>
					<dt class="font-medium">Typical project</dt>
					<dd>Small business site: &#8358;250,000 - &#8358;550,000</dd>
				</div>
				<div>
					<dt class="font-medium">E-commerce</dt>
					<dd>From &#8358;500,000 - &#8358;1,500,000+</dd>
				</div>
				<div>
					<dt class="font-medium">Custom software / web app</dt>
					<dd>From &#8358;1,500,000</dd>
				</div>
			</dl>
			<a href="/contact" class="mt-4 inline-block text-sm font-medium text-primary">Contact us &rarr;</a>
		</aside>
	</header>

	<section class="grid gap-8 md:grid-cols-3 mb-12">
		<div class="md:col-span-2 space-y-6">
			<h2 class="text-2xl font-semibold">What we build for Kaduna organisations</h2>
			<p class="text-muted-foreground">From an NGO that needs field data collection to an agro-processor tracking inventory across depots, our deliverables fit Kaduna's operating realities:</p>
			<ul class="list-disc ml-5 space-y-2">
				<li>Institutional and corporate websites that document impact professionally</li>
				<li>Data-collection portals and reporting dashboards for NGOs and programmes</li>
				<li>Inventory and supply-chain apps for agro-processing and distribution</li>
				<li>Member or staff portals with roles, documents, and audit trails</li>
				<li>E-commerce and order-management for retail and distribution businesses</li>
				<li>Local SEO so customers searching for your services in Kaduna find you</li>
				<li>AI chatbots and WhatsApp assistants that answer enquiries 24/7</li>
			</ul>

			<h3 class="text-xl font-semibold">Why Kaduna organisations choose RyderTech</h3>
			<p class="text-muted-foreground">We're two hours down the road in Abuja and we build for Nigerian conditions: pages that load fast on real networks, tools that tolerate unreliable power and pick up where they left off, and reporting your board or donor can trust. One team builds both the website and the systems behind it, so nothing gets lost between the design agency and the software vendor.</p>

			<h3 class="text-xl font-semibold">Free tools to plan your project</h3>
			<p class="text-muted-foreground">Before you commit to any agency, get the numbers first:</p>
			<ul class="list-disc ml-5 space-y-2">
				<li><a class="text-primary underline" href="/labs/cost-estimator">Website Cost Estimator</a> - a tailored build range in under two minutes.</li>
				<li><a class="text-primary underline" href="/labs/visibility">Local Visibility Audit</a> - see how findable your business is on Google in Kaduna.</li>
				<li><a class="text-primary underline" href="/labs/revleak">RevLeak Auditor</a> - calculate the revenue a slow website is costing you.</li>
			</ul>

			<h3 class="text-xl font-semibold">Recent work in our portfolio</h3>
			<div class="space-y-4">
				<article class="p-4 border rounded">
					<h4 class="font-medium">Data portal for a programme</h4>
					<p class="text-sm text-muted-foreground mt-1">A reporting portal that replaced scattered spreadsheets and email attachments with one source of truth.</p>
				</article>
				<article class="p-4 border rounded">
					<h4 class="font-medium">E-commerce for a retail brand</h4>
					<p class="text-sm text-muted-foreground mt-1">An online store with local payments that increased orders by 75% within 3 months.</p>
				</article>
			</div>
		</div>

		<aside class="space-y-4">
			<div class="p-4 border rounded">
				<h4 class="font-semibold">Free discovery call</h4>
				<p class="text-sm text-muted-foreground mt-1">Book a 30-minute call to scope your project and get a transparent, no-pressure estimate.</p>
				<a href="/contact" class="mt-3 inline-block px-4 py-2 bg-primary text-white rounded">Book now</a>
			</div>

			<div class="p-4 border rounded">
				<h4 class="font-semibold">Built for real conditions</h4>
				<p class="text-sm text-muted-foreground mt-1">Lightweight pages, offline-tolerant workflows, and WhatsApp-first communication.</p>
			</div>

			<div class="p-4 border rounded">
				<h4 class="font-semibold">Kaduna businesses we serve</h4>
				<p class="text-sm text-muted-foreground mt-1">NGOs and development programmes, agro-processors, schools, healthcare providers, retailers, and professional firms across Kaduna State.</p>
			</div>
		</aside>
	</section>

	<section class="prose max-w-none">
		<h2>Frequently asked questions</h2>

		<div class="mt-3">
			<button
				class="w-full text-left font-medium flex items-center justify-between"
				aria-expanded={faq1}
				on:click={() => (faq1 = !faq1)}>
				<span>{faqs[0].question}</span>
				<svg class="w-4 h-4 ml-3 transition-transform" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" xmlns="http://www.w3.org/2000/svg" style:transform={faq1 ? 'rotate(90deg)' : 'rotate(0deg)'}>
					<path d="M6 4l8 6-8 6" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</button>
			{#if faq1}
				<p class="mt-2 text-muted-foreground">{faqs[0].answer}</p>
			{/if}
		</div>

		<div class="mt-3">
			<button
				class="w-full text-left font-medium flex items-center justify-between"
				aria-expanded={faq2}
				on:click={() => (faq2 = !faq2)}>
				<span>{faqs[1].question}</span>
				<svg class="w-4 h-4 ml-3 transition-transform" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" xmlns="http://www.w3.org/2000/svg" style:transform={faq2 ? 'rotate(90deg)' : 'rotate(0deg)'}>
					<path d="M6 4l8 6-8 6" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</button>
			{#if faq2}
				<p class="mt-2 text-muted-foreground">{faqs[1].answer}</p>
			{/if}
		</div>

		<div class="mt-3">
			<button
				class="w-full text-left font-medium flex items-center justify-between"
				aria-expanded={faq3}
				on:click={() => (faq3 = !faq3)}>
				<span>{faqs[2].question}</span>
				<svg class="w-4 h-4 ml-3 transition-transform" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" xmlns="http://www.w3.org/2000/svg" style:transform={faq3 ? 'rotate(90deg)' : 'rotate(0deg)'}>
					<path d="M6 4l8 6-8 6" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</button>
			{#if faq3}
				<p class="mt-2 text-muted-foreground">{faqs[2].answer}</p>
			{/if}
		</div>

		<div class="mt-3">
			<button
				class="w-full text-left font-medium flex items-center justify-between"
				aria-expanded={faq4}
				on:click={() => (faq4 = !faq4)}>
				<span>{faqs[3].question}</span>
				<svg class="w-4 h-4 ml-3 transition-transform" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" xmlns="http://www.w3.org/2000/svg" style:transform={faq4 ? 'rotate(90deg)' : 'rotate(0deg)'}>
					<path d="M6 4l8 6-8 6" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</button>
			{#if faq4}
				<p class="mt-2 text-muted-foreground">{faqs[3].answer}</p>
			{/if}
		</div>


		<p class="mt-6"><a class="text-primary underline font-medium" href="/contact">Talk to us about your Kaduna project →</a></p>
	</section>
</div>
