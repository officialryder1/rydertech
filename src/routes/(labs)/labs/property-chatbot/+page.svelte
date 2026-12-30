<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import StructuredData from '$lib/components/StructuredData.svelte';

	import type { EngineState, ChatMessage, Property, Lead, ConversationStep, LocationKey } from '$lib/propertyChatbot';
	import {
		initialState,
		selectPropertyType,
		selectLocation,
		selectProperty,
		enterName,
		enterPhone,
		enterInspectionDate,
		formatDate,
		getProperties,
		getLocationLabels,
		LOCATION_LABELS
	} from '$lib/propertyChatbot';
	import { scoreLead } from '$lib/leadScore';
	import { supabase } from '$lib/supabaseClient';
	import { env } from '$env/dynamic/public';
	import { sendLeadEmail } from '$lib/email';
	import { page } from '$app/stores';
	import { tick } from 'svelte';
	import { reveal } from '$lib/home/motion';
	import '$lib/styles/brand.css';

	// Capture lead source from URL params
	const _utmSource = $page.url.searchParams.get('utm_source');
	const _toolParam = $page.url.searchParams.get('tool');
	const leadSource = $derived(
		[_utmSource ? `utm:${_utmSource}` : '', _toolParam ? `tool:${_toolParam}` : ''].filter(Boolean).join('|') || 'direct'
	);

	// Score a lead based on current engine state
	function scoreLeadFromState(state: EngineState): { score: number; tier: 'hot' | 'warm' | 'cool' } {
		const lead = scoreLead({
			tool: 'property_chatbot',
			impactValue: state.selectedProperty?.price || 0,
			revenueAtRisk: state.selectedProperty?.price || 0,
			healthScore: state.propertyType === 'buy' ? 40 : 60
		});
		return { score: lead.points, tier: lead.tier };
	}

	// Engine state
	let engineState = $state<EngineState>(initialState());
	let inputValue = $state('');
	let isSubmitting = $state(false);
	let leadError = $state<string | null>(null);
	let leadSubmitted = $state(false);
	let leadReceived = $state<Lead | null>(null);
	let messagesContainer = $state<HTMLElement>();

	// Auto-scroll to bottom of chat messages when messages change
	$effect(() => {
		if (engineState.messages && messagesContainer) {
			messagesContainer.scrollTop = messagesContainer.scrollHeight;
		}
	});
	const properties = getProperties();
	const locationLabels = getLocationLabels();

	const STEPS: ConversationStep[] = ['property_type', 'location', 'property_detail', 'name', 'phone', 'inspection_date'];
	const stepNumber = $derived(engineState.step === 'complete' ? 7 : STEPS.indexOf(engineState.step) + 1);
	const collecting = $derived(['name', 'phone', 'inspection_date', 'complete'].includes(engineState.step));
	const scored = $derived(scoreLeadFromState(engineState));
	const whatsapp = `https://wa.me/2349033147769?text=${encodeURIComponent('Hello RyderTech, I tried the property chatbot demo and want one for my property business.')}`;

	// The engine's scripted lines promise updates and an inspection that nothing performs, so restate them here.
	function restate(state: EngineState, content: string): EngineState {
		const last = state.messages[state.messages.length - 1];
		return { ...state, messages: [...state.messages.slice(0, -1), { ...last, content }] };
	}

	// Keyboard users stay in the conversation after the control they used goes away.
	async function focusNext() {
		await tick();
		document.querySelector<HTMLElement>('[data-next]')?.focus({ preventScroll: true });
	}

	function handleOptionClick(option: string) {
		const step = engineState.step;

		if (step === 'property_type') {
			if (option === 'Buy Land/Property') {
				engineState = selectPropertyType(engineState, 'buy');
			} else if (option === 'Rent a Property') {
				engineState = selectPropertyType(engineState, 'rent');
			}
		} else if (step === 'location') {
			const locKey = Object.keys(locationLabels).find(
				(k) => locationLabels[k as keyof typeof locationLabels] === option
			) as keyof typeof locationLabels;
			if (locKey) {
				engineState = selectLocation(engineState, locKey);
			}
		} else if (step === 'property_detail') {
			// The option string is "Title - Price", extract the title and match
			const prop = Object.values(properties).flat().find((p) => {
				const optStr = `${p.title} - ${p.priceFormatted}`;
				return optStr === option || p.title === option;
			});
			if (prop) {
				engineState = selectProperty(engineState, prop.id);
			}
		}
		focusNext();
	}

	function handleFormSubmit(e: Event) {
		e.preventDefault();
		if (!inputValue.trim()) return;

		const step = engineState.step;
		const val = inputValue.trim();

		if (step === 'name') {
			engineState = restate(
				enterName(engineState, val),
				`Nice to meet you, ${val}! What is your phone number? This demo does not send property updates or book inspections. Your answer fills in the sample enquiry.`
			);
		} else if (step === 'phone') {
			engineState = enterPhone(engineState, val);
		} else if (step === 'inspection_date') {
			const done = enterInspectionDate(engineState, val);
			engineState = restate(
				done,
				`Thank you, ${done.name}! That is the whole conversation. Nothing has been sent yet, and because the listings are samples, no inspection is booked for ${formatDate(val)}. To send your details to RyderTech, use the form below the enquiry card.`
			);
		}

		inputValue = '';
		focusNext();
	}

	async function handleLeadCapture(e: Event) {
		e.preventDefault();
		leadError = null;

		const nameInput = (document.getElementById('lead-name') as HTMLInputElement)?.value || '';
		const phoneInput = (document.getElementById('lead-phone') as HTMLInputElement)?.value || '';
		const emailInput = (document.getElementById('lead-email') as HTMLInputElement)?.value || '';

		if (!nameInput || !phoneInput) {
			leadError = 'Please provide your name and phone number.';
			return;
		}

		isSubmitting = true;

		try {
			// Build the lead object from current engine state + form
			const property = engineState.selectedProperty;
			if (!property) {
				leadError = 'No property selected.';
				return;
			}

			const lead = scoreLead({
				tool: 'property_chatbot',
				impactValue: property.price,
				revenueAtRisk: property.price,
				healthScore: engineState.propertyType === 'buy' ? 40 : 60
			});

			const leadData: Lead = {
				name: nameInput,
				phone: phoneInput,
				email: emailInput,
				propertyType: engineState.propertyType || 'buy',
				location: engineState.location ? locationLabels[engineState.location] : 'Unknown',
				propertyId: property.id,
				propertyTitle: property.title,
				inspectionDate: engineState.inspectionDate,
				leadScore: lead.points,
				leadTier: lead.tier
			};

			// Send via unified helper (Resend primary, EmailJS fallback).
			await sendLeadEmail({
				from_name: `${nameInput} - Property Chatbot`,
				from_email: emailInput || 'no-email@lead.com',
				company: 'Property Chatbot Lead',
				budget: `${property.priceFormatted} (${engineState.propertyType === 'buy' ? 'Buy' : 'Rent'})`,
				timeline: `Inspection: ${formatDate(engineState.inspectionDate) || 'TBD'}`,
				message: `New property chatbot lead (source: /labs/property-chatbot).\nLead score: ${lead.points}/100 (${lead.tier}).\n\nProspect: ${nameInput}\nPhone: ${phoneInput}\nEmail: ${emailInput || 'N/A'}\nInterest: ${engineState.propertyType === 'buy' ? 'Buying' : 'Renting'}\nLocation: ${engineState.location ? locationLabels[engineState.location] : 'Unknown'}\nProperty: ${property.title} (${property.priceFormatted})\nInspection date: ${formatDate(engineState.inspectionDate) || 'Not selected'}\nLead source: ${leadSource}`,
				lead_type: 'lead_magnet_property_chatbot',
				lead_score: lead.points,
				lead_tier: lead.tier,
				lead_source: leadSource
			});

			// The server saves the lead before emailing. Without an email it can only store the shared
			// placeholder address, so keep this row: it is the only database record of the phone number.
			if (!emailInput) {
				try {
					const { error: dbError } = await supabase.from('newsletter_subscriptions').insert([
						{
							email: `${phoneInput}@lead.com`,
							source: 'lead_magnet_property_chatbot',
							subscribed_at: new Date().toISOString(),
							lead_score: lead.points,
							lead_tier: lead.tier,
							lead_source: leadSource
						}
					]);
					if (dbError) {
						console.error('Property chatbot lead NOT persisted to DB:', dbError.code, dbError.message);
					}
				} catch (dbErr) {
					console.warn('Supabase insert failed (property chatbot):', dbErr);
				}
			}

			// Store in localStorage for demo preview
			try {
				localStorage.setItem('rydertech_property_lead', JSON.stringify(leadData));
				localStorage.setItem('rydertech_lead_captured', '1');
			} catch {}

			leadSubmitted = true;
			leadReceived = leadData;
		} catch (err) {
			console.warn('Property chatbot lead capture failed:', err);
			leadError = 'Your details did not reach us. Try again or message us on WhatsApp.';
		} finally {
			isSubmitting = false;
		}
	}

	function resetChatbot() {
		engineState = initialState();
		leadSubmitted = false;
		leadReceived = null;
	}

	function getInputLabel(step: ConversationStep): string {
		const labels: Record<ConversationStep, string> = {
			name: 'Your full name',
			phone: 'Your phone number',
			inspection_date: 'Preferred inspection date',
			welcome: '',
			property_type: '',
			location: '',
			property_detail: '',
			complete: ''
		};
		return labels[step] || '';
	}
