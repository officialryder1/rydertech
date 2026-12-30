<script lang="ts">
  import CityPage from '$lib/components/CityPage.svelte';
	import Seo from '$lib/components/seo/Seo.svelte';
  import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';

  const title = 'Lagos Web Design & AI Software Services - RyderTech';
  const description = 'Professional web design and AI software in Lagos: responsive websites, e-commerce, SEO, and AI assistants for businesses in Lagos.';
  const canonical = 'https://www.rydertech.ng/locations/lagos-web-design';
  const keywords = 'Lagos web design, Lagos website design, web design Lagos, Nigeria web design';
  const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
  const twitter = { card: 'summary_large_image', site: '@official_ryder0', title, description, image: og.image };

  const breadcrumbs = [
    { name: 'Home', url: '/', current: false },
    { name: 'Locations', url: '/locations', current: false },
    { name: 'Lagos Web Design', url: '/locations/lagos-web-design', current: true }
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
        description: 'Professional web design and software development agency serving businesses in Lagos, Nigeria.',
        telephone: '+234-903-314-7769',
        email: 'rydertech.ng@gmail.com',
        priceRange: '₦₦₦',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'NG',
          addressRegion: 'Lagos',
          addressLocality: 'Lagos'
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 6.524379,
          longitude: 3.379206
        },
        areaServed: 'Lagos, Nigeria',
        sameAs: [
          'https://x.com/official_ryder0',
          'https://www.instagram.com/rydertechafrica'
        ]
      },
      {
        '@type': 'Service',
        serviceType: 'Web Design',
        provider: { '@id': 'https://www.rydertech.ng/#business' },
        areaServed: 'Lagos, Nigeria',
        name: 'Lagos Web Design',
        url: 'https://www.rydertech.ng/locations/lagos-web-design'
      }
    ]
  };

	const faqs = [
		{
			"question": "How long does a website take?",
			"answer": "A small business site typically takes 3–6 weeks. E-commerce projects vary based on integrations and catalogue size."
		},
		{
			"question": "Do you offer payment integration?",
			"answer": "Yes - we integrate local payment gateways and international processors depending on your needs."
		}
	];

	const page = {
		"h1": "Lagos Web Design",
		"lead": "We build high-performance, mobile-first websites for Lagos businesses. Our work focuses on speed, accessibility and conversion optimisation so you capture Lagos traffic.",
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
			"title": "Local to Lagos?",
			"text": "We work with Lagos brands of all sizes - we understand local market behaviour and fast mobile networks.",
			"link": "Contact us →"
		},
		"prices": [
			{
				"label": "Typical project",
				"value": "Small business site: From ₦500,000"
			},
			{
				"label": "E-commerce",
				"value": "From ₦500,000 - ₦1,800,000+"
			}
		],
		"build": {
			"title": "What we build",
			"intro": "Our Lagos projects prioritise performance and conversions. Typical deliverables include:",
			"items": [
				"Mobile-first responsive design for Lagos audiences",
				"SEO-friendly structure and local optimisation",
				"Conversion-focused landing pages and checkout flows",
				"E-commerce stores with local and international payment support",
				"Content management and analytics setup"
			]
		},
		"why": {
			"title": "Why choose RyderTech in Lagos?",
			"text": "We pair Lagos market knowledge with modern web practices: fast builds, lightweight pages, and pragmatic SEO that drives local traffic and sales."
		},
		"cases": {
			"title": "Quick case studies",
			"items": [
				{
					"title": "Marketplace launch",
					"text": "Built a headless storefront with optimised product discovery and improved conversion rates."
				},
				{
					"title": "Service booking platform",
					"text": "Redesigned a booking funnel to reduce drop-offs and increase completed bookings."
				}
			]
		},
		"call": {
			"title": "Free discovery call",
			"text": "Book a 30-minute call to scope your project and get a transparent estimate.",
			"button": "Book now"
		},
		"notes": [
			{
				"title": "Performance optimisations",
				"text": "We tune sites for Lagos networks to improve load times and conversions."
			}
		],
		"city": "lagos"
	};
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />

<CityPage {...page} {breadcrumbs} {faqs} />
