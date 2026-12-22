// Shows hotels on Google Maps. They arrive in the link itself; the text comes from outside, so it is only ever set as text.
(() => {
  const $ = (id) => document.getElementById(id), str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const el = (tag, set, ...kids) => { const e = Object.assign(document.createElement(tag), set); e.append(...kids.filter(Boolean)); return e; };
  async function open(hash) {
    const [code, pick] = hash.replace(/^#/, '').split('.'), raw = atob(code.replace(/-/g, '+').replace(/_/g, '/')); if (!raw) throw new Error('empty');
    const d = JSON.parse(await new Response(new Blob([Uint8Array.from(raw, (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
    return { to: str(d.to, 80), accent: /^#[0-9a-f]{6}$/i.test(d.a) ? d.a : '#1746d1', pick: Number(pick) || 0,
      hotels: (Array.isArray(d.h) ? d.h : []).slice(0, 60).map((h) => ({ name: str(h[0], 120), area: str(h[1], 160), lat: Number(h[2]), lng: Number(h[3]), note: str(h[4], 160) })).filter((h) => h.name && Math.abs(h.lat) <= 90 && Math.abs(h.lng) <= 180) };
  }
  function draw(t) {
    if (!t.hotels.length) throw new Error('empty');
    document.documentElement.style.setProperty('--accent', t.accent); $('to').textContent = document.title = 'המלונות במפה' + (t.to ? ': ' + t.to : '');
    // The pin is the exact point from the hotel source, so a hotel with a common name cannot land elsewhere.
    const show = (i) => {
      const h = t.hotels[i], frame = el('iframe', { src: `https://www.google.com/maps?q=${h.lat},${h.lng}&z=15&hl=iw&output=embed`, title: 'מפה: ' + h.name, allowFullscreen: true });
      $('map').replaceChildren(frame); [...$('list').children].forEach((x, n) => { x.className = n === i ? 'on' : ''; x.firstChild.setAttribute('aria-pressed', n === i); });
    };
    $('list').replaceChildren(...t.hotels.map((h, i) => { const b = el('button', { type: 'button', textContent: h.name }); b.onclick = () => show(i);
      return el('div', {}, b, h.note && el('p', { textContent: h.note }), h.area && el('p', { textContent: h.area }), el('a', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([h.name, h.area].filter(Boolean).join(', ')), target: '_blank', rel: 'noopener', textContent: 'פתיחה ב-Google Maps' })); }));
    const first = Math.min(Math.max(0, t.pick), t.hotels.length - 1); show(first); $('list').children[first].scrollIntoView({ block: 'nearest' });
  }
  const start = () => open(location.hash).then(draw).catch(() => { $('list').replaceChildren(el('p', { textContent: 'הקישור לא מכיל מלונות. צריך לפתוח את העמוד מהקישור שבמסך המלונות באפליקציה.' })); $('map').replaceChildren(); });
  addEventListener('hashchange', start); start();
})();
