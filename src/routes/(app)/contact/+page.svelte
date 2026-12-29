<script lang="ts">
	import { page } from '$app/stores';
	import { env } from '$env/dynamic/public';
	import { fly } from 'svelte/transition';
	import { supabase } from '$lib/supabaseClient';
	import { sendLeadEmail } from '$lib/email';
	import { withAttribution } from '$lib/attribution';
	import { reveal, reducedMotion } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	// Which tool the lead came from (tools link with ?tool=ops-drain etc.)
	const toolLabels: Record<string, string> = {
		'ops-drain': 'Ops Drain Calculator',
		revleak: 'RevLeak Auditor',
		'event-access-risk': 'Event Access Risk Scanner'
	};
	const tool = $derived($page.url.searchParams.get('tool') ?? '');
	const toolLabel = $derived(toolLabels[tool] ?? 'free tools');

	// The visitor picks a need and we write the WhatsApp message for them.
	const needs = $derived([
		...(tool ? [{ id: 'tool', label: 'My tool result', text: `I just tried your ${toolLabel} and want to talk about the fix.` }] : []),
		{ id: 'website', label: 'A website', text: 'I need a website for my business.' },
		{ id: 'app', label: 'An app', text: 'I want to build a web or mobile app.' },
		{ id: 'automation', label: 'Automation', text: 'Manual work is eating our time and I want to automate it.' },
		{ id: 'ai', label: 'An AI agent', text: 'I want an AI agent or chatbot for my business.' },
		{ id: 'event', label: 'Event entry', text: 'I need to fix entry and queues at our event gate.' }
	]);
	let picked = $state('');
	const need = $derived(needs.find((n) => n.id === picked) ?? needs[0]);
	const waMessage = $derived(`Hi Victor - ${need.text} Can we do a quick 15-min scoping call?`);
	const waPhone = '2349033147769';
	const waUrl = $derived(`https://wa.me/${waPhone}?text=${encodeURIComponent(waMessage)}`);

	// Calendar CTA auto-activates when owner sets PUBLIC_BOOKING_URL (e.g. Calendly).
	const bookingUrl = env.PUBLIC_BOOKING_URL;

	const budgets = [
		['500k-1.5m', '₦500k - ₦1.5M'],
		['1.5m-5m', '₦1.5M - ₦5M'],
		['5m-15m', '₦5M - ₦15M'],
		['15m+', '₦15M+'],
		['', 'Not sure yet']
	];
	const timelines = [
		['asap', 'This month'],
		['1-3 months', '1-3 months'],
		['3-6 months', '3-6 months'],
		['6-12 months', '6-12 months'],
		['exploring', 'Just exploring'],
		['', 'Not sure yet']
	];

	const empty = () => ({ name: '', email: '', company: '', budget: '', timeline: '', message: '' });
	let formData = $state(empty());
	let isSubmitting = $state(false);
	let submitted = $state(false);
	let error = $state<string | null>(null);

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		isSubmitting = true;
		error = null;

		try {
			// Lead source = tool context (from URL) + campaign attribution.
			// withAttribution() folds in utm/gclid/fbclid captured on
			// landing (root layout) so the lead stays attributable even
			// when the visitor navigated here from another page.
			const leadSource = withAttribution(
				tool
					? `tool:${tool}`
					: 'contact'
			);

			await sendLeadEmail({
				from_name: formData.name,
				from_email: formData.email,
				company: formData.company,
				budget: formData.budget,
				timeline: formData.timeline,
				message: formData.message,
				lead_source: leadSource
			});

			// Best-effort backup copy in Supabase (non-blocking).
			supabase
			.from('contact_submissions')
			.insert([
				{
					name: formData.name,
					email: formData.email,
					company: formData.company,
					budget: formData.budget,
					timeline: formData.timeline,
					message: formData.message,
					lead_source: leadSource,
					submitted_at: new Date().toISOString(),
					status: 'new'
				}
			])
			.then(({ error: supErr }) => {
				if (supErr) console.warn('Supabase backup insert failed:', supErr);
			});

			submitted = true;
			formData = empty();
		} catch (err) {
			console.error('Contact form submission error:', err);
			error = 'Failed to send message. Please try WhatsApp or email us directly at rydertech.ng@gmail.com.';
		} finally {
			isSubmitting = false;
		}
	}

	const testimonials = [
		{
			name: 'Chinwendu Kenneth',
			company: 'SOGCA',
			role: 'Admin',
			content: 'RyderTech transformed our entire digital infrastructure. Their web development team delivered a platform that increased our operational efficiency by 40%.'
		},
		{
			name: 'Divine Favour',
			company: 'DbTravels',
			role: 'Founder & CEO',
			content: 'The travel booking platform developed by RyderTech has revolutionized our business. Our bookings have increased by 60% since launch!'
		},
		{
			name: 'Fredrick Reuben',
			company: 'FindsNg',
			role: 'Founder & CTO',
			content: 'RyderTech delivered an exceptional e-commerce platform that perfectly aligned with our vision. It significantly boosted our online sales.'
		},
		{
			name: 'Ani Emmanuel',
			company: 'therealmeglobal',
			role: 'CEO',
			content: 'RyderTech understood our brand and delivered a platform that truly represents who we are. Professional, fast, and reliable from start to finish.'
		},
		{
			name: 'Prof Ken Nwakanma',
			company: 'UAAG',
			role: 'Founder',
			content: 'Working with RyderTech was seamless. They translated a complex vision into a clean, scalable product and supported us well beyond launch.'
		},
		{
			name: 'Nancy Marcos',
			company: 'Reality Check with Nancy',
			role: 'CEO',
			content: 'Our new site looks incredible and performs even better. RyderTech nailed the brief and the engagement was a pleasure throughout.'
		}
	];
	let quote = $state(0);

	const ms = (n: number) => (reducedMotion() ? 0 : n);
