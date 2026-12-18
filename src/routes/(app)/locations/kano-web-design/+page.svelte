
<script lang="ts">
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Web Design & Software Development in Kano - RyderTech';
	const description = 'RyderTech builds fast, conversion-focused websites, e-commerce stores, and custom software for businesses in Kano, Kano State. Get a free estimate from an experienced Nigerian software agency.';
	const canonical = 'https://www.rydertech.ng/locations/kano-web-design';
	const keywords = 'web design Kano, web development Kano, software company Kano, Kano web designers, e-commerce development Kano, app development Kano, SEO Kano, software agency Kano Nigeria';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@rydertech', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Kano Web Design', url: '/locations/kano-web-design', current: true }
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
				description: 'Nigerian web development and software agency serving businesses in Kano with websites, e-commerce platforms, and AI automation.',
				telephone: '+234-903-314-7769',
				email: 'rydertech.ng@gmail.com',
				priceRange: '₦₦₦',
				address: {
					'@type': 'PostalAddress',
					addressCountry: 'NG',
					addressRegion: 'Kano State',
					addressLocality: 'Kano'
				},
				geo: {
					'@type': 'GeoCoordinates',
					latitude: 12.0022,
					longitude: 8.592
				},
				areaServed: 'Kano, Nigeria',
				sameAs: [
					'https://twitter.com/official_ryder0',
					'https://instagram.com/rydertech.ng'
				]
			},
			{
				'@type': 'Service',
				serviceType: 'Web Development',
				provider: { '@id': 'https://www.rydertech.ng/#business' },
				areaServed: 'Kano, Nigeria',
				name: 'Kano Web Design & Development',
				url: 'https://www.rydertech.ng/locations/kano-web-design'
			},
			{
				'@type': 'Service',
				serviceType: 'E-Commerce Development',
				provider: { '@id': 'https://www.rydertech.ng/#business' },
				areaServed: 'Kano, Nigeria',
				name: 'Kano E-Commerce Development',
				url: 'https://www.rydertech.ng/locations/kano-web-design'
			}
		]
	};

	// FAQs also rendered as FAQPage structured data for rich results.
	const faqs = [
		{
			question: 'How much does a website cost for a business in Kano?',
			answer: 'A small business website typically costs ₦250,000–₦550,000. An online store with local payment integration (Paystack, Flutterwave) usually runs ₦500,000–₦1,500,000, and custom software starts from ₦1,500,000. Use our free Website Cost Estimator for a tailored range in under two minutes.'
		},
		{
			question: 'Are you based in Kano? Can we meet in person?',
			answer: 'RyderTech is headquartered in Abuja and works with Kano businesses fully remotely — calls, WhatsApp, and screen shares keep projects moving without travel. If a project genuinely needs an onsite visit, we arrange trips by appointment.'
		},
		{
			question: 'Can you build an online store for a Kano trading or distribution business?',
			answer: 'Yes — this is one of our core strengths. We build e-commerce platforms with inventory management, local and international payment gateways, delivery tracking, and WhatsApp ordering flows, so traders moving goods through Kano markets can sell beyond the shop front.'
		},
		{
			question: 'Do you build in Hausa or bilingual websites?',
			answer: 'We build fully bilingual (English/Hausa) sites when your customers need it — navigation, product pages, and checkout can all carry both languages. We\'ll help you decide based on your actual audience rather than adding translation for its own sake.'
		}
	];
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<div class="container mx-auto px-4 py-30">
	<Breadcrumbs items={breadcrumbs} />

	<header class="grid gap-6 md:grid-cols-3 items-start mb-8">
		<div class="md:col-span-2">
			<h1 class="text-3xl md:text-4xl font-extrabold leading-tight">Web Design & Software Development in Kano</h1>
			<p class="mt-3 text-muted-foreground max-w-3xl">Kano is one of West Africa's biggest commercial centres — and most of that trade still runs on phone calls, manual ledgers, and foot traffic. RyderTech builds websites, online stores, and custom software for Kano businesses ready to take orders, payments, and bookings online. We're an experienced Nigerian agency, fully remote-first, with Kano clients onboarded by call and WhatsApp.</p>

			<div class="mt-6 flex flex-wrap gap-3">
				<a href="/contact" class="inline-flex items-center px-5 py-3 bg-primary text-white rounded-md shadow-sm hover:opacity-95">Get a free estimate</a>
				<a href="/services" class="inline-flex items-center px-5 py-3 border rounded-md text-foreground hover:bg-gray-50">See our services</a>
			</div>
		</div>

		<aside class="rounded-lg border p-5 bg-white/50">
			<h3 class="font-semibold">Serving Kano businesses</h3>
			<p class="text-sm text-muted-foreground mt-2">Abuja-based agency, remote delivery across Kano State. Onsite visits available by appointment for qualifying projects.</p>
			<dl class="mt-4 space-y-2 text-sm">
				<div>
					<dt class="font-medium">Typical project</dt>
					<dd>Small business site: ₦250,000 - ₦550,000</dd>
				</div>
				<div>
					<dt class="font-medium">E-commerce</dt>
					<dd>From ₦500,000 - ₦1,500,000+</dd>
				</div>
				<div>
					<dt class="font-medium">Custom software / web app</dt>
					<dd>From ₦1,500,000</dd>
				</div>
			</dl>
			<a href="/contact" class="mt-4 inline-block text-sm font-medium text-primary">Contact us →</a>
		</aside>
	</header>

	<section class="grid gap-8 md:grid-cols-3 mb-12">
		<div class="md:col-span-2 space-y-6">
			<h2 class="text-2xl font-semibold">What we build for Kano businesses</h2>
			<p class="text-muted-foreground">From a trader in Sabon Gari taking their first online orders to a distributor automating inventory across multiple depots, our deliverables are built for how Kano actually does business:</p>
			<ul class="list-disc ml-5 space-y-2">
				<li>E-commerce stores with Paystack and Flutterwave integration and WhatsApp ordering</li>
				<li>Fast, lightweight sites that load well on 3G and mid-range phones</li>
				<li>Bilingual English/Hausa customer-facing pages where they convert better</li>
				<li>Inventory and distribution apps for trading, agro-processing, and manufacturing businesses</li>
				<li>Booking and payment platforms for schools, clinics, and hospitality</li>
				<li>Local SEO so you show up when customers search "web design Kano" or your services in Kano</li>
				<li>AI chatbots and WhatsApp assistants that answer customers 24/7</li>
			</ul>

			<h3 class="text-xl font-semibold">Why Kano businesses choose RyderTech</h3>
			<p class="text-muted-foreground">We're a Nigerian agency that understands northern Nigeria's commercial reality: price-sensitive customers, WhatsApp-first communication, and mobile networks that punish heavy websites. Everything we ship is mobile-first, fast on real-world connections, and designed to take payments the way your customers already pay. And because we build both websites and the software behind them, one team can take you from a first landing page to a full ordering and logistics platform.</p>

			<h3 class="text-xl font-semibold">Free tools to plan your project</h3>
			<p class="text-muted-foreground">Before you commit to any agency — in Kano or anywhere else — get the numbers first:</p>
			<ul class="list-disc ml-5 space-y-2">
				<li><a class="text-primary underline" href="/labs/cost-estimator">Website Cost Estimator</a> - a tailored build range in under two minutes.</li>
				<li><a class="text-primary underline" href="/labs/revleak">RevLeak Auditor</a> - see how much a slow or missing website costs you monthly.</li>
				<li><a class="text-primary underline" href="/labs/visibility">Local Visibility Audit</a> - check how findable your business is on Google in Kano.</li>
			</ul>

			<h3 class="text-xl font-semibold">Recent work in our portfolio</h3>
			<div class="space-y-4">
				<article class="p-4 border rounded">
					<h4 class="font-medium">E-commerce for a retail brand</h4>
					<p class="text-sm text-muted-foreground mt-1">Launched a secure online store with local payments that increased online orders by 75% within 3 months.</p>
				</article>
				<article class="p-4 border rounded">
					<h4 class="font-medium">Travel booking platform</h4>
					<p class="text-sm text-muted-foreground mt-1">A booking and payments platform that grew client bookings by 60% after launch.</p>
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
				<h4 class="font-semibold">Built for Kano buyers</h4>
				<p class="text-sm text-muted-foreground mt-1">WhatsApp ordering, local payment gateways, and lightweight pages that load fast on 3G.</p>
			</div>

			<div class="p-4 border rounded">
				<h4 class="font-semibold">Kano businesses we serve</h4>
				<p class="text-sm text-muted-foreground mt-1">Traders and distributors, agro-processors, manufacturers, schools, clinics, logistics operators, and professional firms across Kano State.</p>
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

		<p class="mt-6"><a class="text-primary underline font-medium" href="/contact">Talk to us about your Kano project →</a></p>
	</section>
</div>
