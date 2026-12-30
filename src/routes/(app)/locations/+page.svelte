<script lang="ts">
  import { plot } from '$lib/components/CityPage.svelte';
  import '$lib/styles/brand.css';
  import Seo from '$lib/components/seo/Seo.svelte';
  import Breadcrumbs from '$lib/components/seo/Breadcrumbs.svelte';

  const title = 'Web Design & Software Services Across Nigeria | RyderTech';
  const description = 'Find RyderTech web & AI software services across Nigerian cities: Abuja, Lagos, Port Harcourt, Kano, Ibadan, Enugu, Kaduna, and Benin City.';
  const canonical = 'https://www.rydertech.ng/locations';
  const keywords = 'locations, Abuja, Lagos, Port Harcourt, Kano, Ibadan, Enugu, Kaduna, Benin City, web design Nigeria, AI software Nigeria';
  const og = { title, description, type: 'website', url: canonical, image: 'https://www.rydertech.ng/icons/og-image.png' };
  const twitter = { card: 'summary_large_image', site: '@official_ryder0', title, description, image: og.image };

  const breadcrumbs = [
    { name: 'Home', url: '/', current: false },
    { name: 'Locations', url: '/locations', current: true }
  ];
</script>

<Seo {title} description={description} keywords={keywords} canonical={canonical} {og} {twitter} />

<svelte:head>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link
    href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
</svelte:head>

<div class="brand">
  <div class="hero index-hero">
    <div class="wrap">
      <div class="crumbs"><Breadcrumbs items={breadcrumbs} /></div>
      <header class="top">
        <div>
          <h1>Locations</h1>
          <p class="lead">We build web, mobile, and AI software for businesses across Nigeria. Choose your city to learn more.</p>
          <p class="ctas"><a class="pill solid" href="/contact">Get a free estimate</a></p>
        </div>
        {@render plot()}
      </header>
    </div>
  </div>

  <section class="wrap pad">
    <ul class="cities">
        <li>
          <a href="/locations/abuja-web-design">
            <h2>Abuja Web & AI Software</h2>
            <p>Local websites, SEO, e-commerce and AI assistants for Abuja businesses.</p>
          </a>
        </li>
        <li>
          <a href="/locations/lagos-web-design">
            <h2>Lagos Web & AI Software</h2>
            <p>Fast, mobile-first sites and AI features optimised for Lagos audiences.</p>
          </a>
        </li>
        <li>
          <a href="/locations/port-harcourt-web-design">
            <h2>Port Harcourt Web & AI Software</h2>
            <p>Reliable websites, local SEO and automation for Port Harcourt businesses.</p>
          </a>
        </li>
        <li>
          <a href="/locations/kano-web-design">
            <h2>Kano Web & AI Software</h2>
            <p>E-commerce, bilingual sites and distribution software for Kano businesses.</p>
          </a>
        </li>
        <li>
          <a href="/locations/ibadan-web-design">
            <h2>Ibadan Web & AI Software</h2>
            <p>Fast, mobile-first sites and booking platforms for Ibadan businesses.</p>
          </a>
        </li>
        <li>
          <a href="/locations/enugu-web-design">
            <h2>Enugu Web & AI Software</h2>
            <p>Professional sites, booking systems and automation for Enugu businesses.</p>
          </a>
        </li>
        <li>
          <a href="/locations/kaduna-web-design">
            <h2>Kaduna Web & AI Software</h2>
            <p>Websites, portals and data systems for Kaduna organisations.</p>
          </a>
        </li>
        <li>
          <a href="/locations/benin-city-web-design">
            <h2>Benin City Web & AI Software</h2>
            <p>Reservations, e-commerce and operations software for Benin City businesses.</p>
          </a>
        </li>
    </ul>
  </section>
</div>

<style>
  .index-hero {
    padding-top: 104px;
  }
  .crumbs :global(nav) {
    padding-inline: 0;
    margin-bottom: 24px;
  }
  .crumbs :global(a),
  .crumbs :global(span),
  .crumbs :global(svg) {
    color: #d9def7;
  }
  .top {
    display: grid;
    gap: 48px;
    align-items: center;
  }
  .top > * {
    min-width: 0;
  }
  @media (min-width: 960px) {
    .top {
      grid-template-columns: 1.25fr 1fr;
    }
  }
  .lead {
    margin: 24px 0 28px;
  }
  .cities li {
    border-top: 3px solid #12206b;
  }
  .cities a {
    display: grid;
    gap: 8px 40px;
    align-items: center;
    padding: 28px 0;
  }
  @media (min-width: 800px) {
    .cities a {
      grid-template-columns: 1.3fr 1fr;
    }
  }
  .cities h2 {
    margin: 0;
    font-size: clamp(32px, 4.5vw, 56px);
    font-weight: 800;
    font-stretch: 80%;
    line-height: 1.02;
  }
  .cities p {
    margin: 0;
    color: #4a5275;
  }
  .cities a:hover h2 {
    color: #12206b;
    text-decoration: underline;
    text-underline-offset: 6px;
  }
</style>
