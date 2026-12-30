<script lang="ts">
  import { tick } from 'svelte';
  import { sendLeadEmail } from "$lib/email";
  import { track } from "@vercel/analytics/sveltekit";
  import { reveal, reducedMotion } from "$lib/home/motion";
  import "$lib/styles/brand.css";


  
  // Currency types and state
  type Currency = 'USD' | 'NGN';
  let selectedCurrency = $state<Currency>('NGN'); // Default to NGN for Nigerian users
  
  // Exchange rate (you can fetch this from an API or update periodically)
  const exchangeRate = 1500; // Example: 1 USD = 1500 NGN
  
  // Types
  type ProjectType = 'business-website' | 'landing-page' | 'web-app' | 'ecommerce';
  type PageCount = '1-3' | '4-7' | '8-15' | 'not-sure';
  type Timeline = 'asap' | '1-2-months' | 'flexible';
  type Budget = 'under-1000' | '1000-3000' | '3000-7000' | '7000-plus';

  // State
  let currentStep = $state(1);
  const totalSteps = 7;
  
  // User responses
  let projectType = $state<ProjectType | null>(null);
  let pageCount = $state<PageCount | null>(null);
  let features = $state.raw<string[]>([]);
  let hasDesigns = $state<'yes' | 'no' | 'partial' | null>(null);
  let timeline = $state<Timeline | null>(null);
  let budget = $state<Budget | null>(null);
  
  // Results
  let showResults = $state(false);
  let costRangeUSD = $state.raw({ min: 0, max: 0 });
  type Line = { category: string; impact: 'low' | 'medium' | 'high'; description: string; costUSD?: number };
  let costBreakdown = $state.raw<Line[]>([]);
  let timelineEstimate = $state('');
  
  // Lead capture
  let userEmail = $state('');
  let emailSubmitted = $state(false);
  let emailError = $state(false);
  let emailSending = $state(false);

  // AI build plan (Gemini, via /api/cost-estimate/ai)
  interface AiPlanLineItem { item: string; detail: string; costUSD: number; }
  interface AiPlan {
    summary: string;
    lineItems: AiPlanLineItem[];
    timelineWeeks: { min: number; max: number };
    priorities: string[];
    risks: string[];
    savings: string[];
    aiOpportunities: string[];
    rangeMinUSD: number;
    rangeMaxUSD: number;
  }
  let aiPlan = $state.raw<AiPlan | null>(null);
  let aiLoading = $state(false);
  let aiError = $state('');
  let aiEstimateApplied = $state(false);
  let ruleCostRangeUSD = { min: 0, max: 0 };
  let ruleBreakdown: { category: string; impact: 'low' | 'medium' | 'high'; description: string; costUSD?: number }[] = [];
  let ruleTimeline = '';
  let budgetNote = $state('');

  // Question options with NGN equivalents in descriptions
  const projectOptions = [
    { 
      id: 'business-website', 
      label: 'Business Website', 
      description: 'Company site with multiple pages and information',
      baseUSD: 750
    },
    { 
      id: 'landing-page', 
      label: 'Landing Page', 
      description: 'Single page for marketing campaigns or product launch',
      baseUSD: 200
    },
    { 
      id: 'web-app', 
      label: 'Web App / Platform', 
      description: 'Interactive application with user accounts',
      baseUSD: 2000
    },
    { 
      id: 'ecommerce', 
      label: 'E-commerce Store', 
      description: 'Online store with products and payments',
      baseUSD: 1500
    }
  ];

  const pageOptions = [
    { id: '1-3', label: '1-3 pages', description: 'Simple site with core information' },
    { id: '4-7', label: '4-7 pages', description: 'Standard business website' },
    { id: '8-15', label: '8-15 pages', description: 'Comprehensive website with multiple sections' },
    { id: 'not-sure', label: 'Not sure', description: 'Will figure it out later' }
  ];

  const featureOptions = [
    { 
      id: 'authentication', 
      label: 'Authentication / User Accounts', 
      description: 'User login, registration, profiles',
      costUSD: 200
    },
    { 
      id: 'payments', 
      label: 'Payments', 
      description: 'Online payments, subscriptions, invoicing',
      costUSD: 250
    },
    { 
      id: 'admin-dashboard', 
      label: 'Admin Dashboard', 
      description: 'Backend for managing content and users',
      costUSD: 200
    },
    {
      id: 'integrations', 
      label: 'Third-party Integrations', 
      description: 'Connect with other services (CRM, email, etc.)',
      costUSD: 300
    },
    {
      id: 'ai-chatbot',
      label: 'AI Chatbot / Assistant',
      description: 'LLM-powered chat on your site or WhatsApp',
      costUSD: 450
    },
    {
      id: 'whatsapp-automation',
      label: 'WhatsApp Automation',
      description: 'Auto-replies, order flows and reminders via WhatsApp',
      costUSD: 350
    }
  ];

  const designOptions = [
    { id: 'yes', label: 'Yes', description: 'Fully designed in Figma or similar' },
    { id: 'no', label: 'No', description: 'Need design from scratch' },
    { id: 'partial', label: 'Partially', description: 'Some designs exist, need completion' }
  ];

  const timelineOptions = [
    { id: 'asap', label: 'ASAP', description: 'Ready to start immediately' },
    { id: '1-2-months', label: '1-2 months', description: 'Can start within next few months' },
    { id: 'flexible', label: 'Flexible', description: 'No specific timeline' }
  ];

  // Labels are fixed at their first (NGN) value; only the last band is relabelled, in the markup.
  // svelte-ignore state_referenced_locally
  const budgetOptions = [
    { 
      id: 'under-500', 
      label: selectedCurrency === 'USD' ? 'Below $500' : 'Below ₦750,000', 
      description: selectedCurrency === 'USD' ? 'Basic landing page range' : 'Basic landing page range' 
    },
    { 
      id: '500-1500', 
      label: selectedCurrency === 'USD' ? '$500 – $1,500' : '₦750,000 – ₦4,500,000', 
      description: selectedCurrency === 'USD' ? 'Standard business website range' : 'Standard business website range' 
    },
    { 
      id: '1500-7000', 
      label: selectedCurrency === 'USD' ? '$1,500 – $7,000' : '₦4,500,000 – ₦10,500,000', 
      description: selectedCurrency === 'USD' ? 'Feature-rich website range' : 'Feature-rich website range' 
    },
    { 
      id: '7000-plus', 
      label: selectedCurrency === 'USD' ? '$7,000+' : '₦10,500,000+', 
      description: selectedCurrency === 'USD' ? 'Complex web application range' : 'Complex web application range' 
    }
  ];

  // Currency functions
  function convertToNGN(usdAmount: number): number {
    return Math.round(usdAmount * exchangeRate);
  }

  function formatCurrency(amount: number, currency: Currency): string {
    if (currency === 'NGN') {
      return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(amount);
    } else {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(amount);
    }
  }

  // Step handlers
  function selectProjectType(type: ProjectType) {
    projectType = type;
    nextStep();
  }

  function selectPageCount(count: PageCount) {
    pageCount = count;
    nextStep();
  }

  function toggleFeature(featureId: string) {
    if (features.includes(featureId)) {
      features = features.filter(f => f !== featureId);
    } else {
      features = [...features, featureId];
    }
  }

  function selectDesigns(option: 'yes' | 'no' | 'partial') {
    hasDesigns = option;
    nextStep();
  }

  function selectTimeline(option: Timeline) {
    timeline = option;
    nextStep();
  }

  function selectBudget(option: Budget) {
    budget = option;
    nextStep();
  }

  let questionHeading = $state<HTMLElement>();
  let resultsHeading = $state<HTMLElement>();

  // Keep keyboard and screen reader users on the new question
  async function focusStep() {
    await tick();
    const el = showResults ? resultsHeading : questionHeading;
    el?.focus({ preventScroll: true });
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  }

  function nextStep() {
    if (currentStep < totalSteps) {
      currentStep++;
      if (currentStep === totalSteps) {
        calculateEstimate();
      }
      focusStep();
    }
  }

  function prevStep() {
    if (currentStep > 1) {
      currentStep--;
      focusStep();
    }
  }

  function resetEstimator() {
    currentStep = 1;
    projectType = null;
    pageCount = null;
    features = [];
    hasDesigns = null;
    timeline = null;
    budget = null;
    showResults = false;
    emailSubmitted = false;
    userEmail = '';
    aiPlan = null;
    aiLoading = false;
    aiError = '';
    aiEstimateApplied = false;
    ruleCostRangeUSD = { min: 0, max: 0 };
    ruleBreakdown = [];
    ruleTimeline = '';
    budgetNote = '';
    focusStep();
  }

  // Estimation logic
  function priceBuild(pages: PageCount | null) {
    const selectedProject = projectOptions.find(p => p.id === projectType);
    const baseUSD = selectedProject?.baseUSD || 3000;

    // Feature and integration costs scale with project complexity instead of flat adds
    const complexity =
      projectType === 'web-app' ? 1.5 :
      projectType === 'ecommerce' ? 1.3 :
      projectType === 'business-website' ? 1.0 : 0.7;

    // Pages: base price covers up to 3 pages/screens; extras priced per page by project type
    const extraPages: Record<string, number> = { '1-3': 0, '4-7': 4, '8-15': 10, 'not-sure': 5 };
    const perPageUSD =
      projectType === 'landing-page' ? 60 :
      projectType === 'web-app' ? 220 :
      projectType === 'ecommerce' ? 160 : 120;
    const extraPageCount = extraPages[pages ?? 'not-sure'] ?? 5;
    const pagesCost = Math.round(extraPageCount * perPageUSD * complexity);

    // Features, each scaled by complexity
    let featuresCost = 0;
    const featureLines: { category: string; impact: 'low' | 'medium' | 'high'; description: string; costUSD: number }[] = [];
    features.forEach(featureId => {
      const f = featureOptions.find(o => o.id === featureId);
      if (!f) return;
      const c = Math.round(f.costUSD * complexity);
      featuresCost += c;
      featureLines.push({ category: f.label, impact: 'medium', description: 'Advanced feature, priced for this project type', costUSD: c });
    });

    // Design cost proportional to build scope (not a flat fee)
    const scope = baseUSD + pagesCost;
    const designCost =
      hasDesigns === 'no' ? Math.round(scope * 0.25) :
      hasDesigns === 'partial' ? Math.round(scope * 0.12) : 0;

    // Timeline: ASAP rush +20%, flexible -5% discount
    const preTimeline = scope + featuresCost + designCost;
    const timelineAdjust =
      timeline === 'asap' ? Math.round(preTimeline * 0.2) :
      timeline === 'flexible' ? -Math.round(scope * 0.05) : 0;

    const subtotal = preTimeline + timelineAdjust;

    // Range: +/-20% (tighter than the old +/-30%), rounded to a clean $50
    const round50 = (n: number) => Math.max(50, Math.round(n / 50) * 50);
    const range = { min: round50(subtotal * 0.8), max: round50(subtotal * 1.2) };

    // Transparent breakdown with real amounts per line
    const lines: Line[] = [
      { category: 'Base build', impact: 'high', description: `${selectedProject?.label ?? 'Project'} foundation (up to 3 pages/screens)`, costUSD: baseUSD },
      ...(pagesCost > 0 ? [{ category: 'Extra pages / screens', impact: pagesCost > 1000 ? 'high' as const : 'medium' as const, description: `${extraPageCount} additional page${extraPageCount > 1 ? 's' : ''}/screen${extraPageCount > 1 ? 's' : ''} at $${perPageUSD} each`, costUSD: pagesCost }] : []),
      ...featureLines,
      { category: 'Design', impact: hasDesigns === 'no' ? 'high' as const : hasDesigns === 'partial' ? 'medium' as const : 'low' as const, description: hasDesigns === 'no' ? 'Complete design from scratch (25% of build scope)' : hasDesigns === 'partial' ? 'Finish existing designs (12% of build scope)' : 'Designs provided, no design cost', costUSD: designCost },
      ...(timelineAdjust !== 0 ? [{ category: timeline === 'asap' ? 'Rush fee' : 'Flexible-timeline discount', impact: timeline === 'asap' ? 'high' as const : 'low' as const, description: timeline === 'asap' ? '+20% for expedited delivery' : '-5% for flexible scheduling', costUSD: timelineAdjust }] : [])
    ];

    return { range, lines, extraPageCount };
  }

  function calculateEstimate() {
    const { range, lines, extraPageCount } = priceBuild(pageCount);
    costRangeUSD = range;
    costBreakdown = lines;

    // Budget hint when their band sits below the estimate
    const budgetMax: Record<string, number> = { 'under-500': 500, '500-1500': 1500, '1500-7000': 7000, '7000-plus': Infinity };
    const bMax = budget ? budgetMax[budget] : undefined;
    budgetNote = (bMax !== undefined && bMax !== Infinity && bMax < costRangeUSD.min)
      ? `Your budget range tops out at $${bMax.toLocaleString()}, which is below this estimate. Trimming pages or features can bring the cost down - or tell us your target budget and we will scope to it.`
      : '';

    // Timeline in weeks derived from scope
    const baseWeeks: Record<string, [number, number]> = { 'landing-page': [2, 3], 'business-website': [4, 6], 'ecommerce': [8, 12], 'web-app': [10, 16] };
    let [wMin, wMax] = baseWeeks[projectType ?? 'business-website'] ?? [4, 6];
    wMin += Math.round(extraPageCount * 0.5);
    wMax += Math.ceil(extraPageCount * 0.75) + features.length;
    if (timeline === 'asap') {
      wMin = Math.max(2, Math.round(wMin * 0.75));
      wMax = Math.max(3, Math.round(wMax * 0.75));
      timelineEstimate = `${wMin}-${wMax} weeks (expedited)`;
    } else {
      timelineEstimate = `${wMin}-${wMax} weeks`;
    }

    showResults = true;
    currentStep = totalSteps;
    try { localStorage.setItem('rydertech_lead_captured', '1'); } catch {}
    // Rule-based range shows instantly; Gemini then re-prices it (auto)
    setTimeout(() => { if (!aiPlan && !aiLoading && !aiError) generateAiPlan(); }, 500);
  }

  async function generateAiPlan() {
    if (aiLoading) return;
    aiLoading = true;
    aiError = '';
    aiPlan = null;
    try {
      const res = await fetch('/api/cost-estimate/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectType,
          projectLabel: projectOptions.find(p => p.id === projectType)?.label ?? String(projectType),
          pageCount: String(pageCount),
          features: features.map(f => featureOptions.find(o => o.id === f)?.label ?? f),
          hasDesigns: String(hasDesigns),
          timeline: String(timeline),
          budget: String(budget),
          rangeMinUSD: costRangeUSD.min,
          rangeMaxUSD: costRangeUSD.max,
          exchangeRate
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Request failed');
      const plan = data.plan as AiPlan;
      aiPlan = plan;
      // Gemini's own numbers become the displayed estimate (rule-based values are kept for revert)
      if (!aiEstimateApplied) {
        ruleCostRangeUSD = { ...costRangeUSD };
        ruleBreakdown = costBreakdown;
        ruleTimeline = timelineEstimate;
      }
      costRangeUSD = { min: plan.rangeMinUSD, max: plan.rangeMaxUSD };
      if (plan.lineItems.length) {
        costBreakdown = plan.lineItems.map(l => ({
          category: l.item,
          impact: 'medium' as const,
          description: l.detail,
          costUSD: Number(l.costUSD) || 0
        }));
      }
      timelineEstimate = `${plan.timelineWeeks.min}-${plan.timelineWeeks.max} weeks (AI-adjusted)`;
      aiEstimateApplied = true;
      track('cost_estimator_ai_plan', { project: projectType ?? 'unknown', items: plan.lineItems.length, range: plan.rangeMaxUSD });
    } catch (e) {
      aiError = e instanceof Error ? e.message : 'Could not generate the AI plan right now.';
    } finally {
      aiLoading = false;
    }
  }

  function revertToRuleEstimate() {
    costRangeUSD = { ...ruleCostRangeUSD };
    costBreakdown = ruleBreakdown;
    timelineEstimate = ruleTimeline;
    aiEstimateApplied = false;
  }

  async function submitEmail() {
    if (emailSending || !userEmail || !userEmail.includes('@')) return;
    emailSending = true;
    emailError = false;
    const featureLabels = features.map(f => featureOptions.find(o => o.id === f)?.label ?? f).join(', ') || 'none';
    const message = [
      'Website Cost Estimator lead',
      `Project: ${projectOptions.find(p => p.id === projectType)?.label ?? projectType}`,
      `Pages: ${pageCount}`,
      `Features: ${featureLabels}`,
      `Designs: ${hasDesigns}`,
      `Timeline: ${timeline} (est. ${timelineEstimate})`,
      `Budget band: ${budget}`,
      `Estimate: $${costRangeUSD.min} - $${costRangeUSD.max} USD (${formatCurrency(convertToNGN(costRangeUSD.min), 'NGN')} - ${formatCurrency(convertToNGN(costRangeUSD.max), 'NGN')})`,
      aiPlan ? 'AI build plan: generated' : 'AI build plan: not generated'
    ].join('\n');
    try {
      await sendLeadEmail({
        from_name: 'Website Cost Estimator',
        from_email: userEmail,
        message,
        lead_type: 'lead_magnet_cost_estimator',
        lead_source: '/labs/cost-estimator',
        budget: `$${costRangeUSD.min}-$${costRangeUSD.max} USD`,
        timeline: timelineEstimate
      });
      track('estimate_email_sent', { project: projectType ?? 'unknown' });
      emailSubmitted = true;
    } catch (e) {
      console.warn('lead email delivery failed', e);
      emailError = true;
    }
    emailSending = false;
  }

  // Running quote while answering. Unanswered pages count as none extra (the base covers 3).
  const running = $derived(projectType ? priceBuild(pageCount ?? '1-3') : null);
  const sheetLines = $derived(showResults ? costBreakdown : (running?.lines ?? []));
  const sheetRange = $derived(showResults ? costRangeUSD : (running?.range ?? null));

  const money = (usd: number) =>
    formatCurrency(selectedCurrency === 'NGN' ? convertToNGN(usd) : usd, selectedCurrency);

  function goToEmail() {
    document.getElementById('email-input')?.focus({ preventScroll: true });
    document.getElementById('email-section')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  const questions = [
    ['What do you want to build?', 'Select the type of project that matches your needs.'],
    ['How many pages or screens?', 'This helps us understand the scope of your project.'],
    ['Do you need any advanced features?', 'Select all that apply (optional).'],
    ['Do you already have designs?', 'Existing designs can reduce the overall cost.'],
    ["What's your timeline?", 'Understanding urgency helps with planning.'],
    ["What's your budget comfort range?", 'This helps us match your expectations (optional, but helpful).']
  ];
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

{#snippet choice(label: string, description: string, on: boolean, pick: () => void, price: string, toggle: boolean)}
	<button type="button" class="choice" class:on aria-pressed={toggle ? on : undefined} onclick={pick}>
		<strong>{label}</strong>
		<span>{description}</span>
		{#if price}<small>{price}</small>{/if}
		<i aria-hidden="true">{toggle ? (on ? '✓' : '+') : '→'}</i>
	</button>
{/snippet}

<div class="brand estimator">
	<header class="hero">
		<div class="wrap">
			<div class="bar">
				<a href="/labs">Back to RyderTech Labs</a>
				<span>Free tool</span>
				<div class="currency" role="group" aria-label="Currency">
					{#each ['NGN', 'USD'] as const as c}
						<button type="button" aria-pressed={selectedCurrency === c} onclick={() => (selectedCurrency = c)}>{c}</button>
					{/each}
				</div>
			</div>

			<h1>
				<span class="row"><span style="--d: 0">Website cost</span></span>
				<span class="row"><span style="--d: 1">estimator</span></span>
			</h1>
			<p class="lead">Get a rough estimate of what it would cost to build your website based on your idea.</p>

			<div class="split">
				{#if !showResults}
					<section class="ask" aria-labelledby="q-h">
						<div class="progress">
							<span>Step {currentStep} of {totalSteps}</span>
							<span>{Math.round((currentStep / totalSteps) * 100)}% complete</span>
						</div>
						<progress max={totalSteps} value={currentStep} aria-label="Estimate progress"></progress>
						{#if running}
							<p class="mini">So far: <b>{money(running.range.min)} – {money(running.range.max)}</b></p>
						{/if}

						{#key currentStep}
							<div class="step">
								<h2 id="q-h" tabindex="-1" bind:this={questionHeading}>{questions[currentStep - 1]?.[0]}</h2>
								<p class="hint">{questions[currentStep - 1]?.[1]}</p>

								<div class="choices" class:two={currentStep === 1 || currentStep === 3}>
									{#if currentStep === 1}
										{#each projectOptions as o}
											{@render choice(o.label, o.description, projectType === o.id, () => selectProjectType(o.id as ProjectType),
												`Starting from ${formatCurrency(o.baseUSD, 'USD')}${selectedCurrency === 'NGN' ? ` (≈ ${formatCurrency(convertToNGN(o.baseUSD), 'NGN')})` : ''}`, false)}
										{/each}
									{:else if currentStep === 2}
										{#each pageOptions as o}
											{@render choice(o.label, o.description, pageCount === o.id, () => selectPageCount(o.id as PageCount), '', false)}
										{/each}
									{:else if currentStep === 3}
										{#each featureOptions as o}
											{@render choice(o.label, o.description, features.includes(o.id), () => toggleFeature(o.id),
												`+${formatCurrency(o.costUSD, 'USD')}${selectedCurrency === 'NGN' ? ` (+${formatCurrency(convertToNGN(o.costUSD), 'NGN')})` : ''}`, true)}
										{/each}
									{:else if currentStep === 4}
										{#each designOptions as o}
											{@render choice(o.label, o.description, hasDesigns === o.id, () => selectDesigns(o.id as 'yes' | 'no' | 'partial'), '', false)}
										{/each}
									{:else if currentStep === 5}
										{#each timelineOptions as o}
											{@render choice(o.label, o.description, timeline === o.id, () => selectTimeline(o.id as Timeline), '', false)}
										{/each}
									{:else if currentStep === 6}
										{#each budgetOptions as o}
											{@render choice(o.id === '7000-plus' && selectedCurrency === 'USD' ? '$7,000+' : o.label, o.description, budget === o.id, () => selectBudget(o.id as Budget), '', false)}
										{/each}
									{/if}
								</div>
							</div>
						{/key}

						<div class="nav">
							{#if currentStep > 1}
								<button type="button" class="pill ghost" onclick={prevStep}>Back</button>
							{/if}
							{#if currentStep === 3 || currentStep === 6}
								<button type="button" class="pill solid next" onclick={nextStep}>{currentStep === 6 ? 'See estimate' : 'Continue'}</button>
							{/if}
						</div>
					</section>
				{:else}
					<section class="answer" aria-labelledby="r-h">
						<h2 id="r-h" tabindex="-1" bind:this={resultsHeading}>Your estimated cost range</h2>
						<p class="total">
							<strong>{money(costRangeUSD.min)}</strong>
							<span>to</span>
							<strong>{money(costRangeUSD.max)}</strong>
						</p>
						<p class="other">
							{#if selectedCurrency === 'USD'}
								≈ {formatCurrency(convertToNGN(costRangeUSD.min), 'NGN')} – {formatCurrency(convertToNGN(costRangeUSD.max), 'NGN')} in NGN
							{:else}
								≈ {formatCurrency(costRangeUSD.min, 'USD')} – {formatCurrency(costRangeUSD.max, 'USD')} in USD
							{/if}
						</p>
						<p>Projects like this typically take {timelineEstimate} to complete.</p>
						<p class="hint">This is a rough estimate, not a final quote. Actual costs may vary based on specific requirements.</p>
						{#if aiEstimateApplied}
							<p class="hint">Gemini AI estimate. <button type="button" class="link" onclick={revertToRuleEstimate}>Use rule-based estimate</button></p>
						{/if}
						{#if budgetNote}<p class="note">{budgetNote}</p>{/if}
						<p class="ctas">
							<a class="pill solid" href="/contact">Talk to RyderTech</a>
							<button type="button" class="pill ghost" onclick={goToEmail}>Save this estimate</button>
							<button type="button" class="pill ghost" onclick={resetEstimator}>Start new estimate</button>
						</p>
					</section>
				{/if}

				<aside class="sheet" aria-labelledby="sheet-h">
					<h2 id="sheet-h">{showResults ? 'Cost breakdown' : 'Your running quote'}</h2>
					{#if sheetLines.length}
						<ul>
							{#each sheetLines as item}
								{#if showResults || item.category !== 'Design' || hasDesigns}
									<li>
										<div>
											<b>{item.category}</b>
											<span>{item.description}</span>
											{#if showResults}<em>{item.impact === 'high' ? 'High impact' : item.impact === 'medium' ? 'Medium impact' : 'Low impact'}</em>{/if}
										</div>
										{#if item.costUSD != null}<strong>{money(item.costUSD)}</strong>{/if}
									</li>
								{/if}
							{/each}
						</ul>
					{:else}
						<p class="empty">Pick a project type and the lines appear here.</p>
						<div class="blank" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
					{/if}
					<div class="sum">
						<span>{showResults ? 'Estimated range' : 'Range so far'}</span>
						<strong>{sheetRange ? `${money(sheetRange.min)} – ${money(sheetRange.max)}` : 'Not priced yet'}</strong>
					</div>
				</aside>
			</div>
		</div>
	</header>

	{#if showResults}
		<section class="wrap pad why" aria-labelledby="why-h">
			<h2 class="mega" id="why-h" use:reveal>Why this cost?</h2>
			<p class="sub">
				Based on your selections, this estimate includes professional design (if needed), responsive development, and {features.length > 0
					? 'advanced features like ' + features.map((f) => featureOptions.find((o) => o.id === f)?.label).join(', ')
					: 'standard functionality'}. The range accounts for potential scope changes and ensures quality delivery.
				{selectedCurrency === 'NGN'
					? 'NGN estimates are based on current exchange rates and may vary.'
					: 'USD estimates are converted to NGN using current exchange rates.'}
			</p>

			<div class="ai">
				<div class="ai-head">
					<h3>AI build plan</h3>
					{#if !aiPlan && !aiLoading}
						<button type="button" class="pill fill" onclick={generateAiPlan}>Get AI estimate and build plan</button>
					{/if}
				</div>
				<div aria-live="polite">
					{#if aiLoading}
						<p>Gemini is re-pricing your estimate and drafting the build plan (about 5-10 seconds)...</p>
					{:else if aiError}
						<p class="problem">{aiError} You can still use the range above and talk to us for a fixed quote.</p>
					{:else if aiPlan}
						<p>{aiPlan.summary}</p>
						<h4>Line items (USD)</h4>
						<ul class="items">
							{#each aiPlan.lineItems as li}
								<li>
									<div><b>{li.item}</b><span>{li.detail}</span></div>
									<strong>${Number(li.costUSD || 0).toLocaleString()}</strong>
								</li>
							{/each}
						</ul>
						<p class="small">Line-item total approx {formatCurrency(convertToNGN(aiPlan.lineItems.reduce((s, l) => s + (Number(l.costUSD) || 0), 0)), 'NGN')} at N{exchangeRate.toLocaleString()}/USD.</p>
						<p>Suggested timeline: <b>{aiPlan.timelineWeeks.min}-{aiPlan.timelineWeeks.max} weeks</b></p>
						<div class="lists">
							{#each [{ title: 'Build priorities', list: aiPlan.priorities }, { title: 'Risks to watch', list: aiPlan.risks }, { title: 'Ways to save', list: aiPlan.savings }, { title: 'AI add-ons that pay off', list: aiPlan.aiOpportunities }] as group}
								<div>
									<h4>{group.title}</h4>
									<ul>{#each group.list as t}<li>{t}</li>{/each}</ul>
								</div>
							{/each}
						</div>
						<p class="small">AI-generated and illustrative only. We confirm every line in a fixed quote after a free scoping call.</p>
					{:else}
						<p>Gemini re-prices your estimate from your answers, then drafts a line-item plan, timeline, risks and savings. It runs automatically on the results screen; this button re-runs it. Free, no email required.</p>
					{/if}
				</div>
			</div>
		</section>

		<section class="closer" id="email-section">
			<div class="wrap">
				<h2 use:reveal>Want a detailed proposal?</h2>
				<p>Get an accurate quote and project plan from RyderTech.</p>
				<div class="ctas">
					<a class="pill solid" href="/contact">Schedule a free consultation</a>
				</div>
				{#if !emailSubmitted}
					<form class="mail" novalidate onsubmit={(e) => { e.preventDefault(); submitEmail(); }}>
						<label for="email-input">Get this estimate by email in {selectedCurrency}</label>
						<div>
							<input id="email-input" type="email" autocomplete="email" placeholder="your@email.com" bind:value={userEmail} />
							<button type="submit" class="pill solid" disabled={emailSending || !userEmail.includes('@')}>{emailSending ? 'Sending…' : 'Send estimate'}</button>
						</div>
						{#if emailError}
							<p role="alert">That did not send. Try again, or <a href="/contact">contact us</a>.</p>
						{/if}
						<small>We'll get your estimate and reply to you, and keep you updated on new tools. No spam.</small>
					</form>
				{:else}
					<div class="mail" role="status">
						<h3>Request received</h3>
						<p>We have your estimate and will reply to {userEmail}.</p>
					</div>
				{/if}
			</div>
		</section>
	{/if}

	<section class="wrap pad" aria-labelledby="how-h">
		<h2 class="mega" id="how-h" use:reveal>How this works</h2>
		<ol class="how">
			<li><h3>Answer simple questions</h3><p>Takes 2 minutes or less</p></li>
			<li><h3>See your estimate and AI plan</h3><p>Instant range, then a Gemini-drafted build plan</p></li>
			<li><h3>Save or discuss</h3><p>Get detailed proposal if interested</p></li>
		</ol>

		<div class="rates">
			<div>
				<h3>Currency information</h3>
				<ul>
					<li>Default: Nigerian Naira (₦)</li>
					<li>Switch between USD/NGN anytime</li>
					<li>Exchange rate: 1 USD = ₦{exchangeRate.toLocaleString()}</li>
					<li>Rates updated regularly. Final quotes may vary based on market conditions.</li>
				</ul>
			</div>
			<div>
				<h3>Need more accuracy?</h3>
				<p>This is a rough estimate. For detailed quotes in NGN or USD, talk to our team.</p>
				<a class="pill fill" href="/contact">Schedule consultation</a>
			</div>
		</div>

		<p class="fine">
			<b>Disclaimer:</b> This tool provides rough estimates based on typical project scopes. Final quotes may vary based on specific requirements, design complexity, and project timeline. NGN estimates are calculated using current exchange rates and may fluctuate. This is not a binding price quote. © {new Date().getFullYear()} RyderTech Labs.
		</p>
		<p class="fine">Exchange rate: 1 USD = ₦{exchangeRate.toLocaleString()} NGN (as of {new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })})</p>
	</section>
</div>

<style>
	button,
	input {
		font: inherit;
	}
	button {
		cursor: pointer;
	}
	button:disabled {
		cursor: not-allowed;
		opacity: 0.6;
	}
	.pill.ghost {
		background: transparent;
	}
	.estimator .hero {
		padding-block: 24px 88px;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
		margin-bottom: 48px;
		font-weight: 600;
	}
	.bar a {
		margin-right: auto;
		text-decoration: underline;
		text-underline-offset: 6px;
	}
	.bar > span {
		color: #9fe6f7;
	}
	.currency {
		display: flex;
		padding: 4px;
		border: 2px solid #8c9be0;
		border-radius: 999px;
	}
	.currency button {
		border: 0;
		border-radius: 999px;
		padding: 6px 16px;
		background: transparent;
		color: #fff;
		font-weight: 700;
	}
	.currency button[aria-pressed='true'] {
		background: #fff;
		color: #12206b;
	}
	.estimator h1 {
		font-size: clamp(min(52px, 13vw), 7vw, 100px);
	}
	.estimator .lead {
		margin-block: 20px 40px;
	}
	.split {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
		gap: 48px;
		align-items: start;
	}
	.progress {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		color: #d9def7;
		font-size: 14px;
		font-weight: 600;
	}
	progress {
		display: block;
		appearance: none;
		width: 100%;
		height: 10px;
		margin-top: 8px;
		border: 0;
		border-radius: 999px;
		overflow: hidden;
		background: rgb(255 255 255 / 0.16);
	}
	progress::-webkit-progress-bar {
		background: transparent;
	}
	progress::-webkit-progress-value {
		background: #35c6e8;
	}
	progress::-moz-progress-bar {
		background: #35c6e8;
	}
	.mini {
		display: none;
		margin: 14px 0 0;
		color: #9fe6f7;
	}
	.step {
		animation: enter 0.35s ease-out both;
	}
	.ask h2,
	.answer h2 {
		margin: 28px 0 6px;
		font-size: clamp(30px, 3.6vw, 46px);
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1.05;
		outline: none;
	}
	.answer h2 {
		margin-top: 0;
	}
	.hint {
		margin: 0 0 20px;
		color: #b9c1ee;
	}
	.choices {
		display: grid;
		gap: 12px;
	}
	.choices.two {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.choice {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 18px 52px 18px 22px;
		border: 2px solid transparent;
		border-radius: 20px;
		background: #fff;
		color: #0e1533;
		text-align: left;
		transition: transform 0.2s cubic-bezier(0.2, 1.8, 0.4, 1);
	}
	.choice:hover {
		transform: translateY(-3px);
	}
	.choice.on {
		border-color: #35c6e8;
		background: #dff6fc;
	}
	.choice strong {
		font-size: 19px;
	}
	.choice span {
		color: #4a5275;
		font-size: 15px;
	}
	.choice small {
		font-size: 14px;
		font-weight: 700;
		color: #12206b;
	}
	.choice i {
		position: absolute;
		top: 16px;
		right: 18px;
		font-style: normal;
		font-weight: 700;
		font-size: 22px;
	}
	.nav {
		display: flex;
		gap: 12px;
		margin-top: 24px;
	}
	.next {
		margin-left: auto;
	}

	.total {
		margin: 12px 0;
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-variant-numeric: tabular-nums;
	}
	.total strong {
		display: block;
		font-size: clamp(min(48px, 12vw), 7vw, 92px);
		font-weight: 800;
		font-stretch: 75%;
		line-height: 1;
		overflow-wrap: anywhere;
	}
	.total span {
		color: #9fe6f7;
		font-size: 22px;
	}
	.other {
		color: #9fe6f7;
		font-weight: 700;
	}
	.answer .ctas {
		margin-top: 28px;
	}
	.link {
		border: 0;
		padding: 0;
		background: none;
		color: #fff;
		text-decoration: underline;
	}
	.note {
		padding: 14px 18px;
		border-radius: 14px;
		background: #fff1cc;
		color: #6b4700;
	}

	/* The quote: a paper slip that fills in as choices are made */
	.sheet {
		position: relative;
		margin-bottom: 14px;
		padding: 28px 24px;
		border-radius: 18px 18px 0 0;
		background: #fff;
		color: #0e1533;
		box-shadow: 0 30px 70px rgb(0 0 0 / 0.4);
	}
	.sheet::after {
		content: '';
		position: absolute;
		inset: 100% 0 auto;
		height: 14px;
		background:
			linear-gradient(45deg, transparent 50%, #fff 50%) 0 0 / 14px 14px,
			linear-gradient(-45deg, transparent 50%, #fff 50%) 0 0 / 14px 14px;
	}
	.sheet h2 {
		margin: 0 0 14px;
		font-size: 30px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.sheet li,
	.items li {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 16px;
		padding-block: 12px;
		border-top: 1px dashed #b3b8d6;
		animation: enter 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	li div {
		flex: 1 1 160px;
		min-width: 0;
	}
	li div b,
	li div span,
	li div em {
		display: block;
	}
	li div span {
		color: #4a5275;
		font-size: 14px;
	}
	li div em {
		font-size: 13px;
		font-style: normal;
		font-weight: 700;
		color: #12206b;
	}
	li > strong {
		margin-left: auto;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.empty {
		color: #4a5275;
	}
	.blank i {
		display: block;
		height: 12px;
		margin-top: 22px;
		border-radius: 6px;
		background: #eceefa;
	}
	.blank i:nth-child(even) {
		width: 70%;
	}
	.sum {
		margin-top: 18px;
		padding-top: 16px;
		border-top: 3px solid #12206b;
	}
	.sum span {
		display: block;
		font-weight: 600;
		color: #4a5275;
	}
	.sum strong {
		display: block;
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: clamp(24px, 2.6vw, 32px);
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1.15;
		font-variant-numeric: tabular-nums;
	}

	.why .sub {
		margin-top: 24px;
	}
	.ai {
		padding: 32px;
		border-radius: 24px;
		background: #fff;
		overflow-wrap: break-word;
	}
	.ai-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		margin-bottom: 16px;
	}
	.ai h3 {
		margin: 0;
		font-size: 34px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.ai h4 {
		margin: 20px 0 8px;
		font-weight: 700;
	}
	.ai p {
		margin-block: 10px;
	}
	.small {
		font-size: 14px;
		color: #4a5275;
	}
	.problem {
		color: #a11212;
		font-weight: 600;
	}
	.lists {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 32px;
	}
	.estimator .lists ul {
		list-style: disc;
		padding-left: 20px;
		color: #4a5275;
	}

	.mail {
		margin-top: 44px;
		max-width: 560px;
	}
	.mail label {
		font-weight: 700;
	}
	.mail div {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-block: 10px 8px;
	}
	.mail input {
		flex: 1 1 240px;
		min-width: 0;
		padding: 12px 20px;
		border: 2px solid #8c9be0;
		border-radius: 999px;
		background: #fff;
		color: #0e1533;
	}
	.mail small {
		color: #b9c1ee;
	}
	.mail h3 {
		font-size: 30px;
		font-weight: 800;
	}
	.mail p {
		overflow-wrap: anywhere;
	}

	.how {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 24px;
		counter-reset: how;
	}
	.estimator .how {
		margin-top: 40px;
	}
	.how li {
		counter-increment: how;
		border-top: 2px solid #12206b;
		padding-top: 16px;
	}
	.how li::before {
		content: counter(how);
		font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif;
		font-size: 54px;
		font-weight: 800;
		color: #12206b;
	}
	.how h3 {
		margin: 0;
		font-size: 24px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.how p {
		color: #4a5275;
	}
	.rates {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
		margin-block: 48px;
	}
	.rates > div {
		padding: 32px;
		border-radius: 24px;
		background: #fff;
	}
	.rates h3 {
		margin: 0 0 12px;
		font-size: 28px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.rates li {
		padding-block: 6px;
	}
	.rates .pill {
		margin-top: 16px;
	}
	.fine {
		font-size: 14px;
		color: #4a5275;
	}

	@keyframes enter {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}

	@media (max-width: 900px) {
		.split,
		.how,
		.rates {
			grid-template-columns: minmax(0, 1fr);
		}
		.mini {
			display: block;
		}
	}
	@media (max-width: 640px) {
		.choices.two,
		.lists {
			grid-template-columns: minmax(0, 1fr);
		}
		.ai,
		.rates > div {
			padding: 22px;
		}
	}
</style>
