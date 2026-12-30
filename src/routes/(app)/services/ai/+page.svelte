<script lang="ts">
  import Faq from '$lib/components/Faq.svelte';
  import LeadMagnetDownload from '$lib/components/LeadMagnetDownload.svelte';
  import { reveal } from '$lib/home/motion';
  import '$lib/styles/brand.css';

  const aiServices = [
    {
      title: 'AI App Development',
      description: 'Custom AI-powered web and mobile apps with LLM features, recommendation engines, and intelligent workflows built into your product.'
    },
    {
      title: 'LLM Chatbots & Agents',
      description: 'Conversational assistants and autonomous agents for support, bookings, and tasks - grounded in your business data, on WhatsApp or web.'
    },
    {
      title: 'ML & Intelligent Automation',
      description: 'Machine-learning models and process automation that cut manual work: forecasting, classification, and document processing.'
    },
    {
      title: 'Computer Vision',
      description: 'Image and video AI for detection, recognition, and inspection - from retail analytics to quality control.'
    },
    {
      title: 'AI-Ready Data & Cloud',
      description: 'Vector databases, MLOps pipelines, and cloud infrastructure that make your AI systems fast, scalable, and reliable.'
    },
    {
      title: 'Custom AI Software',
      description: 'End-to-end AI solutions tailored to your operations - from prototype to production with ongoing monitoring.'
    }
  ];

  const useCases = [
    { title: 'AI Customer Support', text: 'WhatsApp & web chatbots that answer FAQs, take orders, and book appointments 24/7 - in English and Pidgin.' },
    { title: 'Document Intelligence', text: 'Auto-extract and classify invoices, forms, and contracts. Cut manual data entry by up to 80%.' },
    { title: 'Demand Forecasting', text: 'ML models that predict sales and stock needs so you stop over- or under-ordering.' },
    { title: 'Smart Recommendations', text: 'Personalized product and content suggestions that lift conversion on your store or app.' },
    { title: 'Visual Inspection', text: 'Computer vision that spots defects and counts inventory from camera feeds - no manual checks.' },
    { title: 'Process Automation', text: 'Autonomous agents that move data between your tools and run repetitive workflows end-to-end.' }
  ];

  const cities = ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Kano', 'Benin City'];
  const niche = 'AI & ML Software';
</script>

