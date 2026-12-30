<script lang="ts">
	import CityPage from '$lib/components/CityPage.svelte';
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Web Design & Software Development in Enugu - RyderTech';
	const description = 'RyderTech builds professional websites, booking platforms, and custom software for businesses in Enugu, Enugu State. Free estimates from an experienced Nigerian software agency.';
	const canonical = 'https://www.rydertech.ng/locations/enugu-web-design';
	const keywords = 'web design Enugu, web development Enugu, software company Enugu, Enugu web designers, app development Enugu, SEO Enugu, software agency Enugu Nigeria';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@official_ryder0', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Enugu Web Design', url: '/locations/enugu-web-design', current: true }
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
					latitude: 6.4584,
					longitude: 7.5220
				},
				areaServed: 'Enugu, Nigeria',
				sameAs: [
					'https://x.com/official_ryder0',
					'https://www.instagram.com/rydertechafrica'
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
			answer: 'A small business website starts at ₦500,000. Booking platforms and online stores run ₦500,000–₦1,500,000, and custom software starts from ₦1,500,000. Use our free Website Cost Estimator for a tailored range in under two minutes.'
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

	const page = {
		"h1": "Web Design & Software Development in Enugu",
		"lead": "Enugu's professional firms, hospitals, hotels, and government contractors still lose too much business to paper processes and phone-tag. RyderTech builds websites and custom software for Enugu businesses — booking systems, client portals, e-commerce, and automation — delivered remotely by an experienced Nigerian agency that keeps you updated on WhatsApp, not on hold.",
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
			"title": "Serving Enugu businesses",
			"text": "Abuja-based agency, remote delivery across Enugu and the South East. Onsite visits available by appointment for qualifying projects.",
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
			"title": "What we build for Enugu businesses",
			"intro": "From an Independence Layout practice that needs online appointments to a logistics firm drowning in manual trip sheets, our deliverables fit how Enugu businesses actually operate:",
			"items": [
				"Professional websites for law firms, consultancies, and medical practices",
				"Online booking and appointment systems for clinics and spas",
				"Hotel and hospitality sites with reservation and payment flows",
				"Client portals and document management for professional firms",
				"E-commerce stores with Paystack and Flutterwave integration",
				"Local SEO for customers searching for your services in Enugu",
				"Back-office automation that removes manual data entry and paperwork"
			]
		},
		"why": {
			"title": "Why Enugu businesses choose RyderTech",
			"text": "Enugu runs on relationships — but your next client still checks your website before calling. We build professional sites that carry the trust you've earned offline, plus the booking, payment, and automation tools that free your staff from repetitive work. Everything is mobile-first and fast on South East networks, and because we build both websites and the software behind them, one team handles the whole journey."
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
					"text": "- see how findable your business is on Google in Enugu."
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
				"title": "Built for Enugu clients",
				"text": "Online booking, WhatsApp enquiries, and payment gateways your clients already trust."
			},
			{
				"title": "Enugu businesses we serve",
				"text": "Law and consultancy firms, clinics and hospitals, hotels and hospitality, schools, retailers, and logistics firms across Enugu State."
			}
		],
		"talk": "Talk to us about your Enugu project →",
		"city": "enugu"
	};
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<CityPage {...page} {breadcrumbs} {faqs} />
