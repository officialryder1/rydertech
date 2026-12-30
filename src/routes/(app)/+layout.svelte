<script lang="ts">
	import '../../app.css';
	import { injectAnalytics } from '@vercel/analytics/sveltekit'
  import { dev, browser} from '$app/environment';
	import { onMount } from 'svelte';
  import { afterNavigate } from '$app/navigation';
  import { page } from '$app/stores'
  import Navbar from '$lib/components/Navbar.svelte';
  import SiteFooter from '$lib/components/SiteFooter.svelte';
  import WhatsAppFloat from '$lib/components/WhatsAppFloat.svelte';
  import AIDemoWidget from '$lib/components/AIDemoWidget.svelte';
  import '@fontsource/montserrat';


  import { fade } from 'svelte/transition';

	import { 
    CircuitBoard,
    Zap
  } from '@lucide/svelte';
	
  injectAnalytics({ mode: dev ? 'development' : 'production' });
	let { children } = $props();
	let scrollY = $state(0);
	let mouseX = $state(0);
  let mouseY = $state(0);
  let lastTick = $state(0)

  // afterNavigate runs every time the route changes
  afterNavigate(() => {
    if (browser && window.gtag) {
      window.gtag('config', 'G-KXN2CLVLK9', {
        page_path: $page.url.pathname,
        page_title: document.title
      })
    }
  })

  const handleMouseMove = (e: MouseEvent) => {
    const now = Date.now();
    if (now - lastTick < 16) return; // Throttle to ~60

    mouseX = e.clientX;
    mouseY = e.clientY;
    lastTick = now;
  }
	
  onMount(() => {
        detectServiceWorkerUpdate();
        // Enable JS-gated enhancements (scroll-reveal hidden state) only when JS runs.
        if (browser) document.documentElement.classList.add('js');
  });


	onMount(() => {

		const handleScroll = () => scrollY = window.scrollY;

		window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('mousemove', handleMouseMove);
    };
	});

  let updateAvailable = $state(false);
  let registration: ServiceWorkerRegistration | null = null;

  async function detectServiceWorkerUpdate() {
    if (!browser || !('serviceWorker' in navigator)) return;

    registration = await navigator.serviceWorker.ready;

    registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        newWorker?.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // Instead of confirm(), we just set our state to true
                updateAvailable = true;
            }
        });
    });
}

function applyUpdate() {
    registration?.waiting?.postMessage({ type: 'SKIP_WAITING' });
    window.location.reload();
}
</script>

