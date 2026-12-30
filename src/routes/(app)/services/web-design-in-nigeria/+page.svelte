<script lang="ts">
  import Faq from '$lib/components/Faq.svelte';
  import LeadMagnetDownload from '$lib/components/LeadMagnetDownload.svelte';
  import { reveal } from '$lib/home/motion';
  import '$lib/styles/brand.css';

  const services = [
    { title: 'Responsive Website Design', description: 'Mobile-friendly websites that work perfectly on all devices' },
    { title: 'E-commerce Development', description: 'Online stores with secure payment integration for Nigerian businesses' },
    { title: 'Corporate Website Design', description: 'Professional websites for Nigerian companies and organizations' },
    { title: 'WordPress Development', description: 'Custom WordPress themes and plugins for Nigerian clients' },
    { title: 'SEO-Optimized Websites', description: 'Websites built to rank high on Google Nigeria search results' },
    { title: 'Website Maintenance', description: 'Ongoing support and updates for Nigerian websites' }
  ];

  const cities = ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Kano', 'Benin City', 'Aba', 'Onitsha'];

  const niche = "Web & AI Software Nigeria";

  // The hero demo: one mock page shown at three screen widths.
  const screens = [
    { id: 'phone', label: 'Phone', width: '340px' },
    { id: 'tablet', label: 'Tablet', width: '680px' },
    { id: 'computer', label: 'Computer', width: '100%' }
  ];
  let screen = $state(screens[2]);
</script>

