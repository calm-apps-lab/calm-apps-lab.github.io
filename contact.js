// Feedback form on the app pages: <div id="contact" data-app="gatebeam" data-ph="..."></div> + <script src="../contact.js" defer>.
// Apps not in the stores yet add data-soon="Gatebeam": then "Tell me at launch" comes first (message optional, platform asked).
// It posts to our Cloudflare Worker "calm-forms", which mails it to support; nothing is stored. Colours come from the page's own tokens.
(() => {
  const box = document.getElementById('contact'); if (!box) return;
  const de = (box.closest('[lang]') || document.documentElement).lang.startsWith('de');
  const soon = box.dataset.soon || '';
  const L = de ? {
    kind: 'Worum geht es?', notify: 'Bei Erscheinen melden', kinds: [['question', 'Frage'], ['bug', 'Fehler'], ['idea', 'Idee']], msg: 'Deine Nachricht', opt: '(optional)',
    ph: 'Was ist passiert, oder was wünschst du dir?', phSoon: 'Was soll die App unbedingt können?', plat: 'Für welches Gerät?', plats: ['iPhone', 'Android', 'Beides'],
    email: 'E-Mail für unsere Antwort', emailSoon: 'Deine E-Mail', send: 'Senden', sendSoon: 'Benachrichtigen', sending: 'Wird gesendet…',
    thanks: 'Danke! Wir antworten meistens innerhalb von zwei Werktagen.', thanksSoon: n => `Danke! Wir schreiben dir einmal, sobald ${n} erscheint.`,
    badEmail: 'Bitte prüfe deine E-Mail-Adresse.', noMsg: 'Bitte schreib kurz, worum es geht.', rate: 'Zu viele Versuche, bitte warte kurz.',
    fail: 'Senden hat nicht geklappt. Bitte versuch es noch einmal oder schreib an support@calmappslab.com.',
    note: 'Geht über Cloudflare direkt in unser Postfach, wird nicht auf einem Server gespeichert. Deine Adresse nutzen wir nur für die Antwort oder die eine Nachricht zum Erscheinen. Lieber per Mail?'
  } : {
    kind: 'What is it about?', notify: 'Tell me at launch', kinds: [['question', 'Question'], ['bug', 'Bug'], ['idea', 'Idea']], msg: 'Your message', opt: '(optional)',
    ph: 'What happened, or what would you like?', phSoon: 'What should the app be sure to do?', plat: 'For which device?', plats: ['iPhone', 'Android', 'Both'],
    email: 'Email for our reply', emailSoon: 'Your email', send: 'Send', sendSoon: 'Notify me', sending: 'Sending…',
    thanks: 'Thank you! We usually reply within two working days.', thanksSoon: n => `Thank you! We will write once when ${n} is out.`,
    badEmail: 'Please check your email address.', noMsg: 'Please write a few words about it.', rate: 'Too many tries, please wait a little.',
    fail: 'Could not send. Please try again or write to support@calmappslab.com.',
    note: 'Sent through Cloudflare straight to our inbox, not stored on a server. We use your email only to reply, or for the one message at launch. Prefer email?'
  };
  const css = `.cf{display:grid;gap:12px;background:color-mix(in srgb,var(--ink) 4%,var(--bg));border:1px solid color-mix(in srgb,var(--muted) 30%,transparent);border-radius:18px;padding:18px;margin-top:10px}
.cf label{display:grid;gap:4px;font-size:15px;font-weight:600}.cf input,.cf textarea{font:inherit;font-weight:400;padding:10px 12px;border:1px solid color-mix(in srgb,var(--muted) 40%,transparent);border-radius:12px;background:var(--bg);color:var(--ink);width:100%;box-sizing:border-box}
.cf textarea{min-height:110px;resize:vertical}.cf .kinds{display:flex;flex-wrap:wrap;gap:8px;border:0;padding:0;margin:0}.cf legend{font-size:15px;font-weight:600;padding:0;margin-bottom:6px}
.cf .kinds label{display:inline-flex;align-items:center;gap:6px;font-weight:600;border:1.5px solid color-mix(in srgb,var(--muted) 45%,transparent);border-radius:999px;padding:6px 14px;cursor:pointer}
.cf .kinds input{width:auto;margin:0;accent-color:var(--ink)}.cf .kinds label:has(input:checked){border-color:var(--ink);background:color-mix(in srgb,var(--ink) 8%,transparent)}
.cf .opt{font-weight:400;color:var(--muted)}.cf [hidden]{display:none!important}
.cf .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}.cf button{font:inherit;font-weight:700;justify-self:start;border:0;background:var(--ink);color:var(--bg);border-radius:999px;padding:11px 24px;cursor:pointer}
.cf button:disabled{opacity:.6;cursor:default}.cf .st{margin:0;font-weight:600}.cf .st.ok{color:#1f8a4c}.cf .st.err{color:#c0472b}.cf .fine{margin:0;color:var(--muted);font-size:14px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  const kinds = (soon ? [['notify', L.notify]] : []).concat(L.kinds);
  const chips = (name, list) => list.map(([v, t], i) => `<label><input type="radio" name="${name}" value="${v}"${i ? '' : ' checked'}>${t}</label>`).join('');
  box.innerHTML = `<form class="cf" novalidate>
    <fieldset class="kinds"><legend>${L.kind}</legend>${chips('kind', kinds)}</fieldset>
    <fieldset class="kinds" data-plat hidden><legend>${L.plat}</legend>${chips('plat', L.plats.map(p => [p, p]))}</fieldset>
    <label><span>${L.msg} <span class="opt" data-opt hidden>${L.opt}</span></span><textarea name="message" maxlength="2000"></textarea></label>
    <label><span data-email>${L.email}</span><input type="email" name="email" required autocomplete="email" placeholder="you@example.com"></label>
    <label class="hp" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
    <button type="submit">${L.send}</button>
    <p class="st" role="status" aria-live="polite"></p>
    <p class="fine">${L.note} <a href="mailto:support@calmappslab.com">support@calmappslab.com</a></p></form>`;
  const f = box.querySelector('form'), out = f.querySelector('.st'), t0 = Date.now(), $ = s => f.querySelector(s);
  // "tell me at launch" asks for the device and makes the message optional; the other kinds need a message
  const sync = () => {
    const n = f.elements.kind.value === 'notify';
    $('[data-plat]').hidden = !n; $('[data-opt]').hidden = !n;
    $('textarea').placeholder = n ? L.phSoon : box.dataset.ph || L.ph;
    $('[data-email]').textContent = n ? L.emailSoon : L.email; $('button').textContent = n ? L.sendSoon : L.send;
  };
  f.querySelectorAll('input[name=kind]').forEach(r => r.onchange = sync); sync();
  f.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(f), b = $('button'), kind = fd.get('kind'), n = kind === 'notify';
    const say = (cls, txt) => { out.className = 'st ' + cls; out.textContent = txt; };
    if (!n && !String(fd.get('message') || '').trim()) return say('err', L.noMsg);
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(String(fd.get('email') || '').trim())) return say('err', L.badEmail);
    b.disabled = true; say('', L.sending);
    try {
      const r = await fetch('https://calm-forms.calmappslab.workers.dev', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ app: box.dataset.app, kind, email: fd.get('email'), message: fd.get('message'), answers: n ? { Device: fd.get('plat') } : {}, lang: de ? 'de' : 'en', page: location.pathname, t: t0, website: fd.get('website') }) });
      const j = await r.json().catch(() => ({}));
      if (j.ok) { say('ok', n ? L.thanksSoon(soon) : L.thanks); f.reset(); sync(); }
      else { say('err', j.error === 'email' ? L.badEmail : j.error === 'message' ? L.noMsg : j.error === 'rate' ? L.rate : L.fail); }
    } catch (err) { say('err', L.fail); }
    b.disabled = false;
  };
})();
