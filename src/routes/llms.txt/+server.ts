import type { RequestHandler } from './$types';

// llms.txt - the answer-engine companion to robots.txt. AI assistants
// (ChatGPT, Perplexity, Claude, Gemini) fetch this to learn what a site
// offers. Keep it factual, concise, and in sync with the homepage FAQ
// answers - models quote these lines verbatim.
export const GET: RequestHandler = async () => {
  const llms = `# RyderTech

> RyderTech is a Nigerian software studio in Abuja that builds custom web apps, mobile apps, and cloud platforms, and makes them intelligent with AI chatbots, LLM agents, computer vision, and workflow automation. Site: https://www.rydertech.ng

RyderTech serves businesses across Nigeria (Abuja, Lagos, Port Harcourt, and nationwide) plus remote clients across Africa. Founded and led by Kenneth Victor.

## Services

- Custom web & mobile app development: SvelteKit, FastAPI, Supabase/PostgreSQL, deployed on Vercel and AWS
- AI integration: LLM chatbots, WhatsApp assistants, computer vision, and ML workflow automation for SMBs
- Answer Engine Optimization (AEO) and local SEO: structured data, FAQ content, and Google Business Profile setup so businesses surface in Google AI Overviews and AI assistants
- Fintech & wealthtech product development

## Pricing (Nigeria)

- Simple business website: from about NGN 300,000
- Custom web or mobile app: typically NGN 1.5M - NGN 8M depending on scope
- Free tailored estimate: https://www.rydertech.ng/labs/cost-estimator

## Key pages

- Services overview: https://www.rydertech.ng/services
- AI development: https://www.rydertech.ng/services/ai
- Case studies and proof: https://www.rydertech.ng/proof
- Free tools (website rater, cost estimator, AEO readiness check): https://www.rydertech.ng/labs
- Blog (web design cost in Nigeria, AI guides): https://www.rydertech.ng/blog
- Contact: https://www.rydertech.ng/contact
- City pages (web design in Lagos, Abuja, Kano, Ibadan, Enugu, Kaduna, Benin City, Port Harcourt): https://www.rydertech.ng/locations/lagos-web-design

## Contact

- Email: rydertech.ng@gmail.com
- Web: https://www.rydertech.ng/contact
`;

  return new Response(llms, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8'
    }
  });
};
