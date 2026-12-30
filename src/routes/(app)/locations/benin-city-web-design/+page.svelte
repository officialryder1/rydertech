<script lang="ts">
	import CityPage from '$lib/components/CityPage.svelte';
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Web Design & Software Development in Benin City - RyderTech';
	const description = 'RyderTech builds fast, conversion-focused websites, booking platforms, and custom software for businesses in Benin City, Edo State. Free estimates from an experienced Nigerian software agency.';
	const canonical = 'https://www.rydertech.ng/locations/benin-city-web-design';
	const keywords = 'web design Benin City, web development Benin City, software company Benin City, Benin web designers, app development Edo State, SEO Benin City, software agency Benin City Nigeria';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@official_ryder0', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Benin City Web Design', url: '/locations/benin-city-web-design', current: true }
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
					'https://x.com/official_ryder0',
					'https://www.instagram.com/rydertechafrica'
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
			answer: 'A small business website starts at ₦500,000. Booking platforms and online stores run ₦500,000–₦1,500,000, and custom software starts from ₦1,500,000. Use our free Website Cost Estimator for a tailored range in under two minutes.'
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

	const page = {
		"h1": "Web Design & Software Development in Benin City",
		"lead": "Benin City sits on one of Nigeria's busiest commercial corridors — but too many of its hotels, workshops, distributors, and service firms still run entirely on phone calls and walk-ins. RyderTech builds websites, booking platforms, and custom software for Benin City businesses, delivered remotely by an experienced Nigerian agency with clear communication from day one.",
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
			"title": "Serving Benin City businesses",
			"text": "Abuja-based agency, remote delivery across Benin City and Edo State. Onsite visits available by appointment for qualifying projects.",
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
			"title": "What we build for Benin City businesses",
			"intro": "From a GRA hotel that needs online reservations to an auto-workshop managing jobs and parts, our deliverables fit how Benin City businesses actually operate:",
			"items": [
				"Hotel and hospitality sites with online reservations and payment",
				"Job and workshop management systems with parts and billing records",
				"E-commerce stores with Paystack and Flutterwave integration",
				"Logistics and distribution apps with trip and delivery tracking",
				"Professional websites for firms serving the oil and gas services sector",
				"Local SEO for customers searching for your services in Benin City",
				"AI chatbots and WhatsApp assistants that take enquiries 24/7"
			]
		},
		"why": {
			"title": "Why Benin City businesses choose RyderTech",
			"text": "Benin City's commercial traffic is real — travellers, students, and businesses pass through daily, and they all search online before they buy. We build fast, mobile-first sites that turn that search traffic into bookings and orders, with the WhatsApp and payment integrations your customers already use. And because we build both the website and the software behind it, one team takes you from landing page to full operations platform."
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
					"text": "- see how findable your business is on Google in Benin City."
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
				"title": "Built for Benin City buyers",
				"text": "Online booking, WhatsApp ordering, and payment gateways customers already trust."
			},
			{
				"title": "Benin City businesses we serve",
				"text": "Hotels and hospitality, auto and technical workshops, distributors and logistics firms, schools, retailers, and professional practices across Edo State."
			}
		],
		"talk": "Talk to us about your Benin City project →",
		"city": "benin-city"
	};
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<CityPage {...page} {breadcrumbs} {faqs} />
