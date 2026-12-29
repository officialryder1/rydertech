import { mdsvex } from 'mdsvex';
import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

// The blog page already prints the post title as its <h1>. In the markdown, drop a
// heading that repeats it and push any other `#` down to `##`.
function oneH1() {
	const text = (node) => node.value ?? (node.children ?? []).map(text).join('');
	return (tree, file) => {
		const title = String(file.data?.fm?.title ?? '').toLowerCase();
		tree.children = tree.children.filter((node) => {
			if (node.type !== 'heading' || node.depth !== 1) return true;
			node.depth = 2;
			return !title.startsWith(text(node).trim().toLowerCase());
		});
	};
}

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: [vitePreprocess(), mdsvex({
		layout: {
			blog: './src/lib/components/BlogLayout.svelte'
		},
		remarkPlugins: [oneH1],
		rehypePlugins: []
	})],
	kit: { adapter: adapter({ runtime: 'nodejs22.x' }) },
	extensions: ['.svelte', '.svx']
};

export default config;
