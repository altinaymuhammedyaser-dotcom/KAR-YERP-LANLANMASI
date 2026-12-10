const fs = require('fs');
const path = require('path');
const root = 'C:/Users/User/Documents/Varsayılan Proje/akilli-kariyer/netlify-src';
const paths = new Set();
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (!['.netlify', '.git', '.wrangler'].includes(e.name)) walk(p);
    } else if (e.name.endsWith('.html') && !e.name.startsWith('_')) {
      let rel = path.relative(root, p).replace(/\\/g, '/').replace(/\.html$/, '');
      if (rel.endsWith('/index')) rel = rel.slice(0, -'/index'.length);
      paths.add('/' + rel);
    }
  }
})(root);
(async () => {
  const out = [];
  for (const p of paths) {
    if (p === '/') continue;
    const [a, b] = await Promise.all([
      fetch('https://akillikariyer.netlify.app' + p),
      fetch('https://akillikariyer.akilli-kariyer-giris.workers.dev' + p)
    ]);
    if (a.status !== b.status) out.push(p + ' netlify=' + a.status + ' cloudflare=' + b.status);
  }
  console.log('checked', paths.size, 'clean paths');
  console.log(out.length ? out.join('\n') : 'no differences');
})();
