import { test } from 'node:test';
import assert from 'node:assert/strict';
import { topicOf } from './topics.ts';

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
