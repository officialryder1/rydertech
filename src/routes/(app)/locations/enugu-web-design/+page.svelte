<script lang="ts">
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Web Design & Software Development in Enugu - RyderTech';
	const description = 'RyderTech builds professional websites, booking platforms, and custom software for businesses in Enugu, Enugu State. Free estimates from an experienced Nigerian software agency.';
	const canonical = 'https://www.rydertech.ng/locations/enugu-web-design';
	const keywords = 'web design Enugu, web development Enugu, software company Enugu, Enugu web designers, app development Enugu, SEO Enugu, software agency Enugu Nigeria';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@rydertech', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Enugu Web Design', url: '/locations/enugu-web-design', current: true }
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
				description: 'Nigerian web development and software agency serving businesses in Enugu with websites, booking platforms, and AI automation.',
				telephone: '+234-903-314-7769',
				email: 'rydertech.ng@gmail.com',
				priceRange: '\u20a6\u20a6\u20a6',
				address: {
					'@type': 'PostalAddress',
					addressCountry: 'NG',
					addressRegion: 'Enugu State',
					addressLocality: 'Enugu'
				},
				geo: {
					'@type': 'GeoCoordinates',
					latitude: 6.5244,
					longitude: 7.5220
				},
				areaServed: 'Enugu, Nigeria',
				sameAs: [
					'https://twitter.com/official_ryder0',
					'https://instagram.com/rydertech.ng'
				]
			},
			{
				'@type': 'Service',
				serviceType: 'Web Development',
				provider: { '@id': 'https://www.rydertech.ng/#business' },
				areaServed: 'Enugu, Nigeria',
				name: 'Enugu Web Design & Development',
				url: 'https://www.rydertech.ng/locations/enugu-web-design'
			},
			{
				'@type': 'Service',
				serviceType: 'Software Development',
				provider: { '@id': 'https://www.rydertech.ng/#business' },
				areaServed: 'Enugu, Nigeria',
				name: 'Enugu Custom Software',
				url: 'https://www.rydertech.ng/locations/enugu-web-design'
			}
		]
	};

	// FAQs also rendered as FAQPage structured data for rich results.
	const faqs = [
		{
			question: 'How much does a website cost for a business in Enugu?',
			answer: 'A small business website typically costs ₦250,000–₦550,000. Booking platforms and online stores run ₦500,000–₦1,500,000, and custom software starts from ₦1,500,000. Use our free Website Cost Estimator for a tailored range in under two minutes.'
		},
		{
			question: 'Are you based in Enugu? Can we meet?',
			answer: 'RyderTech is headquartered in Abuja and works with Enugu businesses fully remotely — calls, WhatsApp, and screen-share reviews keep everything on track. Onsite visits can be arranged by appointment for qualifying projects.'
		},
		{
			question: 'Can you build an online booking system for our clinic or hotel?',
			answer: 'Yes — booking systems are one of our most requested builds. We handle appointment slots, deposits and full payment, WhatsApp/SMS reminders, and staff-side calendars, all sized to your operation.'
		},
		{
			question: 'Do you work with government contractors or NGOs in the South East?',
			answer: 'Yes. We build portals, data-collection systems, and reporting dashboards for organisations that need documentation and audit trails, and we can structure procurement-ready documentation when required.'
		}
	];
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<div class="container mx-auto px-4 py-30">
	<Breadcrumbs items={breadcrumbs} />

	<header class="grid gap-6 md:grid-cols-3 items-start mb-8">
		<div class="md:col-span-2">
			<h1 class="text-3xl md:text-4xl font-extrabold leading-tight">Web Design & Software Development in Enugu</h1>
			<p class="mt-3 text-muted-foreground max-w-3xl">Enugu's professional firms, hospitals, hotels, and government contractors still lose too much business to paper processes and phone-tag. RyderTech builds websites and custom software for Enugu businesses — booking systems, client portals, e-commerce, and automation — delivered remotely by an experienced Nigerian agency that keeps you updated on WhatsApp, not on hold.</p>

			<div class="mt-6 flex flex-wrap gap-3">
				<a href="/contact" class="inline-flex items-center px-5 py-3 bg-primary text-white rounded-md shadow-sm hover:opacity-95">Get a free estimate</a>
				<a href="/services" class="inline-flex items-center px-5 py-3 border rounded-md text-foreground hover:bg-gray-50">See our services</a>
			</div>
		</div>

		<aside class="rounded-lg border p-5 bg-white/50">
			<h3 class="font-semibold">Serving Enugu businesses</h3>
			<p class="text-sm text-muted-foreground mt-2">Abuja-based agency, remote delivery across Enugu and the South East. Onsite visits available by appointment for qualifying projects.</p>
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
			<h2 class="text-2xl font-semibold">What we build for Enugu businesses</h2>
			<p class="text-muted-foreground">From an Independence Layout practice that needs online appointments to a logistics firm drowning in manual trip sheets, our deliverables fit how Enugu businesses actually operate:</p>
			<ul class="list-disc ml-5 space-y-2">
				<li>Professional websites for law firms, consultancies, and medical practices</li>
				<li>Online booking and appointment systems for clinics and spas</li>
				<li>Hotel and hospitality sites with reservation and payment flows</li>
				<li>Client portals and document management for professional firms</li>
				<li>E-commerce stores with Paystack and Flutterwave integration</li>
				<li>Local SEO for customers searching for your services in Enugu</li>
				<li>Back-office automation that removes manual data entry and paperwork</li>
			</ul>

			<h3 class="text-xl font-semibold">Why Enugu businesses choose RyderTech</h3>
			<p class="text-muted-foreground">Enugu runs on relationships — but your next client still checks your website before calling. We build professional sites that carry the trust you've earned offline, plus the booking, payment, and automation tools that free your staff from repetitive work. Everything is mobile-first and fast on South East networks, and because we build both websites and the software behind them, one team handles the whole journey.</p>

			<h3 class="text-xl font-semibold">Free tools to plan your project</h3>
			<p class="text-muted-foreground">Before you commit to any agency, get the numbers first:</p>
			<ul class="list-disc ml-5 space-y-2">
				<li><a class="text-primary underline" href="/labs/cost-estimator">Website Cost Estimator</a> - a tailored build range in under two minutes.</li>
				<li><a class="text-primary underline" href="/labs/visibility">Local Visibility Audit</a> - see how findable your business is on Google in Enugu.</li>
				<li><a class="text-primary underline" href="/labs/revleak">RevLeak Auditor</a> - calculate the revenue a slow website is costing you.</li>
			</ul>

			<h3 class="text-xl font-semibold">Recent work in our portfolio</h3>
			<div class="space-y-4">
				<article class="p-4 border rounded">
					<h4 class="font-medium">Booking platform for a travel company</h4>
					<p class="text-sm text-muted-foreground mt-1">A booking and payments platform that grew client bookings by 60% after launch.</p>
				</article>
				<article class="p-4 border rounded">
					<h4 class="font-medium">Automation for a services firm</h4>
					<p class="text-sm text-muted-foreground mt-1">Invoice and onboarding automation that removed hours of copy-paste work every week.</p>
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
				<h4 class="font-semibold">Built for Enugu clients</h4>
				<p class="text-sm text-muted-foreground mt-1">Online booking, WhatsApp enquiries, and payment gateways your clients already trust.</p>
			</div>

			<div class="p-4 border rounded">
				<h4 class="font-semibold">Enugu businesses we serve</h4>
				<p class="text-sm text-muted-foreground mt-1">Law and consultancy firms, clinics and hospitals, hotels and hospitality, schools, retailers, and logistics firms across Enugu State.</p>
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


		<p class="mt-6"><a class="text-primary underline font-medium" href="/contact">Talk to us about your Enugu project →</a></p>
	</section>
</div>
