import { test } from 'node:test';
import assert from 'node:assert/strict';
import { related, topicOf } from './topics.ts';

test('post categories land in the right reader topic', () => {
	const cases: [string, string][] = [
		['Case Study', 'case'],
		['AI & ML', 'ai'],
		['AI & Legal Tech', 'ai'],
		['Automation', 'ai'],
		['Artificial Intelligence', 'ai'],
		['Web Performance', 'web'],
		['E-commerce', 'web'],
		['Cybersecurity', 'eng'],
		['Cloud Computing', 'eng'],
		['Busines Growth', 'biz'],
		['Strategy', 'biz'],
		['', 'biz']
	];
	for (const [category, topic] of cases) assert.equal(topicOf(category), topic, category);
});

test('related posts share tags or topic and never include the post itself', () => {
	const posts = [
		{ slug: 'a', category: 'Automation', tags: ['x'] },
		{ slug: 'b', category: 'Strategy', tags: [] },
		{ slug: 'c', category: 'AI & ML', tags: [] },
		{ slug: 'd', category: 'Cloud', tags: ['x'] }
	];
	assert.deepEqual(related(posts, 'a', 2).map((p) => p.slug), ['d', 'c']);
});
