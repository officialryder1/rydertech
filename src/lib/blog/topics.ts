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
