<script lang="ts">
	import SEOMeta from '$lib/components/SEOMeta.svelte';
	import { sendLeadEmail } from '$lib/email';
	import { reveal, reducedMotion } from '$lib/home/motion';
	import '$lib/styles/brand.css';
	import { tick } from 'svelte';

	import { scoreLead } from '$lib/leadScore';
	import { reportFromClauseScan, buildShareUrl } from '$lib/shareReport';
	import { severityLabel } from '$lib/clauseScan';
	import { CLAUSESCAN_PRICE_NGN } from '$lib/clauseScan';
	import { REFERENCE_PREFIX } from '$lib/clauseScanPayment';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';

	type ContractType = 'generic' | 'employment' | 'vendor' | 'lease' | 'nda' | 'partnership' | 'saas';

	const TYPES: { value: ContractType; label: string }[] = [
		{ value: 'generic', label: 'Generic / mixed' },
		{ value: 'employment', label: 'Employment' },
		{ value: 'vendor', label: 'Vendor / supplier' },
		{ value: 'lease', label: 'Lease / tenancy' },
		{ value: 'nda', label: 'NDA' },
		{ value: 'partnership', label: 'Partnership' },
		{ value: 'saas', label: 'SaaS / software' }
	];

	let contractType = $state<ContractType>('generic');
	let text = $state('');
	let email = $state('');
	let scanning = $state(false);
	let error = $state<string | null>(null);

	// Capture lead source from URL params (utm_source, tool)
	const _utmSource = $page.url.searchParams.get('utm_source');
	const _toolParam = $page.url.searchParams.get('tool');
	const leadSource = $derived([
		_utmSource ? `utm:${_utmSource}` : '',
		_toolParam ? `tool:${_toolParam}` : ''
	].filter(Boolean).join('|') || 'direct');
	let summary = $state<{
		riskScore: number;
		severity: 'low' | 'moderate' | 'high' | 'critical';
		topRisks: { clause: string; category: string; severity: string; risk: string; explanation: string }[];
		verdict: string;
		clauseCount: number;
	} | null>(null);

	let paying = $state(false);
	let payError = $state<string | null>(null);
	let leadError = $state(false);

	// The scan only reads this much of the pasted text (see $lib/gemini-clausescan).
	const READ_LIMIT = 30000;

	const whatsapp = $derived(
		`https://wa.me/2349033147769?text=${encodeURIComponent(
			summary
				? `Hello RyderTech, my contract scored ${summary.riskScore}/100 for risk on ClauseScan. I want to talk about it.`
				: 'Hello RyderTech, I want to talk about how my business handles contracts.'
		)}`
	);

	function validEmail(v: string) {
		const s = (v ?? '').trim();
		const at = s.indexOf('@');
		const dot = s.lastIndexOf('.');
		return at > 0 && dot > at + 1 && dot < s.length - 1 && !s.includes(' ');
	}

	function handleFile(e: Event) {
		const input = e.target as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		if (file.size > 200_000) {
			error = 'Keep the paste under ~200KB. For long PDFs, copy the key clauses in.';
			return;
		}
		const reader = new FileReader();
		reader.onload = () => {
			text = String(reader.result ?? '').slice(0, 32000);
			error = null;
		};
		reader.readAsText(file);
	}

	function getReport() {
		if (!summary) return;
		const payload = reportFromClauseScan(summary);
		goto(buildShareUrl(payload));
	}

	async function runScan() {
		error = null;
		if (text.trim().length < 40) {
			error = 'Paste at least a paragraph of contract text to scan.';
			return;
		}
		scanning = true;
		try {
			const res = await fetch('/api/clausescan/scan', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ text: text.slice(0, 32000), type: contractType })
			});
			const j = await res.json();
			if (!res.ok || !j.success) {
				error = j.error ?? 'Could not analyze the contract. Try again.';
				return;
			}
			summary = j.summary;
			// On narrow screens the result sits below the sheet, so bring it into view.
			await tick();
			if (window.matchMedia('(max-width: 900px)').matches) {
				document.getElementById('result')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
			}
		} catch (err) {
			error = 'Network error. Check your connection and retry.';
		} finally {
			scanning = false;
		}
	}

	async function captureLeadAndPay() {
		error = null;
		payError = null;
		leadError = false;
		if (!summary) return;
		if (!validEmail(email)) {
			payError = 'Enter a valid email address to continue to payment.';
			return;
		}
		// Always proceed to pay; a delivery failure must never block the buyer.
		try {
			localStorage.setItem('rydertech_clausescan_text', text.slice(0, 32000));
			localStorage.setItem('rydertech_clausescan_type', contractType);
		} catch {}

		try {
			const lead = scoreLead({
				tool: 'clausescan' as any,
				impactValue: summary.riskScore * 5000,
				revenueAtRisk: summary.riskScore * 5000,
				healthScore: 100 - summary.riskScore
			});

			// The server saves the lead before emailing it.
			await sendLeadEmail({
				from_name: 'ClauseScan lead',
				from_email: email,
				company: '',
				budget: `₦${CLAUSESCAN_PRICE_NGN}`,
				timeline: 'one-time unlock',
				message: `New ClauseScan result (source: /labs/clausescan). Lead score: ${lead.points}/100 (${lead.tier}).\nRisk score: ${summary.riskScore}/100 (${severityLabel(summary.severity)}). Clauses: ${summary.clauseCount}.\nVerdict: ${summary.verdict}`,
				lead_type: 'lead_magnet_clausescan',
				lead_score: lead.points,
				lead_tier: lead.tier,
				lead_source: leadSource
			});
		} catch (err) {
			console.warn('ClauseScan lead email failed (non-blocking):', err);
			leadError = true;
		}

		// Start Paystack payment.
		paying = true;
		const reference = `${REFERENCE_PREFIX}${crypto.randomUUID()}`;
		try {
			localStorage.setItem('rydertech_clausescan_reference', reference);
			const res = await fetch('/api/paystack/clausescan/initialize', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email, reference })
			});
			const j = await res.json();
			if (!res.ok || !j.authorization_url) {
				paying = false;
				payError = j.error ?? 'Could not start payment. Try again.';
				return;
			}
			window.location.href = j.authorization_url;
		} catch {
			paying = false;
			payError = 'Network error starting payment. Check your connection.';
		}
	}
