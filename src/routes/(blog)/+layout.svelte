<script>
    import '../../app.css';
    import Navbar from '$lib/components/Navbar.svelte';
    import SiteFooter from '$lib/components/SiteFooter.svelte';
    import { page } from '$app/stores';
    let { children } = $props()

</script>

<svelte:head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
</svelte:head>

<Navbar />

<!-- The top space keeps the fixed menu off the first heading; the blog index has its own dark hero. -->
<main class={$page.url.pathname === '/blog' ? '' : 'pt-20'}>
{@render children()}
</main>

<SiteFooter />