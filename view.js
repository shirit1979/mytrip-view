// Draws the plan that read.js takes from the link.
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, set = {}, ...kids) => { const e = Object.assign(document.createElement(tag), set); e.append(...kids.filter(Boolean)); return e; };
  const away = (href, text) => el('a', { href, target: '_blank', rel: 'noopener', textContent: text });
  const UTM = '?utm_source=mytrip&utm_medium=referral';

  function player(id, name) {
    const f = el('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&hl=he', title: 'סרטון: ' + name, allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' });
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; return f;
  }
  function media(x) {
    if (!x.photo && !x.video) return null;
    const box = el('div', { className: 'pic' }), fig = el('figure', {}, box), note = el('figcaption'); let img;
    if (x.photo) {
      const at = (w) => x.photo.src + '&auto=format&fit=crop&ar=16:9&q=70&w=' + w;
      img = el('img', { srcset: [480, 800, 1200].map((w) => at(w) + ' ' + w + 'w').join(', '), sizes: '(max-width:860px) 92vw, 620px', src: at(800), alt: x.what, loading: 'lazy' });
      img.onerror = () => (x.video ? box.classList.add('bare') : fig.remove());
      note.append('צילום: ', away('https://unsplash.com/@' + x.photo.user + UTM, x.photo.by || x.photo.user), ', ', away('https://unsplash.com/photos/' + x.photo.id + UTM, 'Unsplash'));
    } else img = el('img', { src: 'https://i.ytimg.com/vi/' + x.video + '/hqdefault.jpg', alt: x.what, loading: 'lazy' });
    box.append(img);
    if (x.video) {
      const play = el('button', { type: 'button', className: 'play', textContent: 'הפעלת סרטון' }), link = away('https://www.youtube.com/watch?v=' + x.video, 'הסרטון ב-YouTube');
      play.setAttribute('aria-label', 'הפעלת סרטון: ' + x.what);
      play.onclick = () => { for (const f of document.querySelectorAll('.pic iframe')) { f.parentNode.classList.remove('on'); f.remove(); } box.classList.add('on'); box.append(player(x.video, x.what)); };
      box.append(play); note.append(note.childNodes.length ? '. ' : '', link);
      // A video that no longer exists has a small grey picture in its place. Then there is nothing to play.
      const test = new Image(); test.onload = () => { if (test.naturalWidth <= 120) gone(); }; test.onerror = () => gone();
      const gone = () => { if (!x.photo) return fig.remove(); play.remove(); link.previousSibling?.remove(); link.remove(); };
      test.src = 'https://i.ytimg.com/vi/' + x.video + '/mqdefault.jpg';
    }
    if (note.childNodes.length) fig.append(note);
    return fig;
  }
  function draw(t) {
    document.documentElement.style.setProperty('--accent', t.accent);
    document.title = 'לו״ז: ' + t.to; $('to').textContent = t.to; $('when').textContent = t.when;
    const search = (x) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(x.what.split(/[.,:]/)[0].slice(0, 70) + ' ' + t.to);
    $('nav').replaceChildren(...t.days.map((d, i) => { const b = el('button', { type: 'button' }, el('b', { textContent: 'יום ' + (i + 1) }), ' ' + d.date); b.onclick = () => $('d' + i).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return b; }));
    $('main').replaceChildren(...t.days.map((d, i) => el('section', { id: 'd' + i }, el('h2', {}, el('span', { textContent: 'יום ' + (i + 1) + ', ' + d.date }), d.title),
      ...d.items.map((x) => { const m = media(x); return el('article', { className: m ? '' : 'plain' }, el('p', { className: 'at', textContent: x.at }), el('div', {}, el('h3', { textContent: x.what }), x.how && el('p', { textContent: x.how }), x.place && !x.video && el('p', {}, away(search(x), 'חיפוש סרטונים ב-YouTube'))), m); }))));
    $('foot').textContent = 'התמונות והסרטונים נבחרו בחיפוש אוטומטי לפי שם המקום. לפעמים הם מראים מקום דומה.';
  }
  const start = () => Plan.open(location.hash).then(draw).catch(() => { $('main').replaceChildren(el('p', { textContent: 'הקישור לא מכיל לו״ז. צריך לפתוח את העמוד מהכפתור שבמסך הלו״ז באפליקציה.' })); });
  addEventListener('hashchange', start); start();
})();
