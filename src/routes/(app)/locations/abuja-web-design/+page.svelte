
<script lang="ts">
	import CityPage from '$lib/components/CityPage.svelte';
	import Seo from '$lib/components/seo/Seo.svelte';
	import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';
	import FAQSchema from '$lib/components/seo/FAQSchema.svelte';

	const title = 'Abuja Web Development & Software Agency - RyderTech';
	const description = 'RyderTech is a leading Abuja web development agency and software agency. We build fast, conversion-focused websites, web apps, and AI automation for businesses in Abuja, Nigeria.';
	const canonical = 'https://www.rydertech.ng/locations/abuja-web-design';
	const keywords = 'Abuja web development agency, software agency Abuja, web development agency Abuja, software development agency Abuja, Abuja web developers, Abuja software developers, custom software Abuja, web design Abuja, AI automation Abuja, mobile app development Abuja';
	const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
	const twitter = { card: 'summary_large_image', site: '@official_ryder0', title, description, image: og.image };

	const breadcrumbs = [
		{ name: 'Home', url: '/', current: false },
		{ name: 'Locations', url: '/locations', current: false },
		{ name: 'Abuja Web Design', url: '/locations/abuja-web-design', current: true }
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
        description: 'Abuja-based web development and software agency serving businesses across Nigeria with websites, web apps, and AI automation.',
        telephone: '+234-903-314-7769',
        email: 'rydertech.ng@gmail.com',
        priceRange: '₦₦₦',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'NG',
          addressRegion: 'Abuja',
          addressLocality: 'Abuja'
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 9.076478,
          longitude: 7.398574
        },
        areaServed: 'Abuja, Nigeria',
        sameAs: [
          'https://x.com/official_ryder0',
          'https://www.instagram.com/rydertechafrica'
        ]
      },
      {
        '@type': 'Service',
        serviceType: 'Web Development',
        provider: { '@id': 'https://www.rydertech.ng/#business' },
        areaServed: 'Abuja, Nigeria',
        name: 'Abuja Web Development Agency',
        url: 'https://www.rydertech.ng/locations/abuja-web-design'
      },
      {
        '@type': 'Service',
        serviceType: 'Software Development',
        provider: { '@id': 'https://www.rydertech.ng/#business' },
        areaServed: 'Abuja, Nigeria',
        name: 'Abuja Software Agency',
        url: 'https://www.rydertech.ng/locations/abuja-web-design'
      }
    ]
  };

  // FAQs also rendered as FAQPage structured data for rich results.
  const faqs = [
    {
      question: 'What does a web development agency in Abuja typically cost?',
      answer: 'A small business website from an Abuja web development agency starts at ₦500,000. E-commerce and custom web apps range from ₦500,000 to ₦1,500,000+. Use our free Website Cost Estimator for a tailored range.'
    },
    {
      question: 'Do you build more than websites - can you build custom software?',
      answer: 'Yes. RyderTech is both a web design company and a software development agency in Abuja. We build custom web apps, mobile apps, AI chatbots, and back-office automation - not just brochure sites.'
    },
    {
      question: 'How long does it take to build a website in Abuja?',
      answer: 'A typical small business site takes 3–6 weeks. E-commerce and custom web apps vary with integrations and catalogue size. We share a clear timeline after a free discovery call.'
    },
    {
      question: 'Do you offer local SEO so Abuja customers can find me?',
      answer: 'Yes. As an Abuja-based software agency we optimise every build for local search - structured data, Google Business Profile setup, and on-page SEO - so customers searching "web development agency Abuja" can find you.'
    }
  ];

	const page = {
		"h1": "Abuja Web Development & Software Agency",
		"lead": "RyderTech is an Abuja web development agency and software agency helping local businesses launch fast, secure, conversion-focused websites and custom software. From landing pages to full e-commerce platforms and AI automation, we build digital products that grow Abuja companies.",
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
			"title": "Local to Abuja?",
			"text": "We're based in Abuja (Jabi Lake Mall) and work with clients across Nigeria - onsite meetings available by appointment.",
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
			"title": "What our Abuja web development agency builds",
			"intro": "Whether you need a simple site or a full software platform, our Abuja team ships modern, accessible, easy-to-manage products. Typical deliverables:",
			"items": [
				"Responsive, mobile-first websites tailored to Abuja audiences",
				"SEO-friendly structure and on-page optimisation for \"Abuja\" searches",
				"Conversion-focused landing pages and contact flows",
				"E-commerce stores with secure local payment integration (Paystack, Flutterwave)",
				"Custom web apps, dashboards, and portals",
				"AI chatbots, WhatsApp assistants, and back-office automation",
				"Content management with training and handover"
			]
		},
		"why": {
			"title": "Why choose RyderTech as your Abuja software agency?",
			"text": "We combine local market knowledge with modern web technology to help Abuja businesses reach more customers. Our sites load fast on Nigerian networks, follow accessibility best practices, and are engineered to convert visitors into leads. As both a web design company and a software development agency in Abuja, we can take you from a first landing page all the way to a custom platform."
		},
		"tools": {
			"title": "Free tools to plan your project",
			"intro": "Before you talk to any web development agency in Abuja, estimate your budget and check your current visibility:",
			"items": [
				{
					"href": "/labs/cost-estimator",
					"label": "Website Cost Estimator",
					"text": "- get a tailored build range in minutes."
				},
				{
					"href": "/labs/visibility",
					"label": "Local Visibility Audit",
					"text": "- see how findable your business is on Google in Abuja."
				},
				{
					"href": "/labs/revleak",
					"label": "RevLeak Auditor",
					"text": "- calculate revenue lost to a slow website."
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
				"text": "We optimise for Abuja searches so customers can find you locally."
			},
			{
				"title": "Abuja businesses we serve",
				"text": "Real estate, law firms, retailers, schools, healthcare, fintech, and government contractors across the FCT."
			}
		],
		"talk": "Talk to our Abuja web development team →",
		"city": "abuja"
	};
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} {jsonLd} />
<FAQSchema questions={faqs} />

<CityPage {...page} {breadcrumbs} {faqs} />
