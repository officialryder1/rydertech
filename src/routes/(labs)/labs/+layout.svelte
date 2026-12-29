<script>
    import '../../../app.css';
    import { page } from '$app/stores';
    import LeadRetargetBanner from '$lib/components/LeadRetargetBanner.svelte';
    import SiteFooter from '$lib/components/SiteFooter.svelte';

    let { children } = $props();

    // Derive the active tool slug from the URL, e.g. /labs/ops-drain -> 'ops-drain'
    const toolSlug = $derived($page.url.pathname.replace('/labs/', '').replace(/\/$/, '') || 'labs');
</script>

<main>
    {@render children()}
    <!-- The Website Rater links to other tools itself; the popup would cover its address box on phones. -->
    {#if toolSlug !== 'website-rater'}
        <LeadRetargetBanner toolKey={toolSlug} />
    {/if}
</main>

<SiteFooter />
