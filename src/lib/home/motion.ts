import type { Action } from 'svelte/action';

export const reducedMotion = () =>
	typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Adds `pre` then `in` when the element scrolls into view. The hidden state is
 * applied only by script, so server-rendered content is never invisible without it.
 */
export const reveal: Action<HTMLElement> = (node) => {
	if (reducedMotion() || !('IntersectionObserver' in window)) return;
	node.classList.add('pre');
	const io = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			node.classList.add('in');
			io.disconnect();
		},
		{ threshold: 0.2 }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
};

/** Counts a number up the first time it is seen. The markup already holds the final value. */
export const countUp: Action<HTMLElement, number> = (node, target) => {
	if (reducedMotion() || !('IntersectionObserver' in window)) return;
	const suffix = node.textContent?.replace(/^\d+/, '') ?? '';
	let frame = 0;
	const io = new IntersectionObserver(([entry]) => {
		if (!entry.isIntersecting) return;
		io.disconnect();
		const start = performance.now();
		const tick = (now: number) => {
			const t = Math.min(1, (now - start) / 1400);
			node.textContent = Math.round(target * (1 - (1 - t) ** 3)) + suffix;
			if (t < 1) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
	});
	io.observe(node);
	return {
		destroy: () => {
			io.disconnect();
			cancelAnimationFrame(frame);
		}
	};
};
