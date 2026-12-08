/* Canli Netlify sitesini tarayip yerel kopyada bulunmayan dosyalari raporlar. */
const fs = require('fs');
const path = require('path');

const BASE = 'https://akillikariyer.netlify.app';
const LOCAL = 'C:/Users/User/Documents/Varsayılan Proje/akilli-kariyer/netlify-src';
const seen = new Map();
const queue = ['/'];
const MAX = 400;

function localPathFor(u) {
  let p = decodeURIComponent(u.split('?')[0].split('#')[0]).replace(/^\/+/, '');
  if (!p) p = 'index.html';
  else if (p.endsWith('/')) p += 'index.html';
  const candidates = [p, p + '.html', p + '/index.html'];
  for (const c of candidates) {
    if (fs.existsSync(path.join(LOCAL, c))) return c;
  }
  return null;
}

function linksFrom(html, current) {
  const out = [];
  const re = /(?:href|src|action|poster|data-src)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html))) {
    const raw = m[1].trim();
    if (!raw || /^(?:https?:|mailto:|tel:|javascript:|#|data:)/i.test(raw)) continue;
    let u;
    try { u = new URL(raw, BASE + current); } catch (_) { continue; }
    if (u.origin !== BASE) continue;
    out.push(u.pathname + u.search);
  }
  return out;
}

(async () => {
  let count = 0;
  while (queue.length && count < MAX) {
    const u = queue.shift();
    if (seen.has(u)) continue;
    seen.set(u, null);
    count++;
    try {
      const r = await fetch(BASE + u, { redirect: 'manual' });
      seen.set(u, r.status);
      if (r.status >= 300 && r.status < 400) continue;
      const ct = r.headers.get('content-type') || '';
      if (ct.includes('text/html')) {
        const html = await r.text();
        for (const next of linksFrom(html, u)) if (!seen.has(next)) queue.push(next);
      }
    } catch (_) { seen.set(u, 'ERR'); }
  }
  const missing = [];
  for (const [u, status] of seen) {
    if (status !== 200) continue;
    if (!localPathFor(u)) missing.push(u);
  }
  console.log('checked', seen.size, 'URLs');
  console.log('missing locally:', missing.length);
  console.log(missing.slice(0, 200).join('\n'));
})();
