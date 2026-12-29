<script>
    import '../../app.css';
    import Navbar from '$lib/components/Navbar.svelte';
    import SiteFooter from '$lib/components/SiteFooter.svelte';
    let { children } = $props()

</script>

<svelte:head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
</svelte:head>

<Navbar />

<!-- The top space keeps the fixed menu off the first heading. -->
<main class="pt-20">
{@render children()}
</main>

<SiteFooter />