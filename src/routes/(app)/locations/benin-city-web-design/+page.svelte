<script lang="ts">
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Web Design & Software Development in Benin City - RyderTech';
	const description = 'RyderTech builds fast, conversion-focused websites, booking platforms, and custom software for businesses in Benin City, Edo State. Free estimates from an experienced Nigerian software agency.';
	const canonical = 'https://www.rydertech.ng/locations/benin-city-web-design';
	const keywords = 'web design Benin City, web development Benin City, software company Benin City, Benin web designers, app development Edo State, SEO Benin City, software agency Benin City Nigeria';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@rydertech', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Benin City Web Design', url: '/locations/benin-city-web-design', current: true }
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
				description: 'Nigerian web development and software agency serving businesses in Benin City with websites, booking platforms, and AI automation.',
				telephone: '+234-903-314-7769',
				email: 'rydertech.ng@gmail.com',
				priceRange: '\u20a6\u20a6\u20a6',
				address: {
					'@type': 'PostalAddress',
					addressCountry: 'NG',
					addressRegion: 'Edo State',
					addressLocality: 'Benin City'
				},
				geo: {
					'@type': 'GeoCoordinates',
					latitude: 6.3350,
					longitude: 5.6037
				},
				areaServed: 'Benin City, Nigeria',
				sameAs: [
					'https://twitter.com/official_ryder0',
					'https://instagram.com/rydertech.ng'
				]
			},
			{
				'@type': 'Service',
				serviceType: 'Web Development',
				provider: { '@id': 'https://www.rydertech.ng/#business' },
				areaServed: 'Benin City, Nigeria',
				name: 'Benin City Web Design & Development',
				url: 'https://www.rydertech.ng/locations/benin-city-web-design'
			},
			{
				'@type': 'Service',
				serviceType: 'E-Commerce Development',
				provider: { '@id': 'https://www.rydertech.ng/#business' },
				areaServed: 'Benin City, Nigeria',
				name: 'Benin City E-Commerce Development',
				url: 'https://www.rydertech.ng/locations/benin-city-web-design'
			}
		]
	};

	// FAQs also rendered as FAQPage structured data for rich results.
	const faqs = [
		{
			question: 'How much does a website cost for a business in Benin City?',
			answer: 'A small business website typically costs ₦250,000–₦550,000. Booking platforms and online stores run ₦500,000–₦1,500,000, and custom software starts from ₦1,500,000. Use our free Website Cost Estimator for a tailored range in under two minutes.'
		},
		{
			question: 'Are you based in Benin City? Can we meet?',
			answer: 'RyderTech is headquartered in Abuja and works with Benin City businesses fully remotely — calls, WhatsApp updates, and screen-share reviews keep projects on track. Onsite visits can be arranged by appointment for qualifying projects.'
		},
		{
			question: 'Can you build online reservations for our hotel or guest house?',
			answer: 'Yes. We build reservation systems with room inventory, deposits and full payment, confirmation via WhatsApp or email, and a staff dashboard — sized from a small guest house to a full hotel.'
		},
		{
			question: 'Can you help us show up on Google searches in Benin City?',
			answer: 'Yes. Every build includes on-page SEO basics, and we offer dedicated local SEO — Google Business Profile optimisation, structured data, and content targeting Benin City and Edo State searches.'
		}
	];
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<div class="container mx-auto px-4 py-30">
	<Breadcrumbs items={breadcrumbs} />

	<header class="grid gap-6 md:grid-cols-3 items-start mb-8">
		<div class="md:col-span-2">
			<h1 class="text-3xl md:text-4xl font-extrabold leading-tight">Web Design & Software Development in Benin City</h1>
			<p class="mt-3 text-muted-foreground max-w-3xl">Benin City sits on one of Nigeria's busiest commercial corridors — but too many of its hotels, workshops, distributors, and service firms still run entirely on phone calls and walk-ins. RyderTech builds websites, booking platforms, and custom software for Benin City businesses, delivered remotely by an experienced Nigerian agency with clear communication from day one.</p>

			<div class="mt-6 flex flex-wrap gap-3">
				<a href="/contact" class="inline-flex items-center px-5 py-3 bg-primary text-white rounded-md shadow-sm hover:opacity-95">Get a free estimate</a>
				<a href="/services" class="inline-flex items-center px-5 py-3 border rounded-md text-foreground hover:bg-gray-50">See our services</a>
			</div>
		</div>

		<aside class="rounded-lg border p-5 bg-white/50">
			<h3 class="font-semibold">Serving Benin City businesses</h3>
			<p class="text-sm text-muted-foreground mt-2">Abuja-based agency, remote delivery across Benin City and Edo State. Onsite visits available by appointment for qualifying projects.</p>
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
			<h2 class="text-2xl font-semibold">What we build for Benin City businesses</h2>
			<p class="text-muted-foreground">From a GRA hotel that needs online reservations to an auto-workshop managing jobs and parts, our deliverables fit how Benin City businesses actually operate:</p>
			<ul class="list-disc ml-5 space-y-2">
				<li>Hotel and hospitality sites with online reservations and payment</li>
				<li>Job and workshop management systems with parts and billing records</li>
				<li>E-commerce stores with Paystack and Flutterwave integration</li>
				<li>Logistics and distribution apps with trip and delivery tracking</li>
				<li>Professional websites for firms serving the oil and gas services sector</li>
				<li>Local SEO for customers searching for your services in Benin City</li>
				<li>AI chatbots and WhatsApp assistants that take enquiries 24/7</li>
			</ul>

			<h3 class="text-xl font-semibold">Why Benin City businesses choose RyderTech</h3>
			<p class="text-muted-foreground">Benin City's commercial traffic is real — travellers, students, and businesses pass through daily, and they all search online before they buy. We build fast, mobile-first sites that turn that search traffic into bookings and orders, with the WhatsApp and payment integrations your customers already use. And because we build both the website and the software behind it, one team takes you from landing page to full operations platform.</p>

			<h3 class="text-xl font-semibold">Free tools to plan your project</h3>
			<p class="text-muted-foreground">Before you commit to any agency, get the numbers first:</p>
			<ul class="list-disc ml-5 space-y-2">
				<li><a class="text-primary underline" href="/labs/cost-estimator">Website Cost Estimator</a> - a tailored build range in under two minutes.</li>
				<li><a class="text-primary underline" href="/labs/visibility">Local Visibility Audit</a> - see how findable your business is on Google in Benin City.</li>
				<li><a class="text-primary underline" href="/labs/revleak">RevLeak Auditor</a> - calculate the revenue a slow website is costing you.</li>
			</ul>

			<h3 class="text-xl font-semibold">Recent work in our portfolio</h3>
			<div class="space-y-4">
				<article class="p-4 border rounded">
					<h4 class="font-medium">Booking platform for a travel company</h4>
					<p class="text-sm text-muted-foreground mt-1">A booking and payments platform that grew client bookings by 60% after launch.</p>
				</article>
				<article class="p-4 border rounded">
					<h4 class="font-medium">Operations app for a services business</h4>
					<p class="text-sm text-muted-foreground mt-1">Job tracking and invoicing automation that cut admin hours and payment delays.</p>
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
				<h4 class="font-semibold">Built for Benin City buyers</h4>
				<p class="text-sm text-muted-foreground mt-1">Online booking, WhatsApp ordering, and payment gateways customers already trust.</p>
			</div>

			<div class="p-4 border rounded">
				<h4 class="font-semibold">Benin City businesses we serve</h4>
				<p class="text-sm text-muted-foreground mt-1">Hotels and hospitality, auto and technical workshops, distributors and logistics firms, schools, retailers, and professional practices across Edo State.</p>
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


		<p class="mt-6"><a class="text-primary underline font-medium" href="/contact">Talk to us about your Benin City project →</a></p>
	</section>
</div>
