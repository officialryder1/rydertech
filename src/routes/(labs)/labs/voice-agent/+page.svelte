<script lang="ts">
  import { sendLeadEmail } from '$lib/email';
  import { Mic, MicOff, Send, VolumeX } from '@lucide/svelte';
  import { reveal } from '$lib/home/motion';
  import '$lib/styles/brand.css';

  type Msg = { role: 'user' | 'assistant'; content: string };

  // --- Web Speech API types (not in TS DOM lib) ---
  interface SpeechRecognitionResult {
    transcript: string;
    confidence: number;
  }
  interface SpeechRecognitionEvent {
    results: { length: number; [i: number]: { 0: SpeechRecognitionResult; isFinal: boolean } };
  }
  interface SpeechRecognitionErrorEvent {
    error: string;
    message: string;
  }
  interface SpeechRecognitionLike {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    start: () => void;
    stop: () => void;
    onresult: ((e: SpeechRecognitionEvent) => void) | null;
    onerror: ((e: SpeechRecognitionErrorEvent) => void) | null;
    onend: (() => void) | null;
  }

  let messages = $state<Msg[]>([
    {
      role: 'assistant',
      content:
        "Hi! I'm Ryder, RyderTech's AI assistant. Tap the mic and tell me what you're building - or type it. I'll help you find the right solution."
    }
  ]);
  let input = $state('');
  let sending = $state(false);
  let error = $state<string | null>(null);

  // Voice state
  let supported = $state(true);
  let listening = $state(false);
  let speaking = $state(false);
  let interim = $state('');
  let recognition = $state<SpeechRecognitionLike | null>(null);

  // Lead capture state
  let leadMode = $state(false);
  let leadCaptured = $state(false);
  let email = $state('');
  let submittingLead = $state(false);
  let leadError = $state<string | null>(null);

  // --- Init speech recognition (browser-native, free) ---
  $effect(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      supported = false;
      return;
    }
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (e: SpeechRecognitionEvent) => {
      let finalText = '';
      let interimText = '';
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i][0];
        if (e.results[i].isFinal) finalText += r.transcript;
        else interimText += r.transcript;
      }
      if (finalText) {
        input = finalText.trim();
        interim = '';
        // Auto-send once we have a final transcript
        send();
      } else {
        interim = interimText;
      }
    };
    rec.onerror = (e: SpeechRecognitionErrorEvent) => {
      error = `Mic error: ${e.error}. Try typing instead.`;
      listening = false;
    };
    rec.onend = () => {
      listening = false;
    };
    recognition = rec;
    return () => {
      try { rec.stop(); } catch { /* noop */ }
      window.speechSynthesis?.cancel();
    };
  });

  function toggleMic() {
    if (!recognition) return;
    if (listening) {
      recognition.stop();
      listening = false;
    } else {
      error = null;
      interim = '';
      try {
        recognition.start();
        listening = true;
      } catch {
        error = 'Could not start mic. Check browser permissions.';
      }
    }
  }

  function speak(text: string) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.0;
      u.pitch = 1.0;
      u.onstart = () => (speaking = true);
      u.onend = () => (speaking = false);
      u.onerror = () => (speaking = false);
      window.speechSynthesis.speak(u);
    } catch {
      speaking = false;
    }
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    speaking = false;
  }

  async function send() {
    const text = input.trim();
    if (!text || sending) return;
    error = null;
    messages = [...messages, { role: 'user', content: text }];
    input = '';
    interim = '';
    sending = true;
    try {
      const res = await fetch('/api/ai-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages })
      });
      const data = await res.json();
      if (!res.ok) {
        error = data.error || 'Something went wrong.';
      } else {
        messages = [...messages, { role: 'assistant', content: data.reply }];
        speak(data.reply);
        const userTurns = messages.filter((m) => m.role === 'user').length;
        if (userTurns >= 3 && !leadCaptured && !leadMode) {
          leadMode = true;
          const prompt =
            "Want to take this further with the team? Leave your email below to send it to RyderTech.";
          messages = [...messages, { role: 'assistant', content: prompt }];
          speak(prompt);
        }
      }
    } catch {
      error = 'Network error. Please try again or contact us.';
    } finally {
      sending = false;
    }
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  async function submitLead() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      leadError = 'Please enter a valid email.';
      return;
    }
    submittingLead = true;
    leadError = null;
    try {
      // Send the lead via unified helper (Resend primary, EmailJS fallback).
      await sendLeadEmail({
        from_name: 'Voice Agent Lead',
        from_email: email,
        company: '',
        budget: '',
        timeline: '',
        message:
          'New lead captured from the on-site Voice Agent (Ryder). Visitor spoke with the AI assistant about RyderTech services.',
        lead_type: 'voice_agent'
      });
      leadCaptured = true;
      const thanks = "Thanks. " + email + " reached RyderTech. To tell us about your project, use 'Talk to a human'.";
      messages = [...messages, { role: 'assistant', content: thanks }];
      speak(thanks);
    } catch {
      leadError = 'Your email did not reach us. Try again, or use WhatsApp or "Talk to a human".';
    } finally {
      submittingLead = false;
    }
  }

  // Scroll to bottom when messages change
  let listEl = $state<HTMLDivElement>();
  $effect(() => {
    messages.length;
    if (listEl) listEl.scrollTop = listEl.scrollHeight;
  });

  const whatsapp = `https://wa.me/2349033147769?text=${encodeURIComponent('Hello RyderTech, I tried the Ryder voice demo and want to talk about an assistant for my business.')}`;
  const questions = [
    'How much does a website cost?',
    'Can you build a WhatsApp assistant?',
    'I run a clinic. What could AI do for us?'
  ];

  const mode = $derived(listening ? 'listening' : sending ? 'thinking' : speaking ? 'speaking' : 'idle');
  const status = $derived(
    listening
      ? 'Listening. Tap the mic to stop.'
      : sending
        ? 'Ryder is writing a reply.'
        : speaking
          ? 'Ryder is speaking.'
          : supported
            ? 'Tap the mic and ask a question.'
            : 'This browser cannot take voice input. Type your question below.'
  );
  // Bar heights for the voice line, tallest beside the mic. It shows state, not measured audio.
  const bars = [14, 22, 18, 34, 28, 48, 40, 66, 52, 84, 70, 100];

  function ask(question: string) {
    input = question;
    send();
  }
