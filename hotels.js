// Shows hotels on Google Maps. They arrive in the link itself; the text comes from outside, so it is only ever set as text.
(() => {
  const $ = (id) => document.getElementById(id), str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const el = (tag, set, ...kids) => { const e = Object.assign(document.createElement(tag), set); e.append(...kids.filter(Boolean)); return e; };
  async function open(hash) {
    const [code, pick] = hash.replace(/^#/, '').split('.'), raw = atob(code.replace(/-/g, '+').replace(/_/g, '/')); if (!raw) throw new Error('empty');
    const d = JSON.parse(await new Response(new Blob([Uint8Array.from(raw, (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
    return { to: str(d.to, 80), accent: /^#[0-9a-f]{6}$/i.test(d.a) ? d.a : '#1746d1', pick: /^\d+$/.test(pick) ? Number(pick) : -1,
      hotels: (Array.isArray(d.h) ? d.h : []).slice(0, 60).map((h) => ({ name: str(h[0], 120), area: str(h[1], 160), lat: Number(h[2]), lng: Number(h[3]), note: str(h[4], 160), price: str(h[5], 40), score: str(h[6], 5) })).filter((h) => h.name && Math.abs(h.lat) <= 90 && Math.abs(h.lng) <= 180) };
  }
  function draw(t) {
    if (!t.hotels.length) throw new Error('empty');
    document.documentElement.style.setProperty('--accent', t.accent); $('to').textContent = document.title = 'המלונות במפה' + (t.to ? ': ' + t.to : '');
    let at = Math.min(t.pick, t.hotels.length - 1), pins = null, mode = at < 0 ? 'all' : 'google';
    const mark = () => { [...$('list').children].forEach((x, n) => { x.className = n === at ? 'on' : ''; x.firstChild.setAttribute('aria-pressed', n === at); }); if (at >= 0) $('list').children[at].scrollIntoView({ block: 'nearest' }); };
    const show = (move) => {
      if (mode === 'all' && !pins) { $('map').replaceChildren(); $('map').className = ''; pins = Pins($('map'), t.hotels, (i) => { at = i; show(false); }); if (!pins) mode = 'google'; }
      if (mode === 'all') pins.pick(at, move);
      else {
        if (pins) { pins.close(); pins = null; } at = Math.max(0, at); const h = t.hotels[at];
        // The exact point from the hotel source, so a hotel with a common name cannot land elsewhere.
        $('map').replaceChildren(el('iframe', { src: `https://www.google.com/maps?q=${h.lat},${h.lng}&z=15&hl=iw&output=embed`, title: 'מפה: ' + h.name, allowFullscreen: true }));
      }
      for (const m of ['all', 'google']) $(m).setAttribute('aria-pressed', m === mode); mark();
    };
    for (const m of ['all', 'google']) $(m).onclick = () => { mode = m; show(true); };
    $('list').replaceChildren(...t.hotels.map((h, i) => { const b = el('button', { type: 'button', textContent: h.name }); b.onclick = () => { at = i; show(true); };
      return el('div', {}, b, h.price && el('p', { className: 'price', textContent: h.price }), h.note && el('p', { textContent: h.note }), h.area && el('p', { textContent: h.area }), el('a', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([h.name, h.area].filter(Boolean).join(', ')), target: '_blank', rel: 'noopener', textContent: 'פתיחה ב-Google Maps' })); }));
    show(true);
  }
  const start = () => open(location.hash).then(draw).catch(() => { $('list').replaceChildren(el('p', { textContent: 'הקישור לא מכיל מלונות. צריך לפתוח את העמוד מהקישור שבמסך המלונות באפליקציה.' })); $('mode').hidden = true; });
  addEventListener('hashchange', start); start();
})();
