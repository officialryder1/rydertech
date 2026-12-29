<script lang="ts">
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { yearlyCost, naira } from '$lib/home/logic';
	import { reducedMotion, reveal } from '$lib/home/motion';

	let hours = $state(20);
	let rate = $state(2000);
	let total = $derived(yearlyCost(hours, rate));
	const shown = new Tween(yearlyCost(20, 2000), { easing: cubicOut });
	$effect(() => {
		shown.set(total, { duration: reducedMotion() ? 0 : 500 });
	});
	const MAX = yearlyCost(100, 10000);
	// Square root keeps small teams visible next to the maximum.
	let height = $derived(Math.sqrt(total / MAX));
</script>

<section class="cost">
	<div class="inputs">
		<h2>What is doing it by hand costing you?</h2>
		<label>
			Hours your team spends on repeat work each week: {hours}
			<input type="range" min="2" max="100" bind:value={hours} />
		</label>
		<label>
			What an hour of their time costs you: {naira(rate)}
			<input type="range" min="500" max="10000" step="500" bind:value={rate} />
		</label>
	</div>
	<div class="result">
		<p class="lead">Every year, that is</p>
		<p class="total">{naira(shown.current)}</p>
		<div class="weeks" use:reveal aria-hidden="true" style="--h: {height}">
			{#each { length: 52 } as _, i (i)}
				<i style="--i: {i}"></i>
			{/each}
		</div>
		<p>Your two numbers times 52 weeks. Software can often take much of this work off your team.</p>
		<a href="/labs/ops-drain">Get the full breakdown</a>
	</div>
</section>

<style>
	.cost {
		max-width: 1200px;
		margin: 0 auto;
		padding: 96px 24px;
		display: flex;
		flex-wrap: wrap;
		gap: 40px 64px;
		align-items: center;
	}
	.cost > div {
		flex: 1 1 380px;
		min-width: 0;
	}
	h2 {
		margin: 0;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-stretch: 85%;
		font-size: clamp(36px, 4.6vw, 60px);
		line-height: 1.02;
	}
	label {
		display: block;
		margin-top: 24px;
		font-weight: 700;
	}
	input {
		display: block;
		width: 100%;
		height: 44px;
		accent-color: #12206b;
	}
	.result {
		background: #f2b92c;
		border-radius: 24px;
		padding: clamp(24px, 4vw, 40px);
	}
	p {
		margin: 0 0 20px;
	}
	.lead {
		margin: 0;
		font-weight: 700;
	}
	.total {
		margin: 4px 0 12px;
		font-family: 'Bricolage Grotesque', sans-serif;
		font-weight: 800;
		font-stretch: 80%;
		font-size: clamp(48px, 7vw, 96px);
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.weeks {
		display: flex;
		align-items: flex-end;
		gap: 2px;
		height: 64px;
		margin-bottom: 20px;
	}
	.weeks i {
		flex: 1;
		height: calc(8px + 56px * var(--h));
		background: #0e1533;
		border-radius: 2px 2px 0 0;
		transform-origin: bottom;
		transition:
			height 0.45s cubic-bezier(0.2, 1.4, 0.4, 1) calc(var(--i) * 6ms),
			transform 0.6s cubic-bezier(0.2, 1.4, 0.4, 1) calc(var(--i) * 14ms);
	}
	.weeks:global(.pre) i {
		transform: scaleY(0);
	}
	.weeks:global(.pre.in) i {
		transform: none;
	}
	a {
		display: inline-block;
		background: #0e1533;
		color: #fff;
		font-weight: 700;
		padding: 14px 22px;
		border-radius: 999px;
	}
	@media (prefers-reduced-motion: reduce) {
		.weeks i {
			transition: none;
		}
	}
</style>