<svelte:head>
	<meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />
	<meta name="twitter:card" content="summary_large_image" />
  <title>AI &amp; ML Services for Nigerian Businesses | RyderTech</title>
  <link rel="canonical" href="https://www.rydertech.ng/services/ai" />
  <meta name="description" content="AI solutions for businesses in Nigeria and abroad: LLM chatbots, computer vision, ML automation and AI-ready apps. Book an AI consult." />
  <meta name="keywords" content="AI development Nigeria, machine learning Nigeria, LLM chatbot, computer vision, AI automation, AI app development Lagos, RAG agent, MLOps Nigeria" />
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": "AI & ML Software Development",
    "provider": {
      "@type": "ProfessionalService",
      "name": "RyderTech",
      "url": "https://www.rydertech.ng",
      "address": { "@type": "PostalAddress", "addressCountry": "NG", "addressRegion": "Abuja", "addressLocality": "Nigeria" }
    },
    "areaServed": ["Lagos", "Abuja", "Port Harcourt", "Nigeria", "Worldwide"],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "AI Services",
      "itemListElement": [
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "LLM Chatbots & Agents" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Computer Vision" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "ML & Intelligent Automation" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "AI-Ready Data & Cloud" } }
      ]
    }
  })}</script>`}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link
    href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
</svelte:head>

<div class="brand">
  <div class="hero">
    <section class="wrap split">
      <div>
        <h1>
          <span class="row"><span style="--d: 0">Practical</span> <span style="--d: 1">AI &amp; ML</span></span>
          <span class="row"><span style="--d: 2">for your</span> <span style="--d: 3">business</span></span>
        </h1>
        <p class="lead">
          We engineer AI systems that ship real value - from LLM chatbots and computer vision to ML automation - alongside the web and
          mobile platforms that put them to work. Serving clients across Lagos, Abuja, Port Harcourt, and worldwide.
        </p>
        <p class="ctas">
          <a class="pill solid" href="/contact">Book an AI consult</a>
          <a class="pill ghost" href="tel:+2349033147769">Call: +234 903 314 7769</a>
        </p>
        <p class="studio">2026 {niche} Studio</p>
      </div>

      <div class="chat">
        <h2>Where AI pays off</h2>
        <p class="hint">Tap the job that eats your week.</p>
        {#each useCases as uc, i (uc.title)}
          <details name="use-case" open={i === 0}>
            <summary><h3>{uc.title}</h3></summary>
            <div class="reply">
              <p>{uc.text}</p>
              <a href="/contact">Talk to us about this</a>
            </div>
          </details>
        {/each}
      </div>
    </section>
  </div>

  <section class="wrap pad">
    <h2 class="mega" use:reveal>What we build</h2>
    <ul class="build">
      {#each aiServices as service (service.title)}
        <li>
          <h3><span use:reveal>{service.title}</span></h3>
          <p>{service.description}</p>
        </li>
      {/each}
    </ul>
  </section>

  <section class="where">
    <div class="wrap pad">
      <h2 class="mega" use:reveal>AI teams serving Nigeria and beyond</h2>
      <ul class="cities">
        {#each cities as city (city)}
          <li>
            <h3>{city}</h3>
            <p>AI development</p>
          </li>
        {/each}
      </ul>
    </div>
  </section>

  <section class="wrap pad magnet">
    <LeadMagnetDownload />
  </section>

  <Faq
    title="AI questions, answered"
    items={[
      ['How much does an AI chatbot cost in Nigeria?', 'At RyderTech, LLM chatbots and agents start from ₦900,000 (or $800) and usually take 2 to 5 weeks. The final quote depends on what the chatbot has to do.'],
      ['How much do machine learning and computer vision projects cost?', 'Machine learning and automation starts from ₦1,000,000 ($900). Computer vision starts from ₦1,200,000 ($1,000). Both usually take 3 to 8 weeks.'],
      ['Can the chatbot work on WhatsApp?', 'Yes. We build assistants that run on WhatsApp or on your website and answer from your own business information.'],
      ['How do we start?', 'Tell us the job that takes the most time in your business and we will show you where AI can help first. Use the contact page or call +234 903 314 7769.']
    ]}
  />

  <section class="closer">
    <div class="wrap">
      <h2 use:reveal>Ready to put AI to work?</h2>
      <p>Tell us your workflow - we'll show you the fastest AI win for your business.</p>
      <div class="ctas">
        <a class="pill solid" href="/contact">Start your AI project</a>
      </div>
    </div>
  </section>
</div>

<style>
  .split {
    display: grid;
    gap: 56px 48px;
    align-items: start;
  }
  .split > div {
    min-width: 0;
  }
  @media (min-width: 960px) {
    .split {
      grid-template-columns: 1.1fr 1fr;
    }
  }
  .split .lead {
    margin: 28px 0;
  }
  .studio {
    margin: 24px 0 0;
    font-size: 14px;
    color: #b7c0ee;
  }

  /* The chat: each job is a message you send, the answer comes back. */
  .chat {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 24px 20px;
    border-radius: 28px;
    background: #f4f5fa;
    color: #0e1533;
  }
  .chat h2 {
    margin: 0;
    font-size: 32px;
    font-weight: 800;
    font-stretch: 85%;
    line-height: 1.1;
  }
  .hint {
    margin: 0 0 8px;
    color: #4a5275;
  }
  details {
    display: flex;
    flex-direction: column;
  }
  summary {
    width: fit-content;
    max-width: 90%;
    margin-left: auto;
    padding: 10px 16px;
    border-radius: 18px 18px 4px 18px;
    background: #fff;
    border: 1px solid #c3c9e4;
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary:hover {
    border-color: #12206b;
  }
  details[open] summary {
    background: #12206b;
    border-color: #12206b;
    color: #fff;
  }
  summary h3 {
    margin: 0;
    font-family: 'Instrument Sans', system-ui, sans-serif;
    font-size: 16px;
    font-weight: 700;
  }
  .reply {
    width: fit-content;
    max-width: 90%;
    margin-top: 10px;
    padding: 14px 16px;
    border-radius: 18px 18px 18px 4px;
    background: #cdf0f9;
    animation: reply 0.4s cubic-bezier(0.2, 1.4, 0.4, 1) both;
  }
  .reply p {
    margin: 0 0 8px;
  }
  .reply a {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  /* Services: a ruled list, each name framed the way a vision model boxes what it finds. */
  .build {
    margin-top: 48px !important;
  }
  .build li {
    display: grid;
    gap: 12px 48px;
    padding: 28px 0;
    border-top: 1px solid #c3c9e4;
  }
  .build h3 {
    margin: 0;
    font-size: clamp(28px, 4vw, 40px);
    font-weight: 800;
    font-stretch: 85%;
    line-height: 1.15;
  }
  .build h3 span {
    --c: linear-gradient(#1493b8 0 0);
    display: inline-block;
    padding: 8px 12px;
    background:
      var(--c) 0 0 / 18px 3px, var(--c) 0 0 / 3px 18px,
      var(--c) 100% 0 / 18px 3px, var(--c) 100% 0 / 3px 18px,
      var(--c) 0 100% / 18px 3px, var(--c) 0 100% / 3px 18px,
      var(--c) 100% 100% / 18px 3px, var(--c) 100% 100% / 3px 18px;
    background-repeat: no-repeat;
  }
  .build h3 span:global(.pre) {
    opacity: 0;
    transform: scale(1.15);
  }
  .build h3 span:global(.pre.in) {
    opacity: 1;
    transform: none;
    transition:
      opacity 0.3s,
      transform 0.6s cubic-bezier(0.2, 1.6, 0.4, 1);
  }
  .build p {
    max-width: 56ch;
    margin: 0;
    padding-left: 12px;
    font-size: 18px;
    color: #4a5275;
  }
  @media (min-width: 860px) {
    .build li {
      grid-template-columns: 1fr 1fr;
      align-items: center;
    }
  }

  /* Cities */
  .where {
    background: #fff;
  }
  .cities {
    display: flex;
    flex-wrap: wrap;
    gap: 24px 48px;
    margin-top: 48px !important;
  }
  .cities h3 {
    margin: 0;
    font-size: clamp(36px, 6vw, 72px);
    font-weight: 800;
    font-stretch: 80%;
    line-height: 1;
    color: #12206b;
  }
  .cities p {
    margin: 4px 0 0;
    color: #4a5275;
  }

  .magnet {
    max-width: 720px;
  }

  @keyframes reply {
    from {
      opacity: 0;
      transform: translateY(-8px) scale(0.96);
    }
  }
</style>