</script>

<svelte:head>
  <title>Voice Agent - Talk to Ryder | RyderTech Labs</title>
  <meta
    name="description"
    content="Speak with Ryder, RyderTech's AI assistant. Tap the mic and talk - it replies aloud. A free voice-enabled AI demo."
  />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://www.rydertech.ng/labs/voice-agent" />
  <meta property="og:title" content="Voice Agent - Talk to Ryder | RyderTech Labs" />
  <meta property="og:description" content="Speak with Ryder, RyderTech's AI assistant. Tap the mic and talk - it replies aloud. A free voice-enabled AI demo." />
  <meta property="og:image" content="https://www.rydertech.ng/og-image.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="https://www.rydertech.ng/labs/voice-agent" />
  <meta name="twitter:title" content="Voice Agent - Talk to Ryder | RyderTech Labs" />
  <meta name="twitter:description" content="Speak with Ryder, RyderTech's AI assistant. Tap the mic and talk - it replies aloud. A free voice-enabled AI demo." />
  <meta name="twitter:image" content="https://www.rydertech.ng/og-image.jpg" />
  <link rel="canonical" href="https://www.rydertech.ng/labs/voice-agent" />
  {@html `<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"Voice Agent - Talk to Ryder","url":"https://www.rydertech.ng/labs/voice-agent","description":"Speak with Ryder, RyderTech's AI assistant. Tap the mic and talk - it replies aloud. A free voice-enabled AI demo.","applicationCategory":"DeveloperApplication","operatingSystem":"Web","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"author":{"@type":"Organization","name":"RyderTech","url":"https://www.rydertech.ng"},"publisher":{"@type":"Organization","name":"RyderTech","url":"https://www.rydertech.ng"}}</script>`}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link
    href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,800&family=Instrument+Sans:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
