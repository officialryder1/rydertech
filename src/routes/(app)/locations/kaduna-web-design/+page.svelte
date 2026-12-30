<script lang="ts">
	import CityPage from '$lib/components/CityPage.svelte';
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Web Design & Software Development in Kaduna - RyderTech';
	const description = 'RyderTech builds fast, conversion-focused websites, portals, and custom software for businesses and organisations in Kaduna, Kaduna State. Free estimates from an experienced Nigerian software agency.';
	const canonical = 'https://www.rydertech.ng/locations/kaduna-web-design';
	const keywords = 'web design Kaduna, web development Kaduna, software company Kaduna, Kaduna web designers, app development Kaduna, SEO Kaduna, software agency Kaduna Nigeria';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@official_ryder0', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Kaduna Web Design', url: '/locations/kaduna-web-design', current: true }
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
					'https://x.com/official_ryder0',
					'https://www.instagram.com/rydertechafrica'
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
			answer: 'A small business website starts at ₦500,000. Portals and online stores run ₦500,000–₦1,500,000, and custom software starts from ₦1,500,000. Use our free Website Cost Estimator for a tailored range in under two minutes.'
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

	const page = {
		"h1": "Web Design & Software Development in Kaduna",
		"lead": "Kaduna's institutions, agro-businesses, and NGOs need software that works with intermittent power, real-world networks, and strict reporting requirements — not glossy templates. RyderTech builds websites, data portals, and custom software for Kaduna organisations, delivered remotely by an experienced Nigerian agency.",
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
			"title": "Serving Kaduna organisations",
			"text": "Abuja-based agency (2 hours away), remote delivery across Kaduna State. Onsite visits available by appointment for qualifying projects.",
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
			"title": "What we build for Kaduna organisations",
			"intro": "From an NGO that needs field data collection to an agro-processor tracking inventory across depots, our deliverables fit Kaduna's operating realities:",
			"items": [
				"Institutional and corporate websites that document impact professionally",
				"Data-collection portals and reporting dashboards for NGOs and programmes",
				"Inventory and supply-chain apps for agro-processing and distribution",
				"Member or staff portals with roles, documents, and audit trails",
				"E-commerce and order-management for retail and distribution businesses",
				"Local SEO so customers searching for your services in Kaduna find you",
				"AI chatbots and WhatsApp assistants that answer enquiries 24/7"
			]
		},
		"why": {
			"title": "Why Kaduna organisations choose RyderTech",
			"text": "We're two hours down the road in Abuja and we build for Nigerian conditions: pages that load fast on real networks, tools that tolerate unreliable power and pick up where they left off, and reporting your board or donor can trust. One team builds both the website and the systems behind it, so nothing gets lost between the design agency and the software vendor."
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
					"text": "- see how findable your business is on Google in Kaduna."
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
				"title": "Built for real conditions",
				"text": "Lightweight pages, offline-tolerant workflows, and WhatsApp-first communication."
			},
			{
				"title": "Kaduna businesses we serve",
				"text": "NGOs and development programmes, agro-processors, schools, healthcare providers, retailers, and professional firms across Kaduna State."
			}
		],
		"talk": "Talk to us about your Kaduna project →",
		"city": "kaduna"
	};
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<CityPage {...page} {breadcrumbs} {faqs} />
