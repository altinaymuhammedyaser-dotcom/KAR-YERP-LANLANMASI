const fs = require('fs');
const path = require('path');
const root = 'C:/Users/User/Documents/Varsayılan Proje/akilli-kariyer/netlify-src';
const N = 'https://akillikariyer.netlify.app';
const C = 'https://akillikariyer.akilli-kariyer-giris.workers.dev';
const CB = '?cmp=20261210b';

const assets = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (!['.netlify', '.git', '.wrangler'].includes(e.name)) walk(p);
    } else {
      const rel = path.relative(root, p).replace(/\\/g, '/');
      if (/\.(js|css)$/.test(rel) && !rel.startsWith('_') && !rel.startsWith('.')) assets.push('/' + rel);
    }
  }
})(root);

const htmlFiles = [];
(function walk2(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (!['.netlify', '.git', '.wrangler'].includes(e.name)) walk2(p);
    } else if (e.name.endsWith('.html') && !e.name.startsWith('_')) {
      let rel = path.relative(root, p).replace(/\\/g, '/');
      if (rel === 'index.html') rel = '';
      else if (rel.endsWith('/index.html')) rel = rel.slice(0, -'/index.html'.length) + '/';
      htmlFiles.push('/' + rel);
    }
  }
})(root);

const names = (s, re) => new Set([...s.matchAll(re)].map(m => m[1]));

(async () => {
  const jsMissing = [], cssMissing = [], htmlMissing = [];
  for (const f of assets) {
    const [a, b] = await Promise.all([fetch(N + f + CB).then(r => r.text()), fetch(C + f + CB).then(r => r.text())]);
    if (f.endsWith('.js')) {
      const re = /function\s+([A-Za-z_$][\w$]*)\s*\(|window\.([A-Za-z_$][\w$]*)\s*=/g;
      const an = new Set();
      for (const m of a.matchAll(re)) an.add(m[1] || m[2]);
      const bn = new Set();
      for (const m of b.matchAll(re)) bn.add(m[1] || m[2]);
      const miss = [...an].filter(x => !bn.has(x));
      if (miss.length) jsMissing.push({ f, miss: miss.slice(0, 15) });
    } else {
      const re = /\.([A-Za-z][\w-]*)\s*[{,:.\s]/g;
      const an = names(a, re), bn = names(b, re);
      const miss = [...an].filter(x => !bn.has(x));
      if (miss.length) cssMissing.push({ f, miss: miss.slice(0, 15) });
    }
  }
  for (const p of htmlFiles) {
    const [a, b] = await Promise.all([fetch(N + p + CB).then(r => r.text()), fetch(C + p + CB).then(r => r.text())]);
    const re = /\b(?:id|class)\s*=\s*["']([^"']+)["']/g;
    const an = new Set(), bn = new Set();
    for (const m of a.matchAll(re)) m[1].split(/\s+/).forEach(x => x && an.add(x));
    for (const m of b.matchAll(re)) m[1].split(/\s+/).forEach(x => x && bn.add(x));
    const miss = [...an].filter(x => !bn.has(x)).filter(x => !/^ak|netlify|turnstile|cf-/.test(x));
    if (miss.length) htmlMissing.push({ p, miss: miss.slice(0, 12) });
  }
  console.log('ASSETS CHECKED:', assets.length, 'HTML CHECKED:', htmlFiles.length);
  console.log('\nJS NAMES ONLY ON NETLIFY:', jsMissing.length);
  jsMissing.slice(0, 15).forEach(x => console.log(' ', x.f, JSON.stringify(x.miss)));
  console.log('\nCSS CLASSES ONLY ON NETLIFY:', cssMissing.length);
  cssMissing.slice(0, 15).forEach(x => console.log(' ', x.f, JSON.stringify(x.miss)));
  console.log('\nHTML ID/CLASSES ONLY ON NETLIFY:', htmlMissing.length);
  htmlMissing.slice(0, 15).forEach(x => console.log(' ', x.p, JSON.stringify(x.miss)));
})();
