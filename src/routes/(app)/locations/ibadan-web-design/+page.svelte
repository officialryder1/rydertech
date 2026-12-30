<script lang="ts">
	import CityPage from '$lib/components/CityPage.svelte';
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Web Design & Software Development in Ibadan - RyderTech';
	const description = 'RyderTech builds fast, mobile-first websites, e-commerce stores, and custom software for businesses in Ibadan, Oyo State. Free estimates from an experienced Nigerian software agency.';
	const canonical = 'https://www.rydertech.ng/locations/ibadan-web-design';
	const keywords = 'web design Ibadan, web development Ibadan, software company Ibadan, Ibadan web designers, app development Ibadan, SEO Ibadan, software agency Ibadan Oyo State';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@official_ryder0', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Ibadan Web Design', url: '/locations/ibadan-web-design', current: true }
	];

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
					'https://x.com/official_ryder0',
					'https://www.instagram.com/rydertechafrica'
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
			answer: 'A small business website starts at ₦500,000. Online stores with payment integration run ₦500,000–₦1,500,000, and custom software or portals start from ₦1,500,000. Use our free Website Cost Estimator for a tailored range in under two minutes.'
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

	const page = {
		"h1": "Web Design & Software Development in Ibadan",
		"lead": "Ibadan is Nigeria's fastest-growing major city, with startups, real estate firms, schools, and hospitality businesses scaling faster than their websites can keep up. RyderTech builds fast, mobile-first websites and custom software for Ibadan businesses — from corporate sites that win client trust to booking platforms and internal tools. We're an experienced Nigerian agency working remotely with Ibadan clients, with clear calls, WhatsApp updates, and delivery you can track.",
		"ctas": [
			{
				"href": "/contact",
				"label": "Get a free estimate"
			},
			{
				"href": "/services",
				"label": "See our services"
			}
		],
		"local": {
			"title": "Serving Ibadan businesses",
			"text": "Abuja-based agency, remote delivery across Ibadan and Oyo State. Onsite visits available by appointment for qualifying projects.",
			"link": "Contact us →"
		},
		"prices": [
			{
				"label": "Typical project",
				"value": "Small business site: From ₦500,000"
			},
			{
				"label": "E-commerce",
				"value": "From ₦500,000 - ₦1,500,000+"
			},
			{
				"label": "Custom software / web app",
				"value": "From ₦1,500,000"
			}
		],
		"build": {
			"title": "What we build for Ibadan businesses",
			"intro": "From a Bodija real-estate firm that needs listings clients can browse, to a school that wants admissions online, our deliverables fit how Ibadan businesses actually operate:",
			"items": [
				"Corporate and professional-services websites that build client trust",
				"Real-estate listing platforms with search, enquiries, and WhatsApp tours",
				"Online admissions and portals for schools and training centres",
				"Booking and reservation systems for hospitality and events businesses",
				"E-commerce stores with Paystack and Flutterwave integration",
				"Local SEO so customers searching for your services in Ibadan find you first",
				"AI chatbots and WhatsApp assistants that handle enquiries 24/7"
			]
		},
		"why": {
			"title": "Why Ibadan businesses choose RyderTech",
			"text": "Ibadan companies compete with Lagos firms on price and locality — your website has to look the part and load fast while doing it. We build mobile-first, fast-loading sites tuned to Nigerian networks, with the payment, booking, and WhatsApp integrations your customers already use. Because we build both the website and the software behind it, one team can take you from a first landing page to a full internal platform without handovers."
		},
		"tools": {
			"title": "Free tools to plan your project",
			"intro": "Before you commit to any agency, get the numbers first:",
			"items": [
				{
					"href": "/labs/cost-estimator",
					"label": "Website Cost Estimator",
					"text": "- a tailored build range in under two minutes."
				},
				{
					"href": "/labs/visibility",
					"label": "Local Visibility Audit",
					"text": "- see how findable your business is on Google in Ibadan."
				},
				{
					"href": "/labs/revleak",
					"label": "RevLeak Auditor",
					"text": "- calculate the revenue a slow website is costing you."
				}
			]
		},
		"call": {
			"title": "Free discovery call",
			"text": "Book a 30-minute call to scope your project and get a transparent, no-pressure estimate.",
			"button": "Book now"
		},
		"notes": [
			{
				"title": "Built for how Ibadan buys",
				"text": "WhatsApp-first enquiries, local payment gateways, and pages fast enough for 3G."
			},
			{
				"title": "Ibadan businesses we serve",
				"text": "Real estate firms, schools, hospitality and events businesses, clinics, retailers, startups, and professional practices across Oyo State."
			}
		],
		"talk": "Talk to us about your Ibadan project →",
		"city": "ibadan"
	};
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<CityPage {...page} {breadcrumbs} {faqs} />
