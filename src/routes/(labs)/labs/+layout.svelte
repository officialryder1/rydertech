<script>
    import '../../../app.css';
    import { page } from '$app/stores';
    import LeadRetargetBanner from '$lib/components/LeadRetargetBanner.svelte';
    import SiteFooter from '$lib/components/SiteFooter.svelte';

    let { children } = $props();

    // Tools whose own page has no structured data. [name, what it does]
    /** @type {Record<string, string[]>} */
    const tools = {
        'ops-drain': ['Ops Drain Calculator', 'See what manual work costs your business in a year.'],
        'event-access-risk': ['Event Access Risk Scanner', 'Check your event gate for queue and gatecrash risk.'],
        revleak: ['RevLeak Auditor', 'Estimate what a slow website is costing you each month.'],
        visibility: ['Local Visibility Audit', 'Score how findable your business is on Google Maps and local search.'],
        'aeo-readiness': ['AI Search Readiness Audit', 'Score how ready your business is to be quoted by AI answer engines.'],
        clausescan: ['ClauseScan', 'Check a contract for risky clauses before you sign.'],
        'q-day-readiness': ['Q-Day Readiness Score', 'Self-assess your exposure to the quantum threat to encryption.'],
        'gpt-6-checker': ['GPT-6 Readiness Checker', 'Score how ready your business is for AI agents.'],
        'headline-studio': ['Headline Studio', 'Get ten headlines built on proven formulas.'],
        'content-repurposer': ['AI Content Repurposer', 'Turn one article into posts for each platform.'],
        'agentic-workflow-cost': ['Agentic Workflow Cost Calculator', 'See what a repeated workflow costs you today.'],
        'agent-templates': ['AI Agent Templates', 'A free n8n workflow that takes WhatsApp orders and sends a Paystack link.']
    };

    // Derive the active tool slug from the URL, e.g. /labs/ops-drain -> 'ops-drain', 'visibility', 'agentic-workflow-cost', 'aeo-readiness', 'property-chatbot', 'voice-agent', 'clausescan'
    const toolSlug = $derived($page.url.pathname.replace('/labs/', '').replace(/\/$/, '') || 'labs');
</script>

<svelte:head>
    {#if tools[toolSlug]}
        {@html `<script type="application/ld+json">${JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: tools[toolSlug][0],
            description: tools[toolSlug][1],
            url: `https://www.rydertech.ng/labs/${toolSlug}`,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Any',
            provider: { '@type': 'Organization', name: 'RyderTech', url: 'https://www.rydertech.ng' }
        })}</script>`}
    {/if}
</svelte:head>

<main>
    {@render children()}
    <!-- These pages link to other tools themselves; the popup would cover their controls on phones. -->
    {#if !['website-rater', 'gateway-calc', 'cost-estimator', 'revleak', 'automation-readiness', 'ops-drain', 'visibility', 'agentic-workflow-cost', 'aeo-readiness', 'property-chatbot', 'voice-agent', 'clausescan', 'content-repurposer', 'agent-templates', 'event-access-risk', 'headline-studio', 'gpt-6-checker', 'q-day-readiness', 'share'].includes(toolSlug)}
        <LeadRetargetBanner toolKey={toolSlug} />
    {/if}
</main>

<SiteFooter />
