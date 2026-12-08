const TEMPLATES = {
  ops_drain: {
    3: { 
      subject: 'Worth a 15-minute scoping call?', 
      body: (name) => `Hi ${name},

I'll stop here so I'm not cluttering your inbox. If the numbers from the calculator made you wince, the next step is a 15-minute scoping call — I'll show you what automating your top task actually looks like and what it costs.

Grab a slot: https://rydertech.ng/contact

If the timing's off, just reply "later" and I'll check back next quarter.

— Victor, RyderTech` 
    }
  },
  revleak: {
    3: { 
      subject: 'Worth a 15-minute performance audit?', 
      body: (name) => `Hi ${name},

I'll stop here. If the leak number surprised you, the next step is a 15-minute performance audit — I'll measure your real Core Web Vitals on actual devices and quote the fix.

Book it: https://rydertech.ng/contact

If now's not the time, reply "later" and I'll circle back.

— Victor, RyderTech` 
    }
  },
  event_risk: {
    3: { 
      subject: 'Worth a 15-minute scoping call?', 
      body: (name) => `Hi ${name},

I'll stop here. If your next event needs a gate that doesn't fail in public, the next step is a 15-minute scoping call — I'll map what Veripasshub would look like for your venue.

Book it: https://rydertech.ng/contact

If the season's not right, reply "later" and I'll check back.

— Victor, RyderTech` 
    }
  }
};

const FALLBACK = {
  3: { 
    subject: 'Worth a quick call?', 
    body: (n) => `Hi ${n},

If any of this is on your radar, grab a 15-min scoping call: https://rydertech.ng/contact

— Victor, RyderTech` 
  }
};

const tool = 'website_rater';
const touch = 3;
const name = 'there';

const t = (TEMPLATES[tool] || {})[touch] || FALLBACK[touch];
const email = { subject: t.subject, body: t.body(name) };

console.log(JSON.stringify(email));