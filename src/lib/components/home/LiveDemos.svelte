<script lang="ts">
	import { onMount } from 'svelte';
	import { ORDERS, orderSteps, scanTicket, LANES, raceStatus, type Verdict } from '$lib/home/logic';
	import { reducedMotion } from '$lib/home/motion';

	const TABS = [
		{ id: 'order', title: 'Take an order', sub: 'An AI agent on WhatsApp' },
		{ id: 'gate', title: 'Guard a gate', sub: 'QR tickets at an event' },
		{ id: 'race', title: 'Call a race', sub: 'Live results at a meet' }
	] as const;
	let tab = $state<(typeof TABS)[number]['id']>('order');

	let timers: ReturnType<typeof setTimeout>[] = [];
	let frame = 0;
	const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
	function stop() {
		timers.forEach(clearTimeout);
		timers = [];
		cancelAnimationFrame(frame);
	}

	// Order
	let picked = $state(0);
	let step = $state(5);
	let order = $derived(ORDERS[picked]);
	function send(i: number) {
		stop();
		picked = i;
		step = reducedMotion() ? 5 : 0;
		if (step === 0) for (let n = 1; n <= 5; n++) later(n * 650, () => (step = n));
	}

	// Gate
	const TICKETS = [
		{ label: "Scan Ada's ticket", code: 'ada' },
		{ label: "Scan Tunde's ticket", code: 'tunde' },
		{ label: "Scan a screenshot of Ada's ticket", code: 'ada' },
		{ label: 'Scan a home-made ticket', code: 'fake' }
	];
	const VERDICTS: Record<Verdict, [string, string]> = {
		ok: ['Let them in', 'Valid ticket, first scan.'],
		used: ['Already used', "This ticket is inside already. A screenshot doesn't get a second person in."],
		unknown: ['Not on the list', 'No ticket matches this code.']
	};
	let inside = $state<string[]>([]);
	let verdict = $state<Verdict | null>(null);
	let code = $state('ada');
	let scans = $state(0);
	function scan(c: string) {
		const result = scanTicket(inside, c);
		code = c;
		inside = result.inside;
		verdict = result.verdict;
		scans++;
	}
	// A stable fake QR pattern per ticket code.
	const qr = (seed: string) =>
		Array.from({ length: 121 }, (_, i) => ((i * 31 + seed.charCodeAt(i % seed.length) * 7) % 5) < 2);

	// Race
	let phase = $state<'ready' | 'running' | 'done'>('ready');
	let approvals = $state(0);
	let clock = $state(0);
	const SLOWEST = Math.max(...LANES.map((l) => l.time));
	function startRace() {
		stop();
		approvals = 0;
		if (reducedMotion()) {
			clock = SLOWEST;
			phase = 'done';
			return;
		}
		phase = 'running';
		const start = performance.now();
		const tick = (now: number) => {
			// 10.8 race seconds play back in about 3.6 real ones.
			clock = Math.min(SLOWEST, ((now - start) / 1000) * 3);
			if (clock < SLOWEST) frame = requestAnimationFrame(tick);
			else phase = 'done';
		};
		frame = requestAnimationFrame(tick);
	}
	function raceAct() {
		if (phase === 'done' && approvals < 2) approvals++;
		else if (phase === 'done') {
			phase = 'ready';
			approvals = 0;
			clock = 0;
		} else if (phase === 'ready') startRace();
	}
	let raceButton = $derived(
		phase === 'ready'
			? 'Start the race'
			: phase === 'running'
				? 'Running'
				: ['Approve as referee', 'Approve as second official', 'Run it again'][approvals]
	);

	function choose(id: typeof tab) {
		stop();
		tab = id;
		step = 5;
		phase = 'ready';
		approvals = 0;
		clock = 0;
	}

	onMount(() => {
		send(0);
		return stop;
	});
</script>

