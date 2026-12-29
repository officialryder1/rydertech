// The Labs tool an article points to, keyed by its `labs_tool` field.
const tools: Record<string, { name: string; desc: string }> = {
	'cost-estimator': { name: 'Website Cost Estimator', desc: 'Get a cost range for your project in a few minutes.' },
	revleak: { name: 'RevLeak Auditor', desc: 'See what a slow website is costing you each month.' },
	'website-rater': { name: 'AI Website Rater', desc: 'Paste your homepage and get feedback in seconds.' },
	'ops-drain': { name: 'Ops Drain Calculator', desc: 'See what manual work costs you in a year.' },
	'event-access-risk': { name: 'Event Access Risk Scanner', desc: 'Check your gate for queues and gatecrash risk.' },
	'gateway-calc': { name: 'Payment Gateway Fee Calculator', desc: 'Compare fees across Nigerian payment gateways.' },
	'gpt-6-checker': { name: 'GPT-6 Readiness Checker', desc: 'Score how ready your business is for AI agents.' },
	'headline-studio': { name: 'Headline Studio', desc: 'Get ten headlines built on proven formulas.' },
	'content-repurposer': { name: 'AI Content Repurposer', desc: 'Turn one article into posts for each platform.' },
	clausescan: { name: 'ClauseScan', desc: 'Check a contract clause for risk before you sign.' },
	'agentic-workflow-cost': { name: 'Agentic Workflow Cost Calculator', desc: 'See what a repeated workflow costs you today.' },
	'property-chatbot': { name: 'Property Chatbot Demo', desc: 'Try the chatbot that captures property leads.' },
	'automation-readiness': { name: 'Automation Readiness Check', desc: 'Find out what you can automate first.' }
};

// Older posts use names that no longer match a page under /labs.
const aliases: Record<string, string> = {
	'ai-website-rater': 'website-rater',
	'automation-audit': 'automation-readiness'
};

export function labsTool(key?: string) {
	const slug = key ? (aliases[key] ?? key) : '';
	return tools[slug] ? { slug, ...tools[slug] } : null;
}
