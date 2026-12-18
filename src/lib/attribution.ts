// Client-side marketing attribution.
// Campaign links point deep into the site (labs tools, blog posts), and by the
// time a visitor reaches /contact or subscribes, the utm_* query params are
// long gone. Capture them on landing and keep them in localStorage so every
// lead stays attributable to the channel that produced it.

const STORAGE_KEY = 'rydertech_attribution';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
const CLICK_IDS = ['gclid', 'fbclid'];

export interface Attribution {
	utm_source?: string;
	utm_medium?: string;
	utm_campaign?: string;
	utm_term?: string;
	utm_content?: string;
	gclid?: string;
	fbclid?: string;
	landing_path?: string;
	captured_at?: string;
}

/**
 * Persist any campaign params (utm_*, gclid, fbclid) from the current URL.
 * Latest campaign wins: a new tagged visit overwrites the previous one, but
 * plain in-site navigation (no params present) never wipes an existing capture.
 */
export function captureAttribution(searchParams: URLSearchParams, pathname: string): void {
	if (typeof localStorage === 'undefined') return;

	const captured: Record<string, string> = {
		landing_path: pathname,
		captured_at: new Date().toISOString()
	};

	for (const key of [...UTM_KEYS, ...CLICK_IDS]) {
		const value = searchParams.get(key);
		if (value) captured[key] = value;
	}

	// Only >2 keys means we actually captured campaign data beyond the
	// landing_path/captured_at metadata we always record.
	if (Object.keys(captured).length > 2) {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(captured));
		} catch {
			/* storage full/blocked — attribution is best-effort */
		}
	}
}

export function getStoredAttribution(): Attribution | null {
	if (typeof localStorage === 'undefined') return null;
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? (JSON.parse(raw) as Attribution) : null;
	} catch {
		return null;
	}
}

/**
 * `utm:linkedin|medium:social|campaign:launch|gclid` suffix describing the
 * stored campaign, skipping any key already present in `existing` (so a form
 * that already read the params from its own URL doesn't record them twice).
 */
export function attributionSuffix(existing: string): string {
	const attr = getStoredAttribution();
	if (!attr) return '';

	const parts: string[] = [];
	if (attr.utm_source && !existing.includes(`utm:${attr.utm_source}`)) parts.push(`utm:${attr.utm_source}`);
	if (attr.utm_medium && !existing.includes(`medium:${attr.utm_medium}`)) parts.push(`medium:${attr.utm_medium}`);
	if (attr.utm_campaign && !existing.includes(`campaign:${attr.utm_campaign}`)) parts.push(`campaign:${attr.utm_campaign}`);
	if (attr.utm_term && !existing.includes(`term:${attr.utm_term}`)) parts.push(`term:${attr.utm_term}`);
	if (attr.utm_content && !existing.includes(`content:${attr.utm_content}`)) parts.push(`content:${attr.utm_content}`);
	if (attr.gclid && !existing.includes('gclid')) parts.push('gclid');
	if (attr.fbclid && !existing.includes('fbclid')) parts.push('fbclid');
	return parts.join('|');
}

/** Merge a base lead_source with stored campaign data: `base|utm:x|medium:y` */
export function withAttribution(base: string): string {
	const suffix = attributionSuffix(base);
	return suffix ? `${base}|${suffix}` : base;
}