<div class="bench">
	<div class="tabs" role="group" aria-label="Choose a demo">
		{#each TABS as t (t.id)}
			<button type="button" aria-pressed={tab === t.id} onclick={() => choose(t.id)}>
				<strong>{t.title}</strong>
				<span>{t.sub}</span>
			</button>
		{/each}
	</div>

	{#if tab === 'order'}
		<div class="split panel">
			<div>
				<p class="label">Send a message as a customer</p>
				<div class="messages">
					{#each ORDERS as o, i (o.msg)}
						<button type="button" class="msg" aria-pressed={picked === i} onclick={() => send(i)}>{o.msg}</button>
					{/each}
				</div>
				<div class="replyArea" aria-live="polite">
					{#if step >= 5}
						<p class="reply">{order.reply}</p>
					{:else}
						<p class="typing" aria-label="Replying"><i></i><i></i><i></i></p>
					{/if}
				</div>
			</div>
			<div class="pipeline">
				<p class="label">What the software does</p>
				<ol style="--done: {step / 5}">
					{#each orderSteps(order) as [label, value], i (i)}
						<li class:done={step > i} class:active={step === i} class:held={!order.ok && i >= 2}>
							<span class="dot" aria-hidden="true">
								{#if i === 3 && order.ok && step > i}
									<span class="burst">{#each { length: 8 } as _, k (k)}<b style="--a: {k * 45}deg"></b>{/each}</span>
								{/if}
							</span>
							<span>
								<strong>{label}</strong>
								<em>{step > i ? value : 'Waiting'}</em>
							</span>
						</li>
					{/each}
				</ol>
			</div>
		</div>
	{:else if tab === 'gate'}
		<div class="split panel">
			<div>
				<p class="label">You're on the door. Scan someone.</p>
				<div class="messages">
					{#each TICKETS as t (t.label)}
						<button type="button" class="ticketButton" onclick={() => scan(t.code)}>{t.label}</button>
					{/each}
				</div>
				<p class="count">
					Guests inside: <strong>{inside.length}</strong>
					<button type="button" class="link" onclick={() => ((inside = []), (verdict = null))}>Reset the gate</button>
				</p>
			</div>
			<div class="screen {verdict ?? 'idle'}" aria-live="polite">
				{#key scans}
					<div class="qr" class:scanning={scans > 0} aria-hidden="true">
						{#each qr(code) as on, i (i)}<i class:on></i>{/each}
					</div>
					<div class="stamp" class:hit={scans > 0}>
						<p class="big">{verdict ? VERDICTS[verdict][0] : 'Ready'}</p>
						<p>{verdict ? VERDICTS[verdict][1] : 'Pick a ticket to scan.'}</p>
					</div>
				{/key}
			</div>
		</div>
	{:else}
		<div class="panel">
			<div class="track" class:finished={phase === 'done'}>
				<p class="clock">{clock.toFixed(2)}</p>
				{#each LANES as lane (lane.n)}
					{@const p = Math.min(1, clock / lane.time)}
					<div class="lane" class:winner={phase === 'done' && lane.n === 4}>
						<span class="no">Lane {lane.n}</span>
						<span class="line">
							<span class="runner" class:moving={phase === 'running' && p < 1} style="left: {p * 100}%"></span>
						</span>
						<span class="time">{p === 1 ? lane.time.toFixed(2) : ''}</span>
					</div>
				{/each}
			</div>
			<div class="controls">
				<button type="button" class="primary" disabled={phase === 'running'} onclick={raceAct}>{raceButton}</button>
				<span class="officials" aria-hidden="true">
					<b class:signed={approvals >= 1}>✓</b><b class:signed={approvals >= 2}>✓</b>
				</span>
				<p aria-live="polite">{raceStatus(phase, approvals)}</p>
			</div>
		</div>
	{/if}

	<p class="note">These are simulations with sample data, running in your browser. They show how each system behaves.</p>
</div>

<style>
	.bench {
		background: #fff;
		color: #0e1533;
		border-radius: 24px 24px 0 0;
		padding: clamp(12px, 2vw, 24px) clamp(12px, 2vw, 24px) 40px;
	}
	button {
		font: inherit;
		cursor: pointer;
		color: inherit;
	}
	.label {
		margin: 0 0 12px;
		font-size: 15px;
		font-weight: 700;
	}
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.tabs button {
		flex: 1 1 200px;
		text-align: left;
		border: 0;
		border-radius: 14px;
		padding: 14px 18px;
		background: #f4f5fa;
		transition:
			background 0.25s,
			color 0.25s,
			transform 0.15s;
	}
	.tabs button:active {
		transform: scale(0.98);
	}
	.tabs button[aria-pressed='true'] {
		background: #12206b;
		color: #fff;
	}
	.tabs strong {
		display: block;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-size: 21px;
	}
	.tabs span {
		display: block;
		font-size: 14px;
	}
	.panel {
		margin-top: 28px;
		animation: enter 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.split {
		display: flex;
		flex-wrap: wrap;
		gap: 32px;
	}
	.split > div:first-child {
		flex: 1 1 300px;
		min-width: 0;
	}
	.split > div:last-child {
		flex: 1 1 340px;
		min-width: 0;
	}
	.messages {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.msg,
	.ticketButton {
		text-align: left;
		border: 2px solid #c3c9e4;
		background: #fff;
		padding: 12px 16px;
		transition:
			border-color 0.2s,
			transform 0.2s;
	}
	.msg {
		border-radius: 16px 16px 4px 16px;
	}
	.ticketButton {
		border-radius: 12px;
		font-weight: 600;
		padding: 14px 16px;
	}
	.msg:hover,
	.ticketButton:hover {
		border-color: #12206b;
		transform: translateX(6px);
	}
	.msg[aria-pressed='true'] {
		border-color: #12206b;
		background: #edf0fc;
	}
	.replyArea {
		min-height: 110px;
		margin-top: 16px;
	}
	.reply,
	.typing {
		margin: 0;
		width: fit-content;
		max-width: 90%;
		background: #12206b;
		color: #fff;
		border-radius: 16px 16px 16px 4px;
		padding: 14px 18px;
		animation: popIn 0.4s cubic-bezier(0.2, 1.4, 0.4, 1);
		transform-origin: bottom left;
	}
	.typing {
		display: flex;
		gap: 6px;
		padding: 18px;
	}
	.typing i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #fff;
		animation: blink 0.9s infinite;
	}
	.typing i:nth-child(2) {
		animation-delay: 0.15s;
	}
	.typing i:nth-child(3) {
		animation-delay: 0.3s;
	}
	.pipeline {
		background: #f4f5fa;
		border-radius: 16px;
		padding: 24px;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
		position: relative;
	}
	ol::before,
	ol::after {
		content: '';
		position: absolute;
		left: 6px;
		top: 24px;
		bottom: 40px;
		width: 2px;
		background: #c3c9e4;
	}
	ol::after {
		background: #12206b;
		transform-origin: top;
		transform: scaleY(var(--done));
		transition: transform 0.6s linear;
	}
	li {
		display: flex;
		gap: 16px;
		padding: 12px 0;
		opacity: 0.6;
		transition:
			opacity 0.3s,
			transform 0.3s;
	}
	li.done,
	li.active {
		opacity: 1;
	}
	li.active {
		transform: translateX(8px);
	}
	.dot {
		position: relative;
		z-index: 1;
		flex: none;
		width: 14px;
		height: 14px;
		margin-top: 5px;
		border-radius: 50%;
		background: #c3c9e4;
		transition: background 0.25s;
	}
	li.done .dot {
		background: #12206b;
		animation: popIn 0.35s cubic-bezier(0.2, 1.8, 0.4, 1);
	}
	li.done.held .dot {
		background: #a3221c;
	}
	li.active .dot {
		background: #35c6e8;
		animation: ping 0.65s infinite;
	}
	li strong {
		display: block;
	}
	li em {
		display: block;
		font-style: normal;
		font-size: 15px;
		color: #4a5275;
	}
	.burst b {
		position: absolute;
		left: 3px;
		top: 3px;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #f2b92c;
		animation: burst 0.8s ease-out forwards;
	}
	.count {
		margin: 16px 0 0;
		color: #4a5275;
	}
	.link {
		background: none;
		border: 0;
		text-decoration: underline;
		padding: 10px 12px;
		color: #12206b;
	}
	.screen {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 24px;
		min-height: 320px;
		border-radius: 16px;
		padding: 32px;
		background: #f4f5fa;
		transition: background 0.2s 0.45s;
	}
	.screen.ok {
		background: #f2b92c;
	}
	.screen.used,
	.screen.unknown {
		background: #a3221c;
		color: #fff;
	}
	.qr {
		position: relative;
		overflow: hidden;
		display: grid;
		grid-template-columns: repeat(11, 1fr);
		width: 120px;
		height: 120px;
		padding: 8px;
		background: #fff;
		border-radius: 10px;
	}
	.qr i.on {
		background: #0e1533;
	}
	.qr.scanning::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		height: 4px;
		background: #35c6e8;
		box-shadow: 0 0 16px 6px #35c6e8;
		animation: sweep 0.5s linear both;
	}
	.stamp {
		flex: 1 1 180px;
	}
	.stamp.hit {
		animation: stamp 0.35s 0.45s cubic-bezier(0.2, 1.6, 0.4, 1) both;
	}
	.stamp p {
		margin: 0;
		font-size: 18px;
	}
	.stamp .big {
		margin-bottom: 10px;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(42px, 5vw, 68px);
		line-height: 1;
	}
	.track {
		position: relative;
		overflow: hidden;
		background: #12206b;
		color: #fff;
		border-radius: 16px;
		padding: 16px 24px 20px;
	}
	.track.finished::after {
		content: '';
		position: absolute;
		inset: 0;
		background: #fff;
		pointer-events: none;
		animation: flash 0.6s ease-out forwards;
	}
	.clock {
		margin: 0 0 8px;
		text-align: right;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-size: 44px;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.lane {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 8px 0;
		font-weight: 700;
	}
	.no {
		width: 56px;
		flex: none;
	}
	.line {
		position: relative;
		flex: 1;
		min-width: 0;
		height: 4px;
		margin-right: 14px;
		background: #33479f;
		border-radius: 999px;
	}
	.runner {
		position: absolute;
		top: -7px;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: #fff;
	}
	.runner.moving {
		box-shadow:
			-10px 0 6px -3px rgb(255 255 255 / 0.55),
			-24px 0 10px -5px rgb(255 255 255 / 0.3);
	}
	.winner .runner {
		background: #f2b92c;
		animation: ping 0.8s 3;
	}
	.winner .time {
		color: #f2b92c;
	}
	.time {
		width: 48px;
		flex: none;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 16px;
		margin-top: 16px;
	}
	.controls p {
		margin: 0;
		flex: 1 1 260px;
		font-weight: 600;
	}
	.primary {
		border: 0;
		border-radius: 999px;
		background: #12206b;
		color: #fff;
		font-weight: 700;
		padding: 15px 26px;
	}
	.primary:disabled {
		opacity: 0.6;
		cursor: default;
	}
	.officials {
		display: flex;
		gap: 6px;
	}
	.officials b {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		border: 2px dashed #7a84a3;
		color: transparent;
	}
	.officials b.signed {
		border: 2px solid #f2b92c;
		background: #f2b92c;
		color: #0e1533;
		animation: popIn 0.4s cubic-bezier(0.2, 1.8, 0.4, 1);
	}
	.note {
		margin: 24px 0 0;
		font-size: 14px;
		color: #4a5275;
	}
	@keyframes enter {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}
	@keyframes popIn {
		from {
			transform: scale(0.4);
			opacity: 0;
		}
	}
	@keyframes blink {
		50% {
			opacity: 0.25;
			transform: translateY(-4px);
		}
	}
	@keyframes ping {
		0% {
			box-shadow: 0 0 0 0 rgb(53 198 232 / 0.8);
		}
		100% {
			box-shadow: 0 0 0 12px rgb(53 198 232 / 0);
		}
	}
	@keyframes burst {
		to {
			transform: rotate(var(--a)) translateY(-30px) scale(0);
		}
	}
	@keyframes sweep {
		from {
			top: 0;
		}
		to {
			top: 100%;
			visibility: hidden;
		}
	}
	@keyframes stamp {
		from {
			transform: scale(1.6) rotate(-6deg);
			opacity: 0;
		}
	}
	@keyframes flash {
		from {
			opacity: 0.8;
		}
		to {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bench :global(*),
		.bench :global(*::before),
		.bench :global(*::after) {
			animation: none !important;
			transition: none !important;
		}
		.track.finished::after,
		.qr.scanning::after,
		.burst {
			display: none;
		}
	}
	@media (max-width: 480px) {
		.track {
			padding-inline: 14px;
		}
		.lane {
			gap: 10px;
		}
		.line {
			margin-right: 9px;
		}
		.time {
			width: 40px;
		}
	}
</style>
