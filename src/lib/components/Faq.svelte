<script lang="ts">
	// Visible questions and answers, plus the matching FAQPage data search and AI engines read.
	let { title, items }: { title: string; items: [question: string, answer: string][] } = $props();

	const ld = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'FAQPage',
			mainEntity: items.map(([name, text]) => ({
				'@type': 'Question',
				name,
				acceptedAnswer: { '@type': 'Answer', text }
			}))
		}).replace(/</g, '\\u003c')
	);
</script>

<svelte:head>
	{@html `<script type="application/ld+json">${ld}</script>`}
</svelte:head>

<section class="wrap pad faq">
	<h2 class="mega">{title}</h2>
	{#each items as [question, answer] (question)}
		<details>
			<summary><h3>{question}</h3></summary>
			<p>{answer}</p>
		</details>
	{/each}
</section>

<style>
	details {
		max-width: 70ch;
		border-bottom: 1px solid currentColor;
	}
	summary {
		cursor: pointer;
		padding: 18px 0;
	}
	summary h3 {
		display: inline;
		margin: 0;
		font-size: 19px;
	}
	p {
		margin: 0 0 20px;
		line-height: 1.65;
	}
</style>