</script>

<SEOMeta
	data={{
		title: 'Property Chatbot Demo - AI Lead Capture for Real Estate | RyderTech',
		description: 'See a demo of our real estate chatbot that captures leads by guiding prospects from property interest to inspection booking. Buy or rent Abuja properties - then get the lead sent to your CRM.',
		canonical: 'https://www.rydertech.ng/labs/property-chatbot'
	}}
/>

<StructuredData type="SoftwareApplication" />
<StructuredData type="WebSite" />

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="brand bot">
	<header class="hero">
		<div class="wrap">
			<nav class="bar" aria-label="RyderTech">
				<a class="logo" href="/">RYDER<span>TECH</span></a>
				<a href="/labs">All tools</a>
				<a href="/services">Services</a>
				<a class="wide" href="/blog">Blog</a>
				<a href="/contact">Contact</a>
			</nav>
			<h1>
				<span class="row"><span style="--d: 0">Property chatbot</span></span>
				<span class="row"><span style="--d: 1">lead capture</span></span>
			</h1>
			<p class="lead">
				Play the buyer or tenant. Answer the chatbot and watch your answers turn into an enquiry a
				property team can act on.
			</p>
			<p class="note">
				This is a demo. The replies are scripted, not generated by AI, and the listings and prices are
				sample data.
			</p>
		</div>
	</header>

	<div class="wrap board">
		<section class="chat" aria-labelledby="chat-h">
			<div class="chat-head">
				<span class="avatar" aria-hidden="true">R</span>
				<div>
					<h2 id="chat-h">Property assistant</h2>
					<p>Scripted demo, sample listings</p>
				</div>
				<p class="count">Step {stepNumber} of 7</p>
			</div>
			<div class="progress" aria-hidden="true"><i style="width: {(stepNumber / 7) * 100}%"></i></div>

			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div bind:this={messagesContainer} class="log" role="log" aria-label="Conversation" tabindex="0">
				{#each engineState.messages as msg, i}
					<div class="msg" class:user={msg.role === 'user'}>
						<span class="sr-only">{msg.role === 'user' ? 'You:' : 'Assistant:'}</span>
						<p>{msg.content}</p>
						{#if msg.property}
							{@const p = msg.property as Property}
							<div class="listing">
								<img
									src={p.image}
									alt={p.title}
									loading="lazy"
									onerror={(e) => ((e.currentTarget as HTMLImageElement).hidden = true)}
								/>
								<strong>{p.title}</strong>
								<span>{p.bedrooms} bed, {p.bathrooms} bath, {p.sqft} sqft</span>
								<b>{p.priceFormatted} (sample)</b>
							</div>
						{/if}
						{#if msg.options}
							{@const current = i === engineState.messages.length - 1}
							<div class="options">
								{#each msg.options as opt, j}
									<button
										type="button"
										disabled={!current}
										data-next={current && j === 0 ? true : undefined}
										onclick={() => handleOptionClick(opt)}>{opt}</button
									>
								{/each}
							</div>
						{/if}
					</div>
				{/each}
			</div>

			<div class="composer">
				{#if engineState.step === 'name' || engineState.step === 'phone' || engineState.step === 'inspection_date'}
					<form onsubmit={handleFormSubmit}>
						<label for="chat-input">{getInputLabel(engineState.step)}</label>
						<div class="send">
							<input
								id="chat-input"
								data-next
								type={engineState.step === 'inspection_date' ? 'date' : engineState.step === 'phone' ? 'tel' : 'text'}
								bind:value={inputValue}
								required
							/>
							<button type="submit" class="pill fill">Send</button>
						</div>
					</form>
				{:else if engineState.step === 'complete'}
					<button type="button" class="pill outline" data-next onclick={resetChatbot}>Start the chat again</button>
				{:else}
					<p>Pick an option above to continue the conversation.</p>
				{/if}
			</div>
		</section>

		<aside class="side">
			<section class="ticket" aria-labelledby="ticket-h">
				<h2 id="ticket-h">The enquiry your team would get</h2>
				<dl>
					<div class:filled={engineState.propertyType}>
						<dt>Interest</dt>
						<dd>{engineState.propertyType ? (engineState.propertyType === 'buy' ? 'Buying' : 'Renting') : 'Waiting'}</dd>
					</div>
					<div class:filled={engineState.location}>
						<dt>Location</dt>
						<dd>{engineState.location ? `${LOCATION_LABELS[engineState.location]}, Abuja` : 'Waiting'}</dd>
					</div>
					<div class:filled={engineState.selectedProperty}>
						<dt>Property</dt>
						<dd>
							{engineState.selectedProperty
								? `${engineState.selectedProperty.title}, ${engineState.selectedProperty.priceFormatted}`
								: 'Waiting'}
						</dd>
					</div>
					<div class:filled={engineState.name}><dt>Name</dt><dd>{engineState.name || 'Waiting'}</dd></div>
					<div class:filled={engineState.phone}><dt>Phone</dt><dd>{engineState.phone || 'Waiting'}</dd></div>
					<div class:filled={engineState.inspectionDate}>
						<dt>Inspection date</dt>
						<dd>{formatDate(engineState.inspectionDate) || 'Waiting'}</dd>
					</div>
					<div class:filled={engineState.selectedProperty}>
						<dt>Lead score</dt>
						<dd>
							{engineState.selectedProperty
								? `${scored.score}/100, ${scored.tier === 'hot' ? 'hot' : scored.tier === 'warm' ? 'warm' : 'cool'} lead`
								: 'Waiting'}
						</dd>
					</div>
				</dl>
			</section>

			{#if leadSubmitted}
				<div class="panel" role="status">
					<h2>Your details reached us</h2>
					{#if leadReceived}
						<p>
							Thank you, {leadReceived.name}. RyderTech has your enquiry about the sample listing
							{leadReceived.propertyTitle}. No inspection is booked.
						</p>
					{/if}
					<p>Want this for your property business? Tell us about it.</p>
					<div class="ctas">
						<a class="pill fill" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
						<button type="button" class="pill outline" onclick={resetChatbot}>Run another demo</button>
					</div>
				</div>
			{:else if collecting}
				<div class="panel">
					<h2>Send it to RyderTech</h2>
					<p>This goes to RyderTech, not a property agent. Use your real details if you want to talk about a chatbot like this.</p>
					<form onsubmit={handleLeadCapture}>
						<label for="lead-name">Full name</label>
						<input id="lead-name" type="text" autocomplete="name" required />
						<label for="lead-phone">Phone</label>
						<input id="lead-phone" type="tel" autocomplete="tel" required placeholder="+234 803 000 0000" />
						<label for="lead-email">Email (optional)</label>
						<input id="lead-email" type="email" autocomplete="email" />
						{#if leadError}
							<p class="error" role="alert">
								{leadError}
								<a href={whatsapp} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
							</p>
						{/if}
						<button type="submit" class="pill fill" disabled={isSubmitting}>
							{isSubmitting ? 'Sending…' : 'Send my details'}
						</button>
					</form>
				</div>
			{/if}
		</aside>
	</div>

	<!-- FAQ Section for SEO -->
	<section class="wrap pad faq" aria-labelledby="faq-heading">
			<h2 id="faq-heading" class="mega" use:reveal>Frequently asked questions</h2>
			<div class="answers">
				<details>
					<summary>
						Is this a real property listing?
					</summary>
					<p>
						This is a demo tool built by RyderTech to showcase how our chatbots can capture qualified
						leads for real estate businesses. The property data is simulated for demonstration purposes.
					</p>
				</details>
				<details>
					<summary>
						Can I integrate this with my CRM?
					</summary>
					<p>
						We build real chatbots that integrate with any CRM (HubSpot, Salesforce, Airtable, Zoho, or
						custom webhooks). The lead data is structured JSON ready for any pipeline.
					</p>
				</details>
				<details>
					<summary>
						What data do you collect?
					</summary>
					<p>
						Only the lead details you enter (name, phone, email, inspection preference). We never sell
						data. See our <a href="/privacy">Privacy Policy</a> for details.
					</p>
				</details>
			</div>
		</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Put this on your listings.</h2>
			<p>Tell us how enquiries reach you today and we will talk through a chatbot for your business.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=property-chatbot">Contact RyderTech</a>
			</div>
			<p class="small">RyderTech Labs demo: a scripted chatbot with sample listings.</p>
		</div>
	</section>
</div>

<style>
	.bot .hero {
		padding-block: 28px 130px;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 24px;
		margin-bottom: 56px;
		font-weight: 600;
	}
	.bar a:hover {
		text-decoration: underline;
		text-underline-offset: 6px;
	}
	.logo {
		margin-right: auto;
		font-weight: 800;
		font-size: 22px;
	}
	.logo span {
		color: #d4af37;
	}
	.bot h1 {
		font-size: clamp(min(48px, 12vw), 7vw, 100px);
	}
	.bot .hero .lead {
		margin-top: 20px;
	}
	.note {
		max-width: 60ch;
		margin: 16px 0 0;
		padding: 10px 16px;
		border: 1px solid #8c9be0;
		border-radius: 14px;
	}
	.board {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.7fr);
		gap: 24px;
		align-items: start;
		margin-top: -80px;
	}
	.chat {
		overflow: hidden;
		border: 8px solid #0e1533;
		border-radius: 32px;
		background: #fff;
		box-shadow: 0 32px 70px rgb(14 21 51 / 0.3);
	}
	.chat-head {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 14px 20px 18px;
		background: #0e1533;
		color: #fff;
	}
	.chat-head h2,
	.chat-head p {
		margin: 0;
	}
	.chat-head h2 {
		font-size: 22px;
		font-weight: 800;
		font-stretch: 80%;
	}
	.chat-head p {
		font-size: 14px;
		color: #d9def7;
	}
	.chat-head .count {
		margin-left: auto;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.avatar {
		display: grid;
		flex: none;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: #35c6e8;
		color: #0e1533;
		font-weight: 800;
		font-size: 20px;
	}
	.progress {
		height: 6px;
		background: #c3caf0;
	}
	.progress i {
		display: block;
		height: 100%;
		background: #35c6e8;
		transition: width 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.log {
		display: flex;
		flex-direction: column;
		gap: 14px;
		height: min(560px, 65vh);
		min-height: 360px;
		padding: 20px;
		overflow-y: auto;
		background: #eceefa;
	}
	.msg {
		align-self: flex-start;
		max-width: 85%;
		padding: 14px 18px;
		border-radius: 22px 22px 22px 6px;
		background: #fff;
		font-size: 17px;
		overflow-wrap: anywhere;
		transform-origin: bottom left;
		animation: pop 0.35s cubic-bezier(0.2, 1.4, 0.4, 1) both;
	}
	.msg.user {
		align-self: flex-end;
		border-radius: 22px 22px 6px 22px;
		background: #12206b;
		color: #fff;
		transform-origin: bottom right;
	}
	.msg p {
		margin: 0;
		white-space: pre-wrap;
	}
	.listing {
		display: grid;
		gap: 4px;
		margin-top: 12px;
		padding: 10px;
		border: 2px solid #c3caf0;
		border-radius: 16px;
	}
	.listing img {
		width: 100%;
		height: 140px;
		border-radius: 10px;
		object-fit: cover;
		background: #c3caf0;
	}
	.options {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 12px;
	}
	.options button {
		padding: 10px 16px;
		border: 2px solid #12206b;
		border-radius: 999px;
		background: #fff;
		color: #12206b;
		font: inherit;
		font-size: 15px;
		font-weight: 700;
		text-align: left;
		cursor: pointer;
	}
	.options button:hover:enabled {
		background: #12206b;
		color: #fff;
	}
	.options button:disabled {
		border-color: #c3caf0;
		color: #5a6286;
		cursor: default;
	}
	.composer {
		padding: 16px 20px;
	}
	.composer p {
		margin: 0;
		color: #4a5275;
		text-align: center;
	}
	.send {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.send input {
		flex: 1 1 180px;
		width: auto;
	}
	label {
		display: block;
		margin-bottom: 6px;
		font-weight: 600;
	}
	input {
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		padding: 12px 14px;
		border: 2px solid #c3caf0;
		border-radius: 12px;
		background: #fff;
		color: #0e1533;
		font: inherit;
		font-size: 18px;
	}
	.panel input {
		margin-bottom: 14px;
	}
	button.pill {
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}
	button.pill:disabled {
		opacity: 0.6;
		cursor: wait;
	}
	.bot .outline {
		border-color: #12206b;
		background: #fff;
		color: #12206b;
	}
	.side {
		display: grid;
		gap: 24px;
	}
	.ticket,
	.panel {
		padding: 24px;
		border-radius: 24px;
		background: #fff;
		box-shadow: 0 24px 60px rgb(14 21 51 / 0.16);
		overflow-wrap: anywhere;
	}
	.ticket h2,
	.panel h2 {
		margin: 0 0 12px;
		font-size: 26px;
		font-weight: 800;
		font-stretch: 80%;
		line-height: 1.1;
	}
	dl {
		margin: 0;
	}
	dl div {
		display: grid;
		grid-template-columns: 7.5rem minmax(0, 1fr);
		gap: 12px;
		padding: 10px 8px;
		border-top: 2px dashed #c3caf0;
		color: #5a6286;
	}
	dd {
		margin: 0;
	}
	dl .filled {
		color: #0e1533;
		font-weight: 700;
		animation: stamp 0.9s ease-out;
	}
	.error {
		color: #a3200d;
		font-weight: 600;
	}
	.error a {
		text-decoration: underline;
	}
	.answers {
		max-width: 760px;
		margin-top: 40px;
	}
	details {
		padding-block: 18px;
		border-top: 2px solid #12206b;
	}
	summary {
		font-size: 20px;
		font-weight: 700;
		cursor: pointer;
	}
	details p {
		margin: 10px 0 0;
		color: #4a5275;
	}
	details a {
		text-decoration: underline;
	}
	.bot .ghost {
		background: transparent;
	}
	.bot .closer .small {
		margin: 32px 0 0;
		font-size: 14px;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(14px) scale(0.9);
		}
	}
	@keyframes stamp {
		from {
			background: #bdeefa;
		}
	}
	@media (max-width: 900px) {
		.board {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 640px) {
		.bar {
			gap: 14px;
			margin-bottom: 40px;
			font-size: 14px;
		}
		.bar .wide {
			display: none;
		}
		.logo {
			font-size: 18px;
		}
		.chat {
			border-width: 5px;
			border-radius: 24px;
		}
		.chat-head,
		.log,
		.composer {
			padding-inline: 12px;
		}
		.msg {
			max-width: 92%;
		}
		.ticket,
		.panel {
			padding: 20px;
		}
		dl div {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
		}
	}
</style>
