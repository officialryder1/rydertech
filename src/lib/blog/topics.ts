// Posts carry ~20 free-text categories; readers get five topics.
export const topics = [
	{ id: 'ai', name: 'AI and automation', colour: '#2438b8' },
	{ id: 'web', name: 'Websites and stores', colour: '#0b6b7d' },
	{ id: 'case', name: 'Case studies', colour: '#8a5300' },
	{ id: 'eng', name: 'Engineering', colour: '#5b3ea8' },
	{ id: 'biz', name: 'Running a business', colour: '#a3293d' }
] as const;

export type TopicId = (typeof topics)[number]['id'];

export function topicOf(category = ''): TopicId {
	if (/case/i.test(category)) return 'case';
	if (/\bai\b|automation|intelligence/i.test(category)) return 'ai';
	if (/web|commerce|technology/i.test(category)) return 'web';
	if (/cloud|security|engineering|fintech/i.test(category)) return 'eng';
	return 'biz';
}

type Related = { slug: string; category?: string; tags?: string[] };

/** The closest other posts: shared tags count most, then the same topic. `posts` is newest first. */
export function related<T extends Related>(posts: T[], slug: string, count = 3): T[] {
	const current = posts.find((p) => p.slug === slug);
	const tags = new Set(current?.tags ?? []);
	const score = (p: Related) =>
		(p.tags ?? []).filter((t) => tags.has(t)).length * 2 +
		(topicOf(p.category) === topicOf(current?.category) ? 1 : 0);
	return posts
		.filter((p) => p.slug !== slug)
		.sort((a, b) => score(b) - score(a))
		.slice(0, count);
}
