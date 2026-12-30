<script lang="ts">
  import CityPage from '$lib/components/CityPage.svelte';
	import Seo from '$lib/components/seo/Seo.svelte';
  import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';

  const title = 'Port Harcourt Web Design & AI Software Services - RyderTech';
  const description = 'Web design and AI software services for Port Harcourt businesses: responsive sites, local SEO, e-commerce, and automation solutions.';
  const canonical = 'https://www.rydertech.ng/locations/port-harcourt-web-design';
  const keywords = 'Port Harcourt web design, Port Harcourt website design, web design Port Harcourt';
  const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
  const twitter = { card: 'summary_large_image', site: '@official_ryder0', title, description, image: og.image };

  const breadcrumbs = [
    { name: 'Home', url: '/', current: false },
    { name: 'Locations', url: '/locations', current: false },
    { name: 'Port Harcourt Web Design', url: '/locations/port-harcourt-web-design', current: true }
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
        description: 'Professional web design and software development agency serving businesses in Port Harcourt, Nigeria.',
        telephone: '+234-903-314-7769',
        email: 'rydertech.ng@gmail.com',
        priceRange: '₦₦₦',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'NG',
          addressRegion: 'Rivers',
          addressLocality: 'Port Harcourt'
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 4.815554,
          longitude: 7.049844
        },
        areaServed: 'Port Harcourt, Nigeria',
        sameAs: [
          'https://x.com/official_ryder0',
          'https://www.instagram.com/rydertechafrica'
        ]
      },
      {
        '@type': 'Service',
        serviceType: 'Web Design',
        provider: { '@id': 'https://www.rydertech.ng/#business' },
        areaServed: 'Port Harcourt, Nigeria',
        name: 'Port Harcourt Web Design',
        url: 'https://www.rydertech.ng/locations/port-harcourt-web-design'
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
		"h1": "Port Harcourt Web Design",
		"lead": "We deliver reliable, conversion-focused websites and local SEO services for Port Harcourt companies. Our approach balances reliability on local networks with modern design and conversion optimisation.",
		"ctas": [
			{
				"href": "/contact",
				"label": "Request a quote"
			},
			{
				"href": "/services",
				"label": "See our services"
			}
		],
		"local": {
			"title": "Local to Port Harcourt?",
			"text": "We serve businesses across Port Harcourt and the Rivers state region available for remote and onsite work.",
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
			}
		],
		"build": {
			"title": "What we build",
			"intro": "We create websites focused on reliability and conversions. Typical deliverables include:",
			"items": [
				"Responsive designs tuned for local usage patterns",
				"Local SEO and directory optimisation",
				"Conversion-focused pages and contact flows",
				"E-commerce with secure payments and inventory management",
				"CMS handover and training"
			]
		},
		"why": {
			"title": "Why choose RyderTech in Port Harcourt?",
			"text": "We understand local market and connectivity constraints and build sites that perform well while converting visitors into customers."
		},
		"cases": {
			"title": "Quick case studies",
			"items": [
				{
					"title": "Restaurant ordering",
					"text": "Built an ordering site with simple checkout that boosted online orders and phone bookings."
				},
				{
					"title": "Trades business site",
					"text": "Launched a portfolio site that improved lead quality and local discovery."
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
				"title": "Local SEO boost",
				"text": "We optimise for Port Harcourt searches so customers can find you locally."
			}
		],
		"city": "port-harcourt"
	};
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />

<CityPage {...page} {breadcrumbs} {faqs} />