<svelte:head>
	<title>RyderTech - Web, Mobile & AI Software Agency in Abuja, Nigeria</title>

  <!-- Open Graph / Twitter Card: only on the homepage. Child pages set their own
       per-page OG tags (via the Seo component or <svelte:head>); rendering these here
       too produces duplicate conflicting og:* tags on every page, and WhatsApp/Facebook
       then show the homepage card when any page is shared. -->
  {#if $page.url.pathname === '/'}
   <meta property="og:type" content="website" />
   <meta property="og:url" content="https://www.rydertech.ng"/>
   <meta property="og:title" content="RyderTech - Web, Mobile & AI Software Agency in Abuja, Nigeria" />
   <meta property="og:description" content="RyderTech is an Abuja-based web development & software agency building fast, AI-powered web, mobile, and cloud platforms, and making them intelligent with AI: LLM chatbots, computer vision, and ML automation." />
    <meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />

   <meta property="twitter:card" content="summary_large_image" />
   <meta property="twitter:url" content="https://www.rydertech.ng" />
   <meta property="twitter:title" content="RyderTech - Web, Mobile & AI Software Agency in Abuja, Nigeria" />
   <meta property="twitter:description" content="RyderTech is an Abuja-based web development & software agency building fast, AI-powered web, mobile, and cloud platforms, and making them intelligent with AI: LLM chatbots, computer vision, and ML automation." />
   <meta property="twitter:image" content="https://www.rydertech.ng/og-image.jpg" />
  {/if}

   <!-- Additional SEO tags -->
    <meta name="keywords" content="web development agency Abuja, software agency Abuja, software development agency Abuja, Abuja web developers, web design Abuja, AI development Nigeria, mobile app development Nigeria, LLM chatbot Nigeria, computer vision Nigeria, ML automation, custom software Nigeria, digital agency Nigeria" />
    <meta name="author" content="RyderTech" />
    <meta name="robots" content="index, follow" />
    <meta name="googlebot" content="index, follow" />

    <!-- Local Business Schema (serialized via {@html} so Svelte never parses the JSON braces as template syntax) -->
    {@html `<script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "@id": "https://www.rydertech.ng/#organization",
      "name": "RyderTech",
      "alternateName": ["RyderTech Software & AI Studio", "Ryder Tech"],
      "description": "Abuja-based web development and software agency building web, mobile, and cloud platforms with AI: LLM chatbots, computer vision, and ML automation.",
      "url": "https://www.rydertech.ng",
      "logo": "https://www.rydertech.ng/logo.svg",
      "image": "https://www.rydertech.ng/og-image.jpg",
      "priceRange": "₦₦₦",
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "NG",
        "addressRegion": "Abuja",
        "addressLocality": "Abuja"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 9.0765,
        "longitude": 7.3986
      },
      "areaServed": [
        { "@type": "City", "name": "Abuja" },
        { "@type": "City", "name": "Lagos" },
        { "@type": "City", "name": "Port Harcourt" },
        { "@type": "Country", "name": "Nigeria" }
      ],
      "knowsAbout": [
        "Web Development",
        "Mobile App Development",
        "AI Automation",
        "LLM Chatbots",
        "Computer Vision",
        "Machine Learning",
        "Local SEO"
      ],
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+234-903-314-7769",
        "contactType": "Customer Service",
        "areaServed": "NG",
        "availableLanguage": ["English"]
      },
      "sameAs": [
        "https://x.com/official_ryder0",
        "https://www.instagram.com/rydertechafrica",
        "https://www.linkedin.com/in/victor-kenneth-789976435"
      ]
    })}</script>`}
</svelte:head>

<div class="min-h-screen bg-white overflow-x-clip">
  <!-- Animated Background -->
  <div class="fixed inset-0 pointer-events-none geometric-pattern"></div>
  
  <!-- Floating Shapes -->
  <div class="fixed top-20 right-20 w-64 h-64 floating-shapes"></div>
  <!-- svelte-ignore element_invalid_self_closing_tag -->
  <div class="fixed bottom-40 left-10 w-48 h-48 floating-shapes" style="animation-delay: 2s;"></div>

  <!-- Navigation -->
  <Navbar />


  <!-- Main Content -->
  <main transition:fade>
     <!-- Blog Header -->
    {#if updateAvailable}
      <div class="fixed bottom-6 right-6 z-[100] max-w-sm bg-gray-900 text-white p-4 rounded-2xl shadow-2xl border border-white/10 animate-in fade-in slide-in-from-bottom-4">
        <div class="flex items-start space-x-4">
          <div class="bg-[var(--primary)] p-2 rounded-lg">
            <Zap class="w-5 h-5" />
          </div>
          <div class="flex-1">
            <h3 class="font-bold">Update Available</h3>
            <p class="text-sm text-gray-400">A new version of RyderTech is ready.</p>
            <div class="mt-3 flex space-x-3">
              <button 
                onclick={applyUpdate}
                class="bg-white text-black px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-gray-200 transition-colors"
              >
                Update Now
              </button>
              <button 
                onclick={() => updateAvailable = false}
                class="text-gray-400 px-2 py-1.5 text-sm hover:text-white transition-colors"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      </div>
    {/if}
    
    {@render children()}
  </main>

  <SiteFooter />

  <!-- Global WhatsApp contact button -->
  <WhatsAppFloat />
  <!-- Live AI demo assistant -->
  <AIDemoWidget />
</div>

<style>
  :global(html) {
    scroll-behavior: smooth;
  }
  
  :global(body) {
    font-family: 'montserrat', 'sysytem-ui';
  }
</style>
