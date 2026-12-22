// All the hotels on one OpenStreetMap map, each with its name, price and score. Google's own map can show only one place without a paid key.
self.Pins = (box, hotels, onPick) => {
  const L = self.L; if (!L) return null;
  const map = L.map(box, { zoomSnap: 0.5 }), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
  const pins = hotels.map((h, i) => {
    const e = document.createElement('div'), name = document.createElement('b'); e.className = 'pin'; name.textContent = h.name; e.append(name, [h.price, h.score && 'ציון ' + h.score].filter(Boolean).join(', ') || (h.price ? '' : 'מלון'));
    return L.marker([h.lat, h.lng], { icon: L.divIcon({ className: 'pinbox', html: e, iconSize: [0, 0] }), title: h.name, alt: h.name, riseOnHover: true }).on('click', () => onPick(i)).addTo(map);
  });
  const all = L.latLngBounds(hotels.map((h) => [h.lat, h.lng])), near = () => box.classList.toggle('near', map.getZoom() >= 14);
  map.on('zoomend', near); map.fitBounds(all, { padding: [70, 70], maxZoom: 15, animate: false }); near();
  return { pick(i, move) { pins.forEach((p, n) => { p.getElement().classList.toggle('on', n === i); p.setZIndexOffset(n === i ? 1000 : 0); }); if (move && i >= 0) map.setView(pins[i].getLatLng(), Math.max(map.getZoom(), 14), { animate: !still }); }, close: () => map.remove() };
};
