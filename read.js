// Shows a plan that arrives in the link itself. The text comes from outside, so it is cleaned here and only ever set as text.
((root) => {
  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  async function open(hash) {
    const raw = atob(String(hash).replace(/^#/, '').replace(/-/g, '+').replace(/_/g, '/'));
    if (!raw) throw new Error('empty');
    const unzip = new Blob([Uint8Array.from(raw, (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return clean(JSON.parse(await new Response(unzip).text()));
  }
  // Keeps only what the page knows how to show: pictures from Unsplash and videos from YouTube.
  function clean(d) {
    const photo = (p) => (Array.isArray(p) && /^photo-[\w-]+\?[\w=&.-]*$/.test(p[0]) && /^[\w-]+$/.test(p[2]) && /^[\w-]+$/.test(p[3]) ? { src: 'https://images.unsplash.com/' + p[0], by: str(p[1], 80), user: p[2], id: p[3] } : null);
    return { to: str(d.to, 80), when: str(d.s, 80), accent: /^#[0-9a-f]{6}$/i.test(d.a) ? d.a : '#1746d1',
      days: (Array.isArray(d.d) ? d.d : []).slice(0, 60).map((x) => ({ title: str(x.t, 80), date: str(x.d, 40), items: (Array.isArray(x.i) ? x.i : []).slice(0, 12).map((i) => ({ at: str(i[0], 5), what: str(i[1], 120), how: str(i[2], 300), photo: photo(i[3]), video: /^[\w-]{11}$/.test(i[4]) ? i[4] : '', place: i[5] === 1 })) })) };
  }
  if (typeof module !== 'undefined') module.exports = { open, clean };
  root.Plan = { open, clean };
})(typeof self !== 'undefined' ? self : this);