<svelte:head>
	<meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />
	<meta name="twitter:card" content="summary_large_image" />
  <title>Web Design & AI Software Nigeria | RyderTech Studio</title>
  <link rel="canonical" href="https://www.rydertech.ng/services/web-design-in-nigeria" />
  <meta name="description" content="Professional, responsive websites for businesses in Lagos, Abuja and every Nigerian city, with AI chatbots and automation when you need them." />
  <meta name="keywords" content="web design Nigeria, website development Nigeria, Nigerian web agency, Lagos web design, Abuja website developers, e-commerce Nigeria" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link
    href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />

  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": "Web Design & Development",
    "provider": {
      "@type": "LocalBusiness",
      "name": "RyderTech",
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "NG",
        "addressRegion": "Abuja",
        "addressLocality": "Nigeria"
      }
    },
    "areaServed": {
      "@type": "GeoCircle",
      "geoMidpoint": {
        "@type": "GeoCoordinates",
        "latitude": 9.05785,
        "longitude": 7.49508
      },
      "geoRadius": "1000"
    },
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Web Design Services",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Business Website Design"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "E-commerce Development"
          }
        }
      ]
    }
  })}</script>`}
</svelte:head>

<div class="brand">
  <div class="hero">
    <section class="wrap">
      <div class="intro">
        <h1>Professional web &amp; AI software studio in Nigeria</h1>
        <div class="pitch">
          <p class="lead">
            We create stunning, responsive websites for Nigerian businesses that convert visitors into customers. Serving clients across Lagos, Abuja, Port Harcourt, and all Nigerian cities.
          </p>
          <p class="from">Websites start at <strong>₦500,000</strong></p>
          <p class="ctas">
            <a class="pill solid" href="/contact">Get free website quote</a>
            <a class="pill ghost" href="tel:+2349033147769">Call: +234 903 314 7769</a>
          </p>
          <p class="niche">2026 {niche} Specialized Agency</p>
        </div>
      </div>

      <div class="demo">
        <div class="switch" role="group" aria-label="Preview the example page on a screen size">
          {#each screens as s (s.id)}
            <button type="button" aria-pressed={screen.id === s.id} onclick={() => (screen = s)}>{s.label}</button>
          {/each}
        </div>
        <div class="device" style="max-width: {screen.width}" aria-hidden="true">
          <div class="bar"><i></i><i></i><i></i><span>yourbusiness.ng</span></div>
          <div class="view">
            <div class="site">
              <div class="nav"><b>Your business</b><span>Shop</span><span>About</span><span>Contact</span></div>
              <div class="head">
                <div>
                  <strong>What you sell, said clearly</strong>
                  <p>Your customers find you, see what you offer and get in touch.</p>
                  <em>Order now</em>
                </div>
                <div class="photo">Your photo</div>
              </div>
              <div class="items"><span>Product</span><span>Product</span><span>Product</span></div>
            </div>
          </div>
        </div>
        <p class="hint">An example layout. Switch screens to see one page rearrange itself.</p>
      </div>
    </section>
  </div>

  <section class="wrap pad">
    <h2 class="mega" use:reveal>Web design services for Nigerian businesses</h2>
    <ul class="services">
      {#each services as service (service.title)}
        <li>
          <h3>{service.title}</h3>
          <p>{service.description}</p>
        </li>
      {/each}
    </ul>
    <p class="ask"><a class="pill fill" href="/contact">Ask for a quote</a></p>
  </section>

  <section class="places">
    <div class="wrap pad">
      <h2 class="mega" use:reveal>Web design services across Nigeria</h2>
      <p class="sub">We provide web design services to businesses in every state across Nigeria</p>
      <ul>
        {#each cities as city (city)}
          <li>
            <h3>{city}</h3>
            <p>Web design services</p>
          </li>
        {/each}
      </ul>
    </div>
  </section>

  <section class="wrap pad guide">
    <div>
      <h2 class="mega" use:reveal>Not ready to talk yet?</h2>
      <p class="sub">Read about costs first, then ask us for a quote.</p>
    </div>
    <LeadMagnetDownload />
  </section>

  <Faq
    title="Web design questions, answered"
    items={[
      ['How much does a website cost in Nigeria?', 'RyderTech business websites start at ₦500,000. Online stores usually run ₦500,000 to ₦1,500,000 and custom web applications start from ₦1,500,000.'],
      ['How long does it take to build a website?', 'Usually 4 to 8 weeks. Online stores typically take 6 to 10 weeks.'],
      ['Do you work with businesses outside Abuja?', 'Yes. We are based in Abuja and work with businesses in Lagos, Port Harcourt, Kano, Ibadan and every other state.'],
      ['Can I pay through my website with local gateways?', 'Yes. We integrate payment gateways such as Paystack and Flutterwave.']
    ]}
  />

  <section class="closer">
    <div class="wrap">
      <h2 use:reveal>Ready to get your Nigerian business online?</h2>
      <p>Join hundreds of Nigerian businesses that trust RyderTech for their web design needs.</p>
      <div class="ctas">
        <a class="pill solid" href="/contact">Start your website project today</a>
        <a class="pill ghost" href="tel:+2349033147769">Call: +234 903 314 7769</a>
      </div>
    </div>
  </section>
</div>

<style>
  .intro {
    display: grid;
    gap: 32px 56px;
    align-items: end;
  }
  .intro > * {
    min-width: 0;
  }
  .intro h1 {
    font-size: clamp(min(48px, 13vw), 7vw, 92px);
    animation: rise 0.9s cubic-bezier(0.2, 0.9, 0.2, 1) both;
  }
  @media (min-width: 960px) {
    .intro {
      grid-template-columns: 1.1fr 1fr;
    }
  }
  .lead {
    margin: 0 0 20px;
  }
  .from {
    margin: 0 0 20px;
    font-size: 18px;
  }
  .from strong {
    font-size: 28px;
    color: #f2b92c;
  }
  .niche {
    margin: 20px 0 0;
    font-size: 14px;
    color: #b4bce8;
  }

  /* Demo browser */
  .demo {
    margin-top: 56px;
  }
  .switch {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-bottom: 16px;
  }
  .switch button {
    min-height: 44px;
    padding: 8px 18px;
    border: 2px solid #8c9be0;
    border-radius: 999px;
    color: #fff;
    font-weight: 700;
    cursor: pointer;
  }
  .switch button[aria-pressed='true'] {
    background: #35c6e8;
    border-color: #35c6e8;
    color: #0e1533;
  }
  .device {
    margin-inline: auto;
    overflow: hidden;
    border-radius: 18px;
    background: #fff;
    color: #0e1533;
    transition: max-width 0.6s cubic-bezier(0.7, 0, 0.2, 1);
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 14px;
    background: #e4e7f3;
  }
  .bar i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #8c9be0;
  }
  .bar span {
    flex: 1;
    min-width: 0;
    margin-left: 8px;
    padding: 3px 12px;
    border-radius: 999px;
    background: #fff;
    font-size: 13px;
    font-weight: 600;
  }
  .view {
    container-type: inline-size;
  }
  .site {
    display: grid;
    gap: 20px;
    padding: 18px;
  }
  .nav {
    display: flex;
    gap: 16px;
    font-size: 13px;
  }
  .nav b {
    margin-right: auto;
  }
  .nav span {
    display: none;
  }
  .head {
    display: grid;
    gap: 16px;
  }
  .head strong {
    display: block;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-stretch: 85%;
    font-size: clamp(30px, 6cqi, 60px);
    line-height: 1;
  }
  .head p {
    margin: 10px 0 14px;
    color: #4a5275;
  }
  .head em {
    display: inline-block;
    padding: 8px 18px;
    border-radius: 999px;
    background: #12206b;
    color: #fff;
    font-style: normal;
    font-weight: 700;
  }
  .photo,
  .items span {
    display: grid;
    place-items: center;
    border-radius: 12px;
    font-weight: 700;
    font-size: 13px;
  }
  .photo {
    min-height: 130px;
    background: #f2b92c;
  }
  .items {
    display: grid;
    gap: 10px;
  }
  .items span {
    min-height: 56px;
    background: #e4e7f3;
  }
  @container (min-width: 520px) {
    .nav span {
      display: inline;
    }
    .items {
      grid-template-columns: repeat(3, 1fr);
    }
  }
  @container (min-width: 700px) {
    .site {
      padding: 28px 36px;
    }
    .head {
      grid-template-columns: 1.2fr 1fr;
      align-items: center;
    }
    .photo {
      min-height: 200px;
    }
  }
  .hint {
    margin: 12px 0 0;
    text-align: center;
    font-size: 14px;
    color: #b4bce8;
  }

  /* Services */
  .services {
    display: grid;
    column-gap: 56px;
    margin-top: 48px !important;
  }
  @media (min-width: 800px) {
    .services {
      grid-template-columns: 1fr 1fr;
    }
  }
  .services li {
    padding: 24px 0;
    border-top: 3px solid #12206b;
  }
  .services h3 {
    margin: 0 0 6px;
    font-size: 28px;
    font-weight: 800;
    font-stretch: 85%;
    line-height: 1.1;
  }
  .services p {
    margin: 0;
    max-width: 44ch;
    color: #4a5275;
  }
  .ask {
    margin: 24px 0 0;
  }

  /* Cities */
  .places {
    background: #f2b92c;
  }
  .places .sub {
    color: #0e1533;
  }
  .places ul {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 24px 48px;
  }
  .places h3 {
    margin: 0;
    font-size: clamp(40px, 7vw, 88px);
    font-weight: 800;
    font-stretch: 78%;
    line-height: 1;
  }
  .places li p {
    margin: 4px 0 0;
    font-size: 14px;
    font-weight: 600;
  }

  /* Cost guide */
  .guide {
    display: grid;
    gap: 16px 56px;
    align-items: start;
  }
  .guide > :global(*) {
    min-width: 0;
  }
  @media (min-width: 960px) {
    .guide {
      grid-template-columns: 1fr 1fr;
    }
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(0.5em) scaleX(1.08);
      transform-origin: left;
    }
  }
</style>