</script>

<SEOMeta
	data={{
		title: 'ClauseScan - Free AI Contract Risk Review | RyderTech',
		description:
			'Paste a contract and get an instant AI risk score, the worst clauses flagged in plain English, and a full report with redline wording. ₦2,500 one-time. No signup to scan.',
		canonical: 'https://www.rydertech.ng/labs/clausescan'
	}}
/>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="brand scan">
	<header class="hero">
		<div class="wrap">
			<nav class="bar" aria-label="RyderTech">
				<a class="logo" href="/">RYDER<span>TECH</span></a>
				<a href="/labs">All tools</a>
				<a href="/services">Services</a>
				<a class="wide" href="/blog">Blog</a>
				<a href="/contact">Contact</a>
			</nav>
			<div class="top">
				<div>
					<h1>
						<span class="row"><span style="--d: 0">Don't sign what</span></span>
						<span class="row"><span style="--d: 1">you haven't read.</span></span>
					</h1>
					<p class="lead">
						Paste a contract and ClauseScan flags the risky clauses in plain English, free. Unlock the
						full report for ₦{CLAUSESCAN_PRICE_NGN.toLocaleString()} to get redline wording for problem
						clauses.
					</p>
				</div>
				<figure class="specimen">
					<figcaption>An example of the kind of clause to look for</figcaption>
					<p>
						<b>14.2 Termination.</b> The Company may end this agreement
						<mark>at any time, for any reason, without notice</mark>. The Supplier may end it
						<mark style="--d: 1">only with ninety days' written notice</mark>.
					</p>
					<p class="margin-note">One side can walk out today. The other waits three months.</p>
				</figure>
			</div>
		</div>
	</header>

	<div class="wrap board">
		<form
			class="sheet"
			class:reading={scanning}
			aria-labelledby="sheet-h"
			onsubmit={(e) => {
				e.preventDefault();
				runScan();
			}}
		>
			<div class="head">
				<h2 id="sheet-h">Your contract</h2>
				<label class="type">
					Contract type
					<select bind:value={contractType}>
						{#each TYPES as t (t.value)}
							<option value={t.value}>{t.label}</option>
						{/each}
					</select>
				</label>
			</div>
			<label class="sr" for="contract">Contract text</label>
			<div class="paper">
				<textarea
					id="contract"
					bind:value={text}
					aria-describedby="sheet-note"
					placeholder="Paste the contract text here (vendor agreement, job offer, lease, NDA and so on)"
				></textarea>
			</div>
			<div class="tools">
				<label class="upload">
					Upload a .txt file
					<input class="sr" type="file" accept=".txt,text/plain" onchange={handleFile} />
				</label>
				<span class="muted">{text.length.toLocaleString()} characters</span>
			</div>
			{#if text.length > READ_LIMIT}
				<p class="error" role="status">
					Only the first {READ_LIMIT.toLocaleString()} characters are read. Scan the rest separately.
				</p>
			{/if}
			{#if error}
				<p class="error" role="alert">{error}</p>
			{/if}
			<button type="submit" class="pill fill go" disabled={scanning}>
				{scanning ? 'Reading your contract…' : 'Scan contract (free)'}
			</button>
			<p class="muted note" id="sheet-note">
				When you scan, the text goes to our server and on to Google's Gemini AI to be analysed. PDF
				upload is not supported, so copy the text in. This is an automated review, not legal advice.
			</p>
		</form>

		<div class="side" id="result">
			<section class="panel" aria-labelledby="result-h" aria-live="polite">
				{#if !summary}
					<h2 id="result-h">What comes back</h2>
					<ul class="expect">
						<li>A contract risk score out of 100</li>
						<li>Up to three of the riskiest clauses, each explained in plain English</li>
						<li>A short verdict</li>
					</ul>
					<p class="muted">Free to scan, with no signup.</p>
				{:else}
					<h2 id="result-h">Contract risk score</h2>
					<p class="big {summary.severity}">{summary.riskScore}<small>/100</small></p>
					<p class="stamp {summary.severity}">{severityLabel(summary.severity)} risk</p>
					<p class="verdict">{summary.verdict}</p>

					<h3>Top risks (free preview)</h3>
					<ol class="clauses">
						{#each summary.topRisks as risk}
							<li class={risk.severity}>
								<p><mark>{risk.clause}</mark></p>
								<span class="tag">{severityLabel(risk.severity as typeof summary.severity)}</span>
								<p class="why">{risk.explanation}</p>
							</li>
						{/each}
					</ol>
					{#if summary.clauseCount > summary.topRisks.length}
						<p class="muted">+{summary.clauseCount - summary.topRisks.length} more clauses in the full report.</p>
					{/if}
					<p class="muted note">Written by AI. It can miss things or get them wrong, and it is not legal advice.</p>
				{/if}
			</section>

			{#if summary}
				<section class="panel next" aria-labelledby="talk-h">
					<h2 id="talk-h">Want to talk it through?</h2>
					<p>Tell us how contracts reach your business and we can talk about automating the intake.</p>
					<div class="ctas">
						<a class="pill fill" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
						<a class="pill outline" href="/contact?tool=clausescan">Send an enquiry</a>
					</div>
					<a class="text" href="/services/ai">Or have RyderTech automate your contract intake →</a>
				</section>

				<section class="panel" aria-labelledby="full-h">
					<h2 id="full-h">Get the full report</h2>
					<p class="pitch">
						A longer review, worst clauses first, with plain-English explanations and
						<strong>redline wording</strong> to take into negotiations. One-time ₦{CLAUSESCAN_PRICE_NGN.toLocaleString()}.
					</p>
					<form
						novalidate
						onsubmit={(e) => {
							e.preventDefault();
							captureLeadAndPay();
						}}
					>
						<label class="field">
							Email
							<input type="email" bind:value={email} placeholder="you@company.com" autocomplete="email" />
						</label>
						<p class="muted note">
							Continuing sends RyderTech your email, score and verdict, and saves the contract text in this
							browser so the report can be made after payment.
						</p>
						{#if leadError}
							<p class="error" role="alert">
								Your details did not reach us.
								<a href={whatsapp} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
							</p>
						{/if}
						{#if payError}
							<p class="error" role="alert">
								{payError}
								<a href={whatsapp} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
							</p>
						{/if}
						<button type="submit" class="pill fill go" disabled={paying}>
							{paying ? 'Opening Paystack…' : `Unlock full report - ₦${CLAUSESCAN_PRICE_NGN.toLocaleString()}`}
						</button>
					</form>
					<button type="button" class="pill outline go" onclick={getReport}>Get shareable risk report</button>
				</section>
			{/if}
		</div>
	</div>

	<section class="wrap pad">
		<h2 class="mega" use:reveal>Read these three first</h2>
		<p class="sub">Worth checking in any contract, whether or not you scan it.</p>
		<ul class="checks">
			<li><b>Termination</b> Who can end it, on how much notice, and is it the same for both sides?</li>
			<li><b>Liability and indemnity</b> What could you be made to pay for, and is there an upper limit?</li>
			<li><b>Ownership</b> Who owns the work, including what you made before you signed?</li>
		</ul>
	</section>

	<section class="closer">
		<div class="wrap">
			<h2 use:reveal>Too many contracts to read?</h2>
			<p>Talk to RyderTech about automating how your business takes in and checks them.</p>
			<div class="ctas">
				<a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
				<a class="pill ghost" href="/contact?tool=clausescan">Contact RyderTech</a>
			</div>
		</div>
	</section>
</div>

<style>
	.scan .hero { padding-block: 28px 140px; }
	.bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
	.bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
	.logo { margin-right: auto; font-weight: 800; font-size: 22px; }
	.logo span { color: #d4af37; }
	.top { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 48px; align-items: center; }
	.scan h1 { font-size: clamp(min(44px, 11vw), 6vw, 84px); }
	.scan .hero .lead { margin-top: 20px; }

	/* The example page: highlighter strokes draw over the lines that matter. */
	.specimen { margin: 0; padding: 28px; border-radius: 6px; background: #fff; color: #0e1533; transform: rotate(1.5deg); box-shadow: 0 30px 60px rgb(0 0 0 / 0.3); }
	figcaption { margin-bottom: 14px; font-size: 14px; color: #4a5275; }
	.specimen p { margin: 0; font-family: Georgia, 'Times New Roman', serif; font-size: 18px; line-height: 1.9; }
	mark {
		background: linear-gradient(#ffe45c, #ffe45c) left / 100% 100% no-repeat; color: inherit;
		box-decoration-break: clone; -webkit-box-decoration-break: clone;
		animation: stroke 0.8s ease-out calc(0.9s + var(--d, 0) * 0.7s) both;
	}
	.specimen .margin-note { margin-top: 16px; padding-left: 14px; border-left: 4px solid #a3200d; color: #a3200d; font-family: inherit; font-size: 16px; font-weight: 700; line-height: 1.5; }

	.board { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 24px; align-items: start; margin-top: -88px; }
	.sheet, .panel { padding: 32px; border-radius: 24px; background: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.16); }
	.sheet { border-radius: 8px; }
	.side { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; scroll-margin-top: 16px; }
	.sheet h2, .panel h2 { margin: 0; font-size: 28px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }
	h3 { margin: 24px 0 0; font-size: 20px; }
	.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 12px; }
	.type, .field { display: block; font-weight: 600; }
	select, .field input {
		display: block; box-sizing: border-box; max-width: 100%; margin-top: 6px; padding: 10px 12px;
		border: 2px solid #c3caf0; border-radius: 12px; background: #fff; color: #0e1533; font: inherit; font-size: 16px;
	}
	.field { margin-top: 18px; }
	.field input { width: 100%; }

	.paper { position: relative; margin-top: 18px; overflow: hidden; border: 2px solid #c3caf0; border-radius: 6px; }
	textarea {
		display: block; box-sizing: border-box; width: 100%; min-height: 420px; padding: 0 16px 0 52px; resize: vertical;
		border: 0; color: #0e1533; font: 16px/32px Georgia, 'Times New Roman', serif;
		background:
			linear-gradient(90deg, transparent 38px, #e8a39a 38px, #e8a39a 40px, transparent 40px),
			repeating-linear-gradient(transparent, transparent 31px, #e3e6f3 31px, #e3e6f3 32px);
		background-attachment: local;
	}
	/* A highlighter travels down the page while the scan runs. */
	.reading .paper::after {
		content: ''; position: absolute; inset: 0 0 auto; height: 32px; background: rgb(255 228 92 / 0.55);
		mix-blend-mode: multiply; pointer-events: none; animation: read 2.4s linear infinite;
	}
	.tools { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-top: 12px; }
	.upload { padding: 8px 16px; border: 2px solid #c3caf0; border-radius: 999px; font-weight: 700; cursor: pointer; }
	.upload:focus-within { outline: 3px solid #35c6e8; outline-offset: 3px; }
	button.pill { font: inherit; font-weight: 700; cursor: pointer; }
	button.go { width: 100%; margin-top: 18px; }
	button:disabled { opacity: 0.6; cursor: wait; }
	.outline { border-color: #12206b; background: #fff; color: #12206b; }
	.muted { color: #4a5275; }
	.note { margin: 10px 0 0; font-size: 14px; }
	.pitch { margin-top: 10px; }
	.error { margin: 14px 0 0; color: #a3200d; font-weight: 600; overflow-wrap: anywhere; }
	.error a, .text { text-decoration: underline; text-underline-offset: 4px; }
	.text { display: inline-block; margin-top: 16px; }

	.expect { margin-block: 16px !important; }
	.expect li { padding-block: 12px; border-top: 1px solid #e3e6f3; }
	.big { margin: 8px 0 0; font-family: 'Bricolage Grotesque', 'Display Fallback', sans-serif; font-size: clamp(80px, 9vw, 120px); font-weight: 800; font-stretch: 80%; line-height: 1; }
	.big small { font-size: 28px; color: #4a5275; }
	.big.high, .big.critical { color: #a3200d; }
	.stamp { display: inline-block; margin: 8px 0 0; padding: 4px 14px; border: 3px double currentColor; border-radius: 6px; font-weight: 700; font-size: 18px; transform: rotate(-3deg); }
	.stamp.low { color: #17663a; }
	.stamp.moderate { color: #7a5200; }
	.stamp.high, .stamp.critical { color: #a3200d; }
	.verdict { margin-top: 14px; font-size: 18px; overflow-wrap: anywhere; }
	.clauses { counter-reset: c; margin-block: 8px 12px !important; }
	.clauses li { counter-increment: c; position: relative; padding: 16px 0 16px 40px; border-top: 1px solid #e3e6f3; overflow-wrap: anywhere; }
	.clauses li::before { content: counter(c) '.'; position: absolute; left: 4px; font-family: Georgia, serif; font-weight: 700; }
	.clauses p { margin: 0; font-weight: 700; }
	.clauses .why { margin-top: 8px; font-weight: 400; }
	.clauses li.high mark, .clauses li.critical mark { background-image: linear-gradient(#ffc9c0, #ffc9c0); }
	.clauses li.low mark { background-image: linear-gradient(#c9efd6, #c9efd6); }
	.tag { font-size: 14px; font-weight: 700; color: #4a5275; }
	.next { background: #e2f7fc; }
	.next p { margin-block: 10px 18px; }

	.scan .mega { font-size: clamp(44px, 5.4vw, 76px); }
	.checks { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
	.checks li { padding-top: 16px; border-top: 3px solid #12206b; font-size: 18px; }
	.checks b { display: block; margin-bottom: 6px; font-size: 22px; }
	.scan .closer .ghost { background: transparent; }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

	@keyframes stroke {
		from { background-size: 0 100%; }
	}
	@keyframes read {
		from { transform: translateY(-32px); }
		to { transform: translateY(440px); }
	}
	@media (prefers-reduced-motion: reduce) {
		mark, .reading .paper::after { animation: none !important; }
	}
	@media (max-width: 900px) {
		.top, .board, .checks { grid-template-columns: minmax(0, 1fr); }
	}
	@media (max-width: 640px) {
		.bar { gap: 14px; font-size: 14px; margin-bottom: 40px; }
		.bar .wide { display: none; }
		.logo { font-size: 18px; }
		.sheet, .panel { padding: 20px; }
		textarea { min-height: 320px; padding-right: 10px; }
		.scan .pill { text-align: center; }
	}
</style>
