<script>
    import '../../../app.css';
    import { page } from '$app/stores';
    import LeadRetargetBanner from '$lib/components/LeadRetargetBanner.svelte';
    import SiteFooter from '$lib/components/SiteFooter.svelte';

    let { children } = $props();

    // Derive the active tool slug from the URL, e.g. /labs/ops-drain -> 'ops-drain', 'visibility', 'agentic-workflow-cost', 'aeo-readiness', 'property-chatbot', 'voice-agent', 'clausescan'
    const toolSlug = $derived($page.url.pathname.replace('/labs/', '').replace(/\/$/, '') || 'labs');
</script>

<main>
    {@render children()}
    <!-- These pages link to other tools themselves; the popup would cover their controls on phones. -->
    {#if !['website-rater', 'gateway-calc', 'cost-estimator', 'revleak', 'automation-readiness', 'ops-drain', 'visibility', 'agentic-workflow-cost', 'aeo-readiness', 'property-chatbot', 'voice-agent', 'clausescan', 'content-repurposer', 'agent-templates', 'event-access-risk', 'headline-studio', 'gpt-6-checker', 'q-day-readiness', 'share'].includes(toolSlug)}
        <LeadRetargetBanner toolKey={toolSlug} />
    {/if}
</main>

<SiteFooter />