</script>

<svelte:head>
	<title>Book a Free Scoping Call - RyderTech</title>
	<link rel="canonical" href="https://www.rydertech.ng/contact" />
	<meta name="description" content="Book a free 15-minute scoping call with RyderTech. Turn your ops drag, slow site, or event risk into a concrete build plan - WhatsApp reply in under 2 hours." />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="RyderTech" />
	<meta property="og:title" content="Book a Free Scoping Call - RyderTech" />
	<meta property="og:description" content="Book a free 15-minute scoping call with RyderTech. Turn your ops drag, slow site, or event risk into a concrete build plan - WhatsApp reply in under 2 hours." />
	<meta property="og:url" content="https://www.rydertech.ng/contact" />
	<meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />
	<meta name="twitter:card" content="summary_large_image" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="brand contact">
	<div class="hero">
		<div class="wrap split">
			<div>
				<h1>
					<span class="row"><span style="--d: 0">Let's turn</span></span>
					<span class="row"><span style="--d: 1">that into</span></span>
					<span class="row"><span style="--d: 2">a plan.</span></span>
				</h1>
				<p class="lead">
					{#if tool}
						You ran the {toolLabel}. Book a call and we'll map the exact fix: no deck, just the numbers and a build quote.
					{:else}
						Tell us where the drag is, and we'll scope the fix on a free 15-minute call.
					{/if}
				</p>
				<p class="ctas">
					<a class="pill ghost" href="#details">Send the details instead</a>
					{#if bookingUrl}
						<a class="pill ghost" href={bookingUrl} target="_blank" rel="noopener noreferrer">Schedule on calendar</a>
					{/if}
				</p>
			</div>

			<div class="chat">
				<p class="them">Hi, what are you trying to fix?</p>
				<div class="replies" role="group" aria-label="Pick what you need">
					{#each needs as n (n.id)}
						<button type="button" aria-pressed={need.id === n.id} onclick={() => (picked = n.id)}>{n.label}</button>
					{/each}
				</div>
				<div class="draft" aria-live="polite">
					{#key waMessage}
						<p class="me" in:fly={{ y: 24, duration: ms(350) }}>{waMessage}</p>
					{/key}
				</div>
				<a class="send" href={waUrl} target="_blank" rel="noopener noreferrer">Send this on WhatsApp</a>
				<p class="note">Average first reply: under 2 hours.</p>
			</div>
		</div>
	</div>

	<section class="wrap pad details" id="details">
		<div>
			<h2 class="mega" use:reveal>Or send the details</h2>
			<p class="sub">We reply to the form within 24 hours.</p>

			{#if submitted}
				<div class="sent" role="status" in:fly={{ y: 24, duration: ms(350) }}>
					<h3>Message sent</h3>
					<p>Thanks. We'll reply within 24 hours. For a faster answer, message Victor on WhatsApp.</p>
					<p class="ctas">
						<a class="pill fill" href={waUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
						<button type="button" class="pill line" onclick={() => (submitted = false)}>Send another</button>
					</p>
				</div>
			{:else}
				<form onsubmit={handleSubmit}>
					<div class="two">
						<label>Name <input type="text" name="name" autocomplete="name" required bind:value={formData.name} /></label>
						<label>Email <input type="email" name="email" autocomplete="email" required bind:value={formData.email} /></label>
					</div>
					<label>Company (optional) <input type="text" name="company" autocomplete="organization" bind:value={formData.company} /></label>
					<fieldset>
						<legend>Budget</legend>
						{#each budgets as [value, label] (value)}
							<label class="choice"><input type="radio" name="budget" {value} bind:group={formData.budget} /><span>{label}</span></label>
						{/each}
					</fieldset>
					<fieldset>
						<legend>Timeline</legend>
						{#each timelines as [value, label] (value)}
							<label class="choice"><input type="radio" name="timeline" {value} bind:group={formData.timeline} /><span>{label}</span></label>
						{/each}
					</fieldset>
					<label>Project details <textarea name="message" rows="5" required bind:value={formData.message}></textarea></label>
					{#if error}
						<p class="error" role="alert">{error}</p>
					{/if}
					<button type="submit" class="pill fill" disabled={isSubmitting}>{isSubmitting ? 'Sending...' : 'Send message'}</button>
				</form>
			{/if}
		</div>

		<aside>
			<ul class="lines">
				<li><a href={waUrl} target="_blank" rel="noopener noreferrer"><span>WhatsApp</span><strong>+234 903 314 7769</strong></a></li>
				<li><a href="tel:+2349033147769"><span>Call</span><strong>+234 903 314 7769</strong></a></li>
				<li><a href="mailto:rydertech.ng@gmail.com"><span>Email</span><strong>rydertech.ng@gmail.com</strong></a></li>
				<li><p><span>Office</span><strong>Jabi, Abuja</strong></p></li>
			</ul>

			<h3>What happens next</h3>
			<ol class="next">
				<li><strong>You message us</strong> WhatsApp replies in under 2 hours.</li>
				<li><strong>Free 15-minute call</strong> We scope the fix together.</li>
				<li><strong>Fixed-price quote in 24 hours</strong> No hidden fees. Pay with Paystack or Flutterwave.</li>
				<li><strong>Build and support</strong> We stay with you after launch.</li>
			</ol>
		</aside>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2>What clients say</h2>
			<div class="voices">
				<div class="names" role="group" aria-label="Choose a client">
					{#each testimonials as t, i (t.name)}
						<button type="button" aria-pressed={quote === i} onclick={() => (quote = i)}>{t.company}</button>
					{/each}
				</div>
				<div class="quotes">
					{#each testimonials as t, i (t.name)}
						<figure class:on={quote === i}>
							<blockquote>{t.content}</blockquote>
							<figcaption><strong>{t.name}</strong>, {t.role}, {t.company}</figcaption>
						</figure>
					{/each}
				</div>
			</div>
			<p class="more">
				<a href="/reviews">Read more reviews</a>
				<a href="/work">See our work</a>
				<a href="/services">View services</a>
				<a href="/labs">Try the free tools</a>
			</p>
		</div>
	</section>
</div>

<style>
	button {
		font: inherit;
		cursor: pointer;
	}
	.split,
	.details {
		display: grid;
		gap: 56px;
	}
	.split {
		align-items: center;
	}
	@media (min-width: 960px) {
		.split {
			grid-template-columns: 1.1fr 1fr;
		}
		.details {
			grid-template-columns: 1.5fr 1fr;
		}
	}
	.split > div,
	.details > * {
		min-width: 0;
	}
	.lead {
		margin: 28px 0;
	}

	/* Chat that writes the WhatsApp message */
	.chat {
		background: #f4f5fa;
		color: #0e1533;
		border-radius: 28px;
		padding: clamp(20px, 3vw, 32px);
	}
	.them,
	.me {
		width: fit-content;
		max-width: 88%;
		margin: 0;
		padding: 12px 18px;
		border-radius: 20px;
		font-size: 17px;
	}
	.them {
		background: #fff;
		border-bottom-left-radius: 4px;
	}
	.replies {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 16px 0 24px;
	}
	.replies button {
		padding: 9px 16px;
		border: 2px solid #12206b;
		border-radius: 999px;
		background: transparent;
		color: #12206b;
		font-weight: 700;
	}
	.replies button[aria-pressed='true'] {
		background: #12206b;
		color: #fff;
	}
	.draft {
		min-height: 108px;
		display: grid;
		align-content: end;
		justify-items: end;
	}
	.me {
		background: #d9fdd3;
		border-bottom-right-radius: 4px;
	}
	.send {
		display: block;
		margin-top: 20px;
		padding: 16px;
		border-radius: 999px;
		background: #25d366;
		color: #06301a;
		text-align: center;
		font-weight: 700;
		transition: transform 0.2s cubic-bezier(0.2, 1.8, 0.4, 1);
	}
	.send:hover {
		transform: translateY(-3px);
	}
	.note {
		margin: 12px 0 0;
		text-align: center;
		font-size: 14px;
		color: #4a5275;
	}

	/* Form */
	.details {
		scroll-margin-top: 80px;
	}
	form {
		display: grid;
		gap: 24px;
	}
	.two {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
		gap: 24px 16px;
	}
	label {
		display: grid;
		gap: 8px;
		font-weight: 700;
	}
	input:not([type='radio']),
	textarea {
		width: 100%;
		padding: 14px 18px;
		border: 2px solid #c3c9e4;
		border-radius: 14px;
		background: #fff;
		font: inherit;
		font-weight: 400;
		font-size: 16px;
	}
	input:not([type='radio']):focus,
	textarea:focus {
		border-color: #12206b;
	}
	fieldset {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		margin-bottom: 8px;
		padding: 0;
		font-weight: 700;
	}
	.choice {
		position: relative;
		display: block;
		font-weight: 600;
	}
	.choice input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	.choice span {
		display: block;
		padding: 10px 16px;
		border: 2px solid #c3c9e4;
		border-radius: 999px;
		background: #fff;
		pointer-events: none;
	}
	.choice input:checked + span {
		border-color: #12206b;
		background: #12206b;
		color: #fff;
	}
	.choice input:focus-visible + span {
		outline: 3px solid #35c6e8;
		outline-offset: 3px;
	}
	form > .pill {
		padding-block: 16px;
	}
	button:disabled {
		opacity: 0.6;
		cursor: wait;
	}
	.error {
		margin: 0;
		padding: 14px 18px;
		border-radius: 14px;
		background: #fdecea;
		color: #8c1d18;
	}
	.sent {
		padding: 32px;
		border-radius: 24px;
		background: #fff;
		border-top: 8px solid #25d366;
	}
	.sent h3 {
		margin: 0 0 8px;
		font-size: 40px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.sent p {
		margin-bottom: 20px;
	}
	.line {
		border-color: #12206b;
		background: transparent;
		color: #12206b;
	}

	/* Direct lines */
	.lines li + li {
		border-top: 2px solid #c3c9e4;
	}
	.lines a,
	.lines p {
		display: block;
		margin: 0;
		padding: 16px 0;
	}
	.lines span {
		display: block;
		color: #4a5275;
	}
	.lines strong {
		display: block;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-stretch: 85%;
		font-size: clamp(21px, 2.4vw, 28px);
		line-height: 1.2;
		overflow-wrap: anywhere;
	}
	.lines a:hover strong {
		text-decoration: underline;
	}
	aside h3 {
		margin: 48px 0 20px;
		font-size: 30px;
		font-weight: 800;
		font-stretch: 85%;
	}
	.contact ol.next {
		counter-reset: step;
	}
	.next li {
		counter-increment: step;
		position: relative;
		padding: 0 0 24px 52px;
		color: #4a5275;
	}
	.next li::before {
		content: counter(step);
		position: absolute;
		left: 0;
		top: 0;
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: #f2b92c;
		color: #0e1533;
		font-weight: 700;
	}
	.next li:not(:last-child)::after {
		content: '';
		position: absolute;
		left: 17px;
		top: 40px;
		bottom: 4px;
		width: 2px;
		background: #c3c9e4;
	}
	.next strong {
		display: block;
		color: #0e1533;
	}

	/* Testimonials */
	.voices {
		margin-top: 32px;
	}
	.names {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 40px;
	}
	.names button {
		padding: 9px 16px;
		border: 2px solid #8c9be0;
		border-radius: 999px;
		background: transparent;
		color: #fff;
		font-weight: 700;
	}
	.names button[aria-pressed='true'] {
		border-color: #fff;
		background: #fff;
		color: #12206b;
	}
	/* All quotes share one cell, so the height never jumps. */
	.quotes {
		display: grid;
	}
	figure {
		grid-area: 1 / 1;
		margin: 0;
		visibility: hidden;
		opacity: 0;
		transform: translateY(20px);
		transition:
			opacity 0.35s,
			transform 0.35s;
	}
	figure.on {
		visibility: visible;
		opacity: 1;
		transform: none;
	}
	blockquote {
		margin: 0 0 24px;
		max-width: 34ch;
		font-family: 'Bricolage Grotesque', 'Display Fallback', system-ui, sans-serif;
		font-weight: 600;
		font-size: clamp(26px, 3.4vw, 42px);
		line-height: 1.2;
	}
	figcaption {
		color: #d9def7;
	}
	.more {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 28px;
		margin: 56px 0 0;
		font-size: 17px;
	}
	.closer .more a {
		font-weight: 700;
		text-decoration: underline;
	}
</style>
