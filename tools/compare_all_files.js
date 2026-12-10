const fs = require('fs');
const path = require('path');
const root = 'C:/Users/User/Documents/Varsayılan Proje/akilli-kariyer/netlify-src';
const N = 'https://akillikariyer.netlify.app';
const C = 'https://akillikariyer.akilli-kariyer-giris.workers.dev';
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (e.name !== '.git') walk(p);
    } else {
      files.push(path.relative(root, p).replace(/\\/g, '/'));
    }
  }
})(root);
(async () => {
  const out = [];
  for (const f of files) {
    const url = '/' + f;
    const [a, b] = await Promise.all([
      fetch(N + url + '?all=1', { method: 'HEAD' }).catch(() => ({ status: 0 })),
      fetch(C + url + '?all=1', { method: 'HEAD' }).catch(() => ({ status: 0 }))
    ]);
    if (a.status !== b.status) out.push(url + ' netlify=' + a.status + ' cloudflare=' + b.status);
  }
  console.log('checked', files.length, 'local files');
  console.log(out.length ? out.join('\n') : 'no status differences');
})();
