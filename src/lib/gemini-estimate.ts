import { GoogleGenerativeAI } from '@google/generative-ai';
import { GOOGLE_GEMINI_API_KEY } from '$env/static/private';

// SERVER-ONLY module: must only be imported from +server.ts / *.server.ts files.
// Never import this from a +page.svelte (Vercel build fails on $env/static/private in client bundle).

const MODEL = 'gemini-3-flash-preview';

export interface EstimateInput {
	projectType: string;
	projectLabel: string;
	pageCount: string;
	features: string[];
	hasDesigns: string;
	timeline: string;
	budget: string;
	rangeMinUSD: number;
	rangeMaxUSD: number;
	exchangeRate: number;
}

export interface BuildPlanLineItem {
	item: string;
	detail: string;
	costUSD: number;
}

export interface BuildPlan {
	summary: string;
	lineItems: BuildPlanLineItem[];
	timelineWeeks: { min: number; max: number };
	priorities: string[];
	risks: string[];
	savings: string[];
	aiOpportunities: string[];
	rangeMinUSD: number;
	rangeMaxUSD: number;
}

function extractJson(text: string): unknown {
	const block = text.match(/```json\n?([\s\S]*?)\n?```/);
	const raw = block ? block[1] : text.match(/\{[\s\S]*\}/)?.[0] ?? text;
	return JSON.parse(raw);
}

function sanitize(plan: Partial<BuildPlan>, fallback: { min: number; max: number }): BuildPlan {
	const arr = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
	const rMin = Number.isFinite(plan.rangeMinUSD) ? Number(plan.rangeMinUSD) : fallback.min;
	const rMax = Number.isFinite(plan.rangeMaxUSD) ? Number(plan.rangeMaxUSD) : fallback.max;
	return {
		rangeMinUSD: Math.max(100, Math.round(Math.min(rMin, rMax))),
		rangeMaxUSD: Math.max(100, Math.round(Math.max(rMin, rMax))),
		summary: typeof plan.summary === 'string' ? plan.summary : '',
		lineItems: Array.isArray(plan.lineItems)
			? plan.lineItems
					.filter((l) => l && typeof l.item === 'string')
					.map((l) => ({
						item: l.item,
						detail: typeof l.detail === 'string' ? l.detail : '',
						costUSD: Number.isFinite(l.costUSD) ? Number(l.costUSD) : 0
					}))
			: [],
		timelineWeeks: {
			min: Number.isFinite(plan.timelineWeeks?.min) ? Number(plan.timelineWeeks?.min) : 4,
			max: Number.isFinite(plan.timelineWeeks?.max) ? Number(plan.timelineWeeks?.max) : 12
		},
		priorities: arr(plan.priorities),
		risks: arr(plan.risks),
		savings: arr(plan.savings),
		aiOpportunities: arr(plan.aiOpportunities)
	};
}

export async function generateBuildPlan(input: EstimateInput): Promise<BuildPlan> {
	if (!GOOGLE_GEMINI_API_KEY) throw new Error('AI_NOT_CONFIGURED');
	// Lazy init: a missing key must throw HERE (caught by the route -> 503), not at module import.
	const genAI = new GoogleGenerativeAI(GOOGLE_GEMINI_API_KEY);
	const model = genAI.getGenerativeModel({ model: MODEL });

	const prompt = `You are a senior solutions architect at RyderTech, a web, mobile and AI software studio in Abuja, Nigeria.
A prospect just used our free Website Cost Estimator. Turn their answers into a concrete, credible build plan they can act on.

Inputs:
- Project type: ${input.projectLabel} (${input.projectType})
- Pages: ${input.pageCount}
- Selected features: ${input.features.length ? input.features.join(', ') : 'none'}
- Existing designs: ${input.hasDesigns}
- Timeline preference: ${input.timeline}
- Budget band: ${input.budget}
- Deterministic estimate range: $${input.rangeMinUSD} - $${input.rangeMaxUSD} USD (exchange rate 1 USD = N${input.exchangeRate} NGN)

Rules:
- All money in USD. The sum of lineItems must land inside YOUR rangeMinUSD-rangeMaxUSD (within 15%).
- rangeMinUSD / rangeMaxUSD are YOUR OWN estimate for this project in USD. They may differ from the given deterministic range by up to 25% based on real Nigerian market rates and these answers. Always rangeMinUSD < rangeMaxUSD.
- Nigerian market context: payments via Paystack/Flutterwave, WhatsApp Business for customer communication, Vercel/AWS hosting, basic SEO and analytics included, mobile-first responsive design.
- Be specific to these answers, not generic. Short, plain-English strings. Use a hyphen, not an em dash, anywhere in the output.
- Return ONLY valid JSON (no markdown fences) in exactly this shape:
{
  "rangeMinUSD": number,
  "rangeMaxUSD": number,
  "summary": "2-3 sentences: what they are getting and why the cost range is what it is",
  "lineItems": [ { "item": "short name", "detail": "one sentence", "costUSD": number } ],
  "timelineWeeks": { "min": number, "max": number },
  "priorities": ["what to build first and why"],
  "risks": ["scope or budget risks specific to these answers"],
  "savings": ["practical ways to cut cost without killing the outcome"],
  "aiOpportunities": ["where AI (LLM chatbot, workflow automation, computer vision) would add measurable value to this project"]
}
lineItems: 4-7 entries. priorities/risks/savings/aiOpportunities: 2-4 entries each.`;

	const result = await model.generateContent(prompt);
	const text = result.response.text();
	return sanitize(extractJson(text) as Partial<BuildPlan>, { min: input.rangeMinUSD, max: input.rangeMaxUSD });
}
