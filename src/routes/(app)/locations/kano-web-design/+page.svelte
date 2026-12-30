
<script lang="ts">
	import CityPage from '$lib/components/CityPage.svelte';
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Web Design & Software Development in Kano - RyderTech';
	const description = 'RyderTech builds fast, conversion-focused websites, e-commerce stores, and custom software for businesses in Kano, Kano State. Get a free estimate from an experienced Nigerian software agency.';
	const canonical = 'https://www.rydertech.ng/locations/kano-web-design';
	const keywords = 'web design Kano, web development Kano, software company Kano, Kano web designers, e-commerce development Kano, app development Kano, SEO Kano, software agency Kano Nigeria';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@official_ryder0', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Kano Web Design', url: '/locations/kano-web-design', current: true }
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
					'https://x.com/official_ryder0',
					'https://www.instagram.com/rydertechafrica'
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
			answer: 'A small business website starts at ₦500,000. An online store with local payment integration (Paystack, Flutterwave) usually runs ₦500,000–₦1,500,000, and custom software starts from ₦1,500,000. Use our free Website Cost Estimator for a tailored range in under two minutes.'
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

	const page = {
		"h1": "Web Design & Software Development in Kano",
		"lead": "Kano is one of West Africa's biggest commercial centres — and most of that trade still runs on phone calls, manual ledgers, and foot traffic. RyderTech builds websites, online stores, and custom software for Kano businesses ready to take orders, payments, and bookings online. We're an experienced Nigerian agency, fully remote-first, with Kano clients onboarded by call and WhatsApp.",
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
			"title": "Serving Kano businesses",
			"text": "Abuja-based agency, remote delivery across Kano State. Onsite visits available by appointment for qualifying projects.",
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
			"title": "What we build for Kano businesses",
			"intro": "From a trader in Sabon Gari taking their first online orders to a distributor automating inventory across multiple depots, our deliverables are built for how Kano actually does business:",
			"items": [
				"E-commerce stores with Paystack and Flutterwave integration and WhatsApp ordering",
				"Fast, lightweight sites that load well on 3G and mid-range phones",
				"Bilingual English/Hausa customer-facing pages where they convert better",
				"Inventory and distribution apps for trading, agro-processing, and manufacturing businesses",
				"Booking and payment platforms for schools, clinics, and hospitality",
				"Local SEO so you show up when customers search \"web design Kano\" or your services in Kano",
				"AI chatbots and WhatsApp assistants that answer customers 24/7"
			]
		},
		"why": {
			"title": "Why Kano businesses choose RyderTech",
			"text": "We're a Nigerian agency that understands northern Nigeria's commercial reality: price-sensitive customers, WhatsApp-first communication, and mobile networks that punish heavy websites. Everything we ship is mobile-first, fast on real-world connections, and designed to take payments the way your customers already pay. And because we build both websites and the software behind them, one team can take you from a first landing page to a full ordering and logistics platform."
		},
		"tools": {
			"title": "Free tools to plan your project",
			"intro": "Before you commit to any agency — in Kano or anywhere else — get the numbers first:",
			"items": [
				{
					"href": "/labs/cost-estimator",
					"label": "Website Cost Estimator",
					"text": "- a tailored build range in under two minutes."
				},
				{
					"href": "/labs/revleak",
					"label": "RevLeak Auditor",
					"text": "- see how much a slow or missing website costs you monthly."
				},
				{
					"href": "/labs/visibility",
					"label": "Local Visibility Audit",
					"text": "- check how findable your business is on Google in Kano."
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
				"title": "Built for Kano buyers",
				"text": "WhatsApp ordering, local payment gateways, and lightweight pages that load fast on 3G."
			},
			{
				"title": "Kano businesses we serve",
				"text": "Traders and distributors, agro-processors, manufacturers, schools, clinics, logistics operators, and professional firms across Kano State."
			}
		],
		"talk": "Talk to us about your Kano project →",
		"city": "kano"
	};
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<CityPage {...page} {breadcrumbs} {faqs} />
