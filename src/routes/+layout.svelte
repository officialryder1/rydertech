<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { captureAttribution } from '$lib/attribution';

	let { children } = $props();

	// Persist campaign params (utm_*, gclid, fbclid) the moment they appear,
	// so leads stay attributable after in-site navigation strips the query
	// string. Runs on load and after any navigation that carries params.
	onMount(() => {
		captureAttribution(new URLSearchParams(window.location.search), window.location.pathname);
	});
	afterNavigate(() => {
		captureAttribution(new URLSearchParams(window.location.search), window.location.pathname);
	});
</script>

{@render children()}
