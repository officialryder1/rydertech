import { json } from '@sveltejs/kit';
import { Resend } from 'resend';
import { z } from 'zod';
import { env } from '$env/dynamic/private';
import { createSupabaseAdminClient } from '$lib/supabase/server';

const schema = z.object({
	from_name: z.string().min(1),
	from_email: z.string().email(),
	company: z.string().optional(),
	budget: z.string().optional(),
	timeline: z.string().optional(),
	message: z.string().min(1),
	lead_type: z.string().optional(),
	lead_score: z.number().optional(),
	lead_tier: z.string().optional(),
	lead_source: z.string().optional()
});

function getResend() {
	return new Resend(env.RESEND_API_KEY);
}

function pickSupabaseTable(leadType?: string): string {
	if (!leadType) return 'contact_submissions';
	if (leadType.startsWith('lead_magnet_')) return 'newsletter_subscriptions';
	if (leadType === 'voice_agent' || leadType === 'ai_widget' || leadType === 'course_interest') return 'newsletter_subscriptions';
	return 'contact_submissions';
}

// Instant welcome email for new newsletter-table subscribers. These are the
// highest-intent leads on the site (they came from the popup or a lead
// magnet), and this is their first touch back from the brand — a plain-text
// feel that reads like it came from a person, not a marketing platform.
function buildWelcomeHtml(): string {
	return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background-color:#f9fafb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;">
    <div style="text-align:center;margin-bottom:28px;">
      <span style="font-size:26px;font-weight:900;letter-spacing:0.02em;">RYDER<span style="color:#D4AF37;">TECH</span></span>
      <div style="font-size:12px;color:#6b7280;margin-top:2px;">Software &amp; AI Studio &middot; Abuja, Nigeria</div>
    </div>

    <h1 style="font-size:22px;margin:0 0 16px;">You're in &#127881;</h1>
    <p style="font-size:15px;line-height:1.6;margin:0 0 16px;">
      Thanks for subscribing. I'm Victor, founder of RyderTech, and this list is
      where I share what we're actually shipping for businesses in Nigeria &mdash;
      no generic AI hype, just working systems and what they cost.
    </p>

    <p style="font-size:15px;line-height:1.6;margin:0 0 8px;"><strong>What lands in your inbox:</strong></p>
    <ul style="font-size:15px;line-height:1.7;margin:0 0 20px;padding-left:20px;">
      <li>Automation &amp; AI playbooks from real client builds (fintech, travel, logistics)</li>
      <li>Case studies with the numbers &mdash; what we built, what it moved</li>
      <li>First access to new free tools in our <a href="https://www.rydertech.ng/labs" style="color:#B8860B;">Labs</a></li>
    </ul>

    <p style="font-size:15px;line-height:1.6;margin:0 0 24px;">
      Meanwhile, two things worth a look: our
      <a href="https://www.rydertech.ng/labs/cost-estimator" style="color:#B8860B;">free project cost estimator</a>
      (get a realistic budget in 2 minutes) and the
      <a href="https://www.rydertech.ng/work" style="color:#B8860B;">work we've shipped</a>.
    </p>

    <p style="font-size:15px;line-height:1.6;margin:0 0 8px;">
      Building something? Just reply to this email &mdash; it comes straight to me,
      and I answer within one business day.
    </p>

    <p style="font-size:15px;margin:0 0 32px;">&mdash; Victor, RyderTech</p>

    <div style="border-top:1px solid #e5e7eb;padding-top:16px;font-size:12px;color:#6b7280;line-height:1.6;">
      RyderTech &middot; <a href="https://www.rydertech.ng" style="color:#6b7280;">www.rydertech.ng</a> &middot; Abuja, Nigeria<br/>
      You're receiving this because you subscribed on rydertech.ng. No longer interested? Reply with &quot;stop&quot; and we won't email again.
    </div>
  </div>
</body>
</html>`;
}

function buildSupabaseRow(data: z.infer<typeof schema>, table: string) {
	const base = {
		email: data.from_email,
		lead_score: data.lead_score ?? null,
		lead_tier: data.lead_tier || null,
		lead_source: data.lead_source || null
	};

	if (table === 'contact_submissions') {
		return {
			...base,
			name: data.from_name,
			company: data.company || null,
			budget: data.budget || null,
			timeline: data.timeline || null,
			message: data.message,
			status: 'new',
			submitted_at: new Date().toISOString()
		};
	}

	// newsletter_subscriptions - only columns that exist
	return {
		...base,
		source: data.lead_type || 'unknown',
		subscribed_at: new Date().toISOString()
	};
}

export async function POST({ request }) {
	try {
		const body = await request.json();
		const data = schema.parse(body);

		const html = `
      <h2>New Lead: ${data.lead_type || 'Contact Form'}</h2>
      <p><strong>Name:</strong> ${data.from_name}</p>
      <p><strong>Email:</strong> ${data.from_email}</p>
      <p><strong>Company:</strong> ${data.company || '-'}</p>
      <p><strong>Budget:</strong> ${data.budget || '-'}</p>
      <p><strong>Timeline:</strong> ${data.timeline || '-'}</p>
      <p><strong>Lead Score:</strong> ${data.lead_score ?? '-'} (${data.lead_tier || '-'})</p>
      <p><strong>Source:</strong> ${data.lead_source || '-'}</p>
      <hr />
      <p><strong>Message:</strong></p>
      <pre>${data.message}</pre>
    `;

		const resend = getResend();
		await resend.emails.send({
			from: 'RyderTech Leads <onboarding@rydertech.ng>',
			to: 'rydertech.ng@gmail.com',
			subject: `New ${data.lead_type?.replace('lead_magnet_', '').replace('_', ' ') || 'Contact'} Lead: ${data.from_name}`,
			html,
			replyTo: data.from_email
		});

		// Server-side Supabase write (service role, bypasses RLS) - guaranteed audit trail
		const table = pickSupabaseTable(data.lead_type);
		let dbError: { table: string; message: string } | null = null;
		try {
			const admin = createSupabaseAdminClient();
			const row = buildSupabaseRow(data, table);
			const { error } = await admin.from(table).insert([row]);
			if (error) {
				console.error('Supabase admin insert failed:', error);
				dbError = { table, message: error.message };
			}
		} catch (dbErr) {
			console.error('Supabase admin client error:', dbErr);
			dbError = { table: 'unknown', message: dbErr instanceof Error ? dbErr.message : String(dbErr) };
		}

		// New newsletter subscribers get an instant welcome email (best-effort:
		// a welcome failure must never fail the lead itself).
		if (table === 'newsletter_subscriptions') {
			try {
				await resend.emails.send({
					from: 'Victor at RyderTech <onboarding@rydertech.ng>',
					to: data.from_email,
					replyTo: 'rydertech.ng@gmail.com',
					subject: "You're in — here's what to expect from RyderTech",
					html: buildWelcomeHtml()
				});
			} catch (welcomeErr) {
				console.error('Welcome email failed:', welcomeErr);
			}
		}

		return json({ success: true, dbError });
	} catch (error) {
		console.error('Email API error:', error);
		return json(
			{ error: error instanceof Error ? error.message : 'Failed to send' },
			{ status: 500 }
		);
	}
}