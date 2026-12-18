<script lang="ts">
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Web Design & Software Development in Ibadan - RyderTech';
	const description = 'RyderTech builds fast, mobile-first websites, e-commerce stores, and custom software for businesses in Ibadan, Oyo State. Free estimates from an experienced Nigerian software agency.';
	const canonical = 'https://www.rydertech.ng/locations/ibadan-web-design';
	const keywords = 'web design Ibadan, web development Ibadan, software company Ibadan, Ibadan web designers, app development Ibadan, SEO Ibadan, software agency Ibadan Oyo State';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@rydertech', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Ibadan Web Design', url: '/locations/ibadan-web-design', current: true }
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
				description: 'Nigerian web development and software agency serving businesses in Ibadan with websites, web apps, and AI automation.',
				telephone: '+234-903-314-7769',
				email: 'rydertech.ng@gmail.com',
				priceRange: '\u20a6\u20a6\u20a6',
				address: {
					'@type': 'PostalAddress',
					addressCountry: 'NG',
					addressRegion: 'Oyo State',
					addressLocality: 'Ibadan'
				},
				geo: {
					'@type': 'GeoCoordinates',
					latitude: 7.3775,
					longitude: 3.9470
				},
				areaServed: 'Ibadan, Nigeria',
				sameAs: [
					'https://twitter.com/official_ryder0',
					'https://instagram.com/rydertech.ng'
				]
			},
			{
				'@type': 'Service',
				serviceType: 'Web Development',
				provider: { '@id': 'https://www.rydertech.ng/#business' },
				areaServed: 'Ibadan, Nigeria',
				name: 'Ibadan Web Design & Development',
				url: 'https://www.rydertech.ng/locations/ibadan-web-design'
			},
			{
				'@type': 'Service',
				serviceType: 'E-Commerce Development',
				provider: { '@id': 'https://www.rydertech.ng/#business' },
				areaServed: 'Ibadan, Nigeria',
				name: 'Ibadan E-Commerce Development',
				url: 'https://www.rydertech.ng/locations/ibadan-web-design'
			}
		]
	};

	// FAQs also rendered as FAQPage structured data for rich results.
	const faqs = [
		{
			question: 'How much does a website cost for a business in Ibadan?',
			answer: 'A small business website typically costs ₦250,000–₦550,000. Online stores with payment integration run ₦500,000–₦1,500,000, and custom software or portals start from ₦1,500,000. Use our free Website Cost Estimator for a tailored range in under two minutes.'
		},
		{
			question: 'Are you based in Ibadan? Can we meet?',
			answer: 'RyderTech is headquartered in Abuja and works with Ibadan businesses fully remotely — discovery calls, WhatsApp updates, and screen-share reviews keep projects moving without travel. Onsite visits can be arranged by appointment for qualifying projects.'
		},
		{
			question: 'Can you build a website for a school or training centre with online admissions?',
			answer: 'Yes. We build school websites with online admissions forms, fee payment integration, result portals, and parent communication — designed to reduce the queues and paperwork that slow admissions season down.'
		},
		{
			question: 'How long does a typical project take?',
			answer: 'A small business site takes 3–6 weeks. Booking platforms, portals, and online stores vary with integrations, typically 6–10 weeks. We share a clear timeline after a free discovery call.'
		}
	];
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<div class="container mx-auto px-4 py-30">
	<Breadcrumbs items={breadcrumbs} />

	<header class="grid gap-6 md:grid-cols-3 items-start mb-8">
		<div class="md:col-span-2">
			<h1 class="text-3xl md:text-4xl font-extrabold leading-tight">Web Design & Software Development in Ibadan</h1>
			<p class="mt-3 text-muted-foreground max-w-3xl">Ibadan is Nigeria's fastest-growing major city, with startups, real estate firms, schools, and hospitality businesses scaling faster than their websites can keep up. RyderTech builds fast, mobile-first websites and custom software for Ibadan businesses — from corporate sites that win client trust to booking platforms and internal tools. We're an experienced Nigerian agency working remotely with Ibadan clients, with clear calls, WhatsApp updates, and delivery you can track.</p>

			<div class="mt-6 flex flex-wrap gap-3">
				<a href="/contact" class="inline-flex items-center px-5 py-3 bg-primary text-white rounded-md shadow-sm hover:opacity-95">Get a free estimate</a>
				<a href="/services" class="inline-flex items-center px-5 py-3 border rounded-md text-foreground hover:bg-gray-50">See our services</a>
			</div>
		</div>

		<aside class="rounded-lg border p-5 bg-white/50">
			<h3 class="font-semibold">Serving Ibadan businesses</h3>
			<p class="text-sm text-muted-foreground mt-2">Abuja-based agency, remote delivery across Ibadan and Oyo State. Onsite visits available by appointment for qualifying projects.</p>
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
			<h2 class="text-2xl font-semibold">What we build for Ibadan businesses</h2>
			<p class="text-muted-foreground">From a Bodija real-estate firm that needs listings clients can browse, to a school that wants admissions online, our deliverables fit how Ibadan businesses actually operate:</p>
			<ul class="list-disc ml-5 space-y-2">
				<li>Corporate and professional-services websites that build client trust</li>
				<li>Real-estate listing platforms with search, enquiries, and WhatsApp tours</li>
				<li>Online admissions and portals for schools and training centres</li>
				<li>Booking and reservation systems for hospitality and events businesses</li>
				<li>E-commerce stores with Paystack and Flutterwave integration</li>
				<li>Local SEO so customers searching for your services in Ibadan find you first</li>
				<li>AI chatbots and WhatsApp assistants that handle enquiries 24/7</li>
			</ul>

			<h3 class="text-xl font-semibold">Why Ibadan businesses choose RyderTech</h3>
			<p class="text-muted-foreground">Ibadan companies compete with Lagos firms on price and locality — your website has to look the part and load fast while doing it. We build mobile-first, fast-loading sites tuned to Nigerian networks, with the payment, booking, and WhatsApp integrations your customers already use. Because we build both the website and the software behind it, one team can take you from a first landing page to a full internal platform without handovers.</p>

			<h3 class="text-xl font-semibold">Free tools to plan your project</h3>
			<p class="text-muted-foreground">Before you commit to any agency, get the numbers first:</p>
			<ul class="list-disc ml-5 space-y-2">
				<li><a class="text-primary underline" href="/labs/cost-estimator">Website Cost Estimator</a> - a tailored build range in under two minutes.</li>
				<li><a class="text-primary underline" href="/labs/visibility">Local Visibility Audit</a> - see how findable your business is on Google in Ibadan.</li>
				<li><a class="text-primary underline" href="/labs/revleak">RevLeak Auditor</a> - calculate the revenue a slow website is costing you.</li>
			</ul>

			<h3 class="text-xl font-semibold">Recent work in our portfolio</h3>
			<div class="space-y-4">
				<article class="p-4 border rounded">
					<h4 class="font-medium">E-commerce for a retail brand</h4>
					<p class="text-sm text-muted-foreground mt-1">Launched a secure online store with local payments that increased online orders by 75% within 3 months.</p>
				</article>
				<article class="p-4 border rounded">
					<h4 class="font-medium">Client portal for a services firm</h4>
					<p class="text-sm text-muted-foreground mt-1">A self-serve portal that cut repetitive admin calls and shortened the client onboarding cycle.</p>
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
				<h4 class="font-semibold">Built for how Ibadan buys</h4>
				<p class="text-sm text-muted-foreground mt-1">WhatsApp-first enquiries, local payment gateways, and pages fast enough for 3G.</p>
			</div>

			<div class="p-4 border rounded">
				<h4 class="font-semibold">Ibadan businesses we serve</h4>
				<p class="text-sm text-muted-foreground mt-1">Real estate firms, schools, hospitality and events businesses, clinics, retailers, startups, and professional practices across Oyo State.</p>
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


		<p class="mt-6"><a class="text-primary underline font-medium" href="/contact">Talk to us about your Ibadan project →</a></p>
	</section>
</div>
