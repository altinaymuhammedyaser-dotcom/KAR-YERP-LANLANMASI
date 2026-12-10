const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = 'C:/Users/User/Documents/Varsayılan Proje/akilli-kariyer/netlify-src';
const mirror = 'C:/Users/User/Documents/Varsayılan Proje/akilli-kariyer/github-push/netlify-static';
const C = 'https://akillikariyer.akilli-kariyer-giris.workers.dev';
const hash = b => crypto.createHash('sha256').update(b).digest('hex');

(async () => {
  const mirrorDiff = [], deployDiff = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (e.name !== '.git') walk(p);
      } else {
        const rel = path.relative(root, p).replace(/\\/g, '/');
        const local = fs.readFileSync(p);
        const m = path.join(mirror, rel);
        if (!fs.existsSync(m) || hash(fs.readFileSync(m)) !== hash(local)) mirrorDiff.push(rel);
      }
    }
  })(root);

  const files = [];
  (function walk2(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (e.name !== '.git') walk2(p);
      } else {
        const rel = path.relative(root, p).replace(/\\/g, '/');
        if (rel.startsWith('_') || rel.startsWith('.')) continue;
        files.push(rel);
      }
    }
  })(root);

  for (let i = 0; i < files.length; i += 20) {
    await Promise.all(files.slice(i, i + 20).map(async rel => {
      const local = fs.readFileSync(path.join(root, rel));
      try {
        const r = await fetch(C + '/' + rel + '?hash=20261210', { method: 'GET' });
        const buf = Buffer.from(await r.arrayBuffer());
        if (r.status !== 200 || hash(buf) !== hash(local)) deployDiff.push(rel + ' (' + r.status + ')');
      } catch (e) { deployDiff.push(rel + ' (ERR)'); }
    }));
  }
  console.log('LOCAL vs MIRROR differences:', mirrorDiff.length);
  mirrorDiff.slice(0, 30).forEach(x => console.log(' ', x));
  console.log('LOCAL vs DEPLOY differences:', deployDiff.length);
  deployDiff.slice(0, 30).forEach(x => console.log(' ', x));
})();