</svelte:head>

<div class="brand voice">
  <header class="hero">
    <div class="wrap">
      <nav class="bar" aria-label="RyderTech">
        <a class="logo" href="/">RYDER<span>TECH</span></a>
        <a href="/labs">All tools</a>
        <a href="/services">Services</a>
        <a class="wide" href="/blog">Blog</a>
        <a href="/contact">Contact</a>
      </nav>
      <h1>
        <span class="row"><span style="--d: 0">Talk to Ryder.</span></span>
        <span class="row"><span style="--d: 1">Out loud.</span></span>
      </h1>
      <p class="lead">
        Ask about a website, app or AI assistant for your business. Speak or type, and Ryder answers on
        screen and aloud.
      </p>

      <div class="console {mode}">
        <div class="wave" aria-hidden="true">
          {#each bars as h, i}<i style="--h: {h}%; --i: {i}"></i>{/each}
        </div>
        <button
          type="button"
          class="mic"
          aria-label={listening ? 'Stop listening' : 'Start listening'}
          onclick={toggleMic}
          disabled={!supported || (sending && !listening)}
        >
          {#if listening}<MicOff size={40} />{:else}<Mic size={40} />{/if}
        </button>
        <div class="wave right" aria-hidden="true">
          {#each [...bars].reverse() as h, i}<i style="--h: {h}%; --i: {11 - i}"></i>{/each}
        </div>
      </div>
      <p class="status" role="status">{status}</p>
      {#if speaking}
        <button type="button" class="stop" onclick={stopSpeaking}><VolumeX size={16} /> Stop speaking</button>
      {/if}
      <p class="note">
        A live AI demo in your browser, not a phone line. It does not make or answer calls. Voice input
        needs mic permission and works best in Chrome or Edge.
      </p>
    </div>
  </header>

  <div class="wrap board">
    <section class="chat" aria-labelledby="chat-h">
      <h2 id="chat-h">The conversation</h2>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div bind:this={listEl} class="log" role="log" aria-label="Conversation" tabindex="0">
        {#each messages as m}
          <div class="msg" class:user={m.role === 'user'}>
            <span class="sr-only">{m.role === 'user' ? 'You:' : 'Ryder:'}</span>
            <p>{m.content}</p>
          </div>
        {/each}
        {#if listening && interim}
          <div class="msg user interim"><p>{interim}…</p></div>
        {/if}
        {#if sending}
          <div class="msg"><p>Thinking…</p></div>
        {/if}
      </div>

      {#if error}
        <p class="error pad-x" role="alert">
          {error} <a href={whatsapp} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
        </p>
      {/if}

      {#if leadMode && !leadCaptured}
        <form
          class="capture"
          novalidate
          onsubmit={(e) => {
            e.preventDefault();
            if (!submittingLead) submitLead();
          }}
        >
          <label for="lead-email">Your email</label>
          <div class="send">
            <input id="lead-email" type="email" autocomplete="email" placeholder="you@company.com" bind:value={email} />
            <button type="submit" class="pill fill" disabled={submittingLead}>
              {submittingLead ? 'Sending…' : 'Send my email'}
            </button>
          </div>
          <p class="hint">
            This sends your address, not the conversation, and adds it to RyderTech's email list.
          </p>
          {#if leadError}<p class="error" role="alert">{leadError}</p>{/if}
        </form>
      {/if}

      <div class="composer">
        <label for="ask" class="sr-only">Your message to Ryder</label>
        <div class="send">
          <input
            id="ask"
            type="text"
            placeholder={listening ? 'Listening…' : 'Type your question'}
            bind:value={input}
            onkeydown={onKey}
            disabled={listening}
          />
          <button type="button" class="pill fill" onclick={send} disabled={sending || !input.trim()}>
            <Send size={16} aria-hidden="true" /> Send
          </button>
        </div>
      </div>
    </section>

    <aside class="side">
      <section class="card" aria-labelledby="try-h">
        <h2 id="try-h">Try asking</h2>
        <ul>
          {#each questions as q}
            <li><button type="button" onclick={() => ask(q)} disabled={sending || listening}>{q}</button></li>
          {/each}
        </ul>
        <p class="hint">
          Replies come from Google's Gemini model and can be wrong, so confirm prices and scope with us.
          Your browser's speech service turns your voice into text. Leave out private details.
        </p>
      </section>
      <section class="card" aria-labelledby="human-h">
        <h2 id="human-h">Rather speak to a person?</h2>
        <div class="ctas">
          <a class="pill fill" href="/contact?tool=voice-agent">Talk to a human</a>
          <a class="pill outline" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
        </div>
      </section>
    </aside>
  </div>

  <section class="closer">
    <div class="wrap">
      <h2 use:reveal>Want one that answers for you?</h2>
      <p>
        Tell us what your customers keep asking and we will talk through an assistant for your business.
        If you need a website to put it on, websites start at ₦500,000.
      </p>
      <div class="ctas">
        <a class="pill solid" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
        <a class="pill ghost" href="/contact?tool=voice-agent">Contact RyderTech</a>
      </div>
    </div>
  </section>
</div>

<style>
  .voice .hero { padding-block: 28px 130px; }
  .bar { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; font-weight: 600; }
  .bar a:hover { text-decoration: underline; text-underline-offset: 6px; }
  .logo { margin-right: auto; font-weight: 800; font-size: 22px; }
  .logo span { color: #d4af37; }
  .voice h1 { font-size: clamp(min(52px, 13vw), 8vw, 112px); }
  .voice .hero .lead { margin-top: 20px; }

  .console { display: flex; align-items: center; gap: 20px; margin-top: 40px; }
  .wave { display: flex; flex: 1; align-items: center; justify-content: flex-end; gap: clamp(3px, 0.8vw, 10px); min-width: 0; height: 140px; }
  .wave.right { justify-content: flex-start; }
  .wave i { flex: 0 1 14px; height: var(--h); border-radius: 999px; background: #8c9be0; transform: scaleY(0.45); transition: transform 0.4s, background-color 0.4s; }
  .idle .wave i { animation: talk 2.8s ease-in-out calc(var(--i) * -0.2s) infinite alternate; }
  .listening .wave i { background: #35c6e8; animation: talk 0.55s ease-in-out calc(var(--i) * -0.09s) infinite alternate; }
  .speaking .wave i { background: #d4af37; animation: talk 0.8s ease-in-out calc(var(--i) * 0.11s) infinite alternate; }
  .thinking .wave i { animation: talk 1.2s ease-in-out calc(var(--i) * 0.08s) infinite alternate; }
  /* Without motion the state still reads from height and colour. */
  .listening .wave i, .speaking .wave i { transform: scaleY(1); }
  .mic { display: grid; flex: none; place-items: center; width: 112px; height: 112px; border: 0; border-radius: 50%; background: #fff; color: #12206b; cursor: pointer; transition: transform 0.2s cubic-bezier(0.2, 1.8, 0.4, 1); }
  .mic:hover:enabled { transform: scale(1.08); }
  .mic:disabled { opacity: 0.55; cursor: default; }
  .listening .mic { background: #35c6e8; color: #0e1533; box-shadow: 0 0 0 10px rgb(53 198 232 / 0.3); }
  .status { margin: 16px 0 0; text-align: center; font-size: 20px; font-weight: 700; }
  .stop { display: flex; align-items: center; gap: 8px; margin: 10px auto 0; padding: 6px 16px; border: 2px solid #8c9be0; border-radius: 999px; background: transparent; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
  .note { max-width: 62ch; margin: 24px auto 0; text-align: center; font-size: 15px; color: #d9def7; }

  .board { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.7fr); gap: 24px; align-items: start; margin-top: -80px; margin-bottom: 96px; }
  .chat { overflow: hidden; border: 8px solid #0e1533; border-radius: 32px; background: #fff; box-shadow: 0 32px 70px rgb(14 21 51 / 0.3); }
  .chat h2 { margin: 0; padding: 12px 20px 16px; background: #0e1533; color: #fff; font-size: 22px; font-weight: 800; font-stretch: 80%; }
  .log { display: flex; flex-direction: column; gap: 14px; height: min(460px, 60vh); min-height: 300px; padding: 20px; overflow-y: auto; background: #eceefa; }
  .msg { align-self: flex-start; max-width: 85%; padding: 14px 18px; border-radius: 22px 22px 22px 6px; background: #fff; font-size: 17px; overflow-wrap: anywhere; animation: pop 0.35s cubic-bezier(0.2, 1.4, 0.4, 1) both; }
  .msg.user { align-self: flex-end; border-radius: 22px 22px 6px 22px; background: #12206b; color: #fff; }
  .msg.interim { opacity: 0.7; font-style: italic; }
  .msg p { margin: 0; white-space: pre-wrap; }
  .pad-x { margin: 0; padding: 12px 20px 0; }
  .capture { padding: 16px 20px; border-bottom: 2px solid #c3caf0; background: #e2f7fc; }
  .composer { padding: 16px 20px; }
  .send { display: flex; flex-wrap: wrap; gap: 8px; }
  label { display: block; margin-bottom: 6px; font-weight: 600; }
  input { flex: 1 1 180px; box-sizing: border-box; min-width: 0; padding: 12px 14px; border: 2px solid #c3caf0; border-radius: 12px; background: #fff; color: #0e1533; font: inherit; font-size: 18px; }
  button.pill { display: inline-flex; align-items: center; gap: 8px; font: inherit; font-weight: 700; cursor: pointer; }
  button.pill:disabled { opacity: 0.6; cursor: default; }
  .hint { margin: 10px 0 0; font-size: 14px; color: #4a5275; }
  .error { color: #a3200d; font-weight: 600; overflow-wrap: anywhere; }
  .error a { text-decoration: underline; }
  .side { display: grid; gap: 24px; }
  .card { padding: 24px; border-radius: 24px; background: #fff; box-shadow: 0 24px 60px rgb(14 21 51 / 0.16); }
  .card h2 { margin: 0 0 14px; font-size: 26px; font-weight: 800; font-stretch: 80%; line-height: 1.1; }
  .card li { margin-bottom: 8px; }
  .card li button { width: 100%; padding: 12px 16px; border: 2px solid #12206b; border-radius: 16px; background: #fff; color: #12206b; font: inherit; font-weight: 700; text-align: left; cursor: pointer; }
  .card li button:hover:enabled { background: #12206b; color: #fff; }
  .card li button:disabled { opacity: 0.5; cursor: default; }
  .voice .outline { border-color: #12206b; background: #fff; color: #12206b; }
  .voice .ghost { background: transparent; }

  @keyframes talk { from { transform: scaleY(0.25); } to { transform: scaleY(1); } }
  @keyframes pop { from { opacity: 0; transform: translateY(14px) scale(0.9); } }

  @media (max-width: 900px) {
    .board { grid-template-columns: minmax(0, 1fr); }
  }
  @media (max-width: 640px) {
    .bar { gap: 14px; margin-bottom: 40px; font-size: 14px; }
    .bar .wide { display: none; }
    .logo { font-size: 18px; }
    .console { gap: 10px; }
    .wave i:nth-child(-n + 5) { display: none; }
    .wave.right i:nth-child(-n + 5) { display: block; }
    .wave.right i:nth-child(n + 8) { display: none; }
    .mic { width: 92px; height: 92px; }
    .chat { border-width: 5px; border-radius: 24px; }
    .chat h2, .log, .capture, .composer, .pad-x { padding-inline: 12px; }
    .msg { max-width: 92%; }
    .card { padding: 20px; }
  }
</style>
