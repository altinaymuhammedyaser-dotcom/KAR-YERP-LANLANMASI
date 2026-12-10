/* Netlify ve Cloudflare sürümlerini dosya/bağlantı/metin bakımından karşılaştırır. */
const fs = require('fs');
const path = require('path');

const ROOT = 'C:/Users/User/Documents/Varsayılan Proje/akilli-kariyer/netlify-src';
const N = 'https://akillikariyer.netlify.app';
const C = 'https://akillikariyer.akilli-kariyer-giris.workers.dev';
const CB = '?cmp=20261210';

const htmlFiles = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (!['.netlify', '.git', '.wrangler'].includes(e.name)) walk(p);
    } else if (e.name.endsWith('.html') && !e.name.startsWith('_')) {
      let rel = path.relative(ROOT, p).replace(/\\/g, '/');
      if (rel === 'index.html') rel = '';
      else if (rel.endsWith('/index.html')) rel = rel.slice(0, -'/index.html'.length) + '/';
      htmlFiles.push('/' + rel);
    }
  }
})(ROOT);

const allFiles = [];
(function walk2(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (!['.netlify', '.git', '.wrangler'].includes(e.name)) walk2(p);
    } else {
      const rel = path.relative(ROOT, p).replace(/\\/g, '/');
      if (!rel.startsWith('_') && !rel.startsWith('.')) allFiles.push('/' + rel);
    }
  }
})(ROOT);

function hrefs(html) {
  const out = new Set();
  const re = /(?:href|src|action|poster|data-src)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html))) {
    const raw = m[1].trim();
    if (!raw || /^(?:https?:|mailto:|tel:|javascript:|#|data:|blob:)/i.test(raw)) continue;
    try {
      const u = new URL(raw, N);
      out.add(u.pathname);
    } catch (_) {}
  }
  return out;
}

function textLines(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .split('\n')
    .map(x => x.replace(/\s+/g, ' ').trim())
    .filter(x => x.length > 3);
}

(async () => {
  const status = [];
  for (let i = 0; i < allFiles.length; i += 20) {
    await Promise.all(allFiles.slice(i, i + 20).map(async f => {
      const [a, b] = await Promise.all([fetch(N + f + CB, { method: 'HEAD' }), fetch(C + f + CB, { method: 'HEAD' })]);
      if (a.status !== b.status) status.push(`${f} netlify=${a.status} cloudflare=${b.status}`);
    }));
  }
  console.log('FILE STATUS DIFFS:', status.length);
  status.slice(0, 30).forEach(x => console.log(' ', x));

  const nLinks = new Set(), cLinks = new Set();
  const textDiffs = [];
  for (const p of htmlFiles) {
    const [a, b] = await Promise.all([fetch(N + p + CB).then(r => r.text()), fetch(C + p + CB).then(r => r.text())]);
    hrefs(a).forEach(x => nLinks.add(x));
    hrefs(b).forEach(x => cLinks.add(x));
    const nt = new Set(textLines(a)), ct = new Set(textLines(b));
    const onlyN = [...nt].filter(x => !ct.has(x));
    if (onlyN.length) textDiffs.push({ page: p, count: onlyN.length, sample: onlyN.slice(0, 8) });
  }
  const onlyLinks = [...nLinks].filter(x => !cLinks.has(x)).filter(x => !x.includes('.netlify'));
  console.log('\nPAGES CHECKED:', htmlFiles.length);
  console.log('LINKS ONLY ON NETLIFY:', onlyLinks.length);
  onlyLinks.slice(0, 40).forEach(x => console.log(' ', x));
  console.log('\nPAGES WITH NETLIFY-ONLY TEXT:', textDiffs.length);
  textDiffs.slice(0, 15).forEach(d => console.log(' ', d.page, '(' + d.count + ')', JSON.stringify(d.sample).slice(0, 300)));
})();
