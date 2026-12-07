const SITEKEY = '0x4AAAAAAGeWfH54vzr8aKML';
const SECRET = '0x4AAAAAAGeWfOloYNxGnIe33qQjoDFKxLg';
const COOKIE = 'ak_cf_gate';

async function botOk(token) {
  if (!token) return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: SECRET, response: String(token) })
    });
    const data = await res.json();
    return !!data.success;
  } catch (e) { return false; }
}

const GATE = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Güvenli Erişim — Akıllı Kariyer</title>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#142B4A;background:linear-gradient(135deg,#142B4A,#1C466D 60%,#16B8B0)}
.card{width:100%;max-width:420px;background:#fff;border-radius:24px;padding:34px;text-align:center;box-shadow:0 40px 100px -30px rgba(0,0,0,.7)}
.mark{width:48px;height:48px;margin:0 auto 14px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,#16B8B0,#142B4A);color:#fff;font-size:22px}
.brand small{display:block;font-size:.62rem;letter-spacing:.12em;color:#16B8B0;font-weight:800}
h2{margin:20px 0 8px;font-size:1.22rem;letter-spacing:-.03em}
p{color:#64748b;font-size:.82rem;line-height:1.6;margin:0 0 22px}
.box{border:1px solid #d6deea;border-radius:12px;padding:12px;background:#f8fafc;margin-bottom:18px;display:flex;justify-content:center}
button{width:100%;border:0;border-radius:12px;padding:13px;background:linear-gradient(135deg,#16B8B0,#0E918B);color:#fff;font:inherit;font-size:.88rem;font-weight:800;cursor:pointer}
button:disabled{opacity:.5;cursor:not-allowed}
.note{margin-top:16px;font-size:.66rem;color:#94a3b8}
</style></head><body><div class="card"><div class="mark">✦</div><div class="brand"><b>Akıllı Kariyer</b><small>GELECEĞİNİ KEŞFET</small></div>
<h2>Siteye devam etmeden önce</h2><p>Bot olmadığını doğrula. Cloudflare güvenlik kontrolü.</p>
<form method="post" action="/__gate/login">
<div class="box"><div class="cf-turnstile" data-sitekey="${SITEKEY}" data-theme="light" data-appearance="always" data-retry="auto" data-callback="cfOk" data-expired-callback="cfExp"></div></div>
<input type="hidden" name="cf-token" id="cfToken">
<button type="submit" id="gateBtn" disabled>Devam et →</button></form>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<script>
function cfOk(t){document.getElementById('cfToken').value=t;document.getElementById('gateBtn').disabled=false;}
function cfExp(){document.getElementById('cfToken').value='';document.getElementById('gateBtn').disabled=true;}
</script>
<div class="note">Cloudflare Turnstile bot koruması</div></div></body></html>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Video akisi: dilim (Range) destekli akis — tarayici ileri sarma/kesintisiz oynatma icin 206 sart
    const videoFiles = {
      '/video-stream.mp4': 'akilli-kariyer-tanitim.mp4',
      '/sinema-2026.mp4': 'tanitim-sinema-2026.mp4',
      '/sinema-2026-v2.mp4': 'tanitim-sinema-v2.mp4',
      '/sinema-2026-v3.mp4': 'tanitim-sinema-v3.mp4'
    };
    if (Object.prototype.hasOwnProperty.call(videoFiles, url.pathname)) {
      const headers = {};
      const range = request.headers.get('range');
      if (range) headers.range = range;
      const file = videoFiles[url.pathname];
      const up = await fetch('https://akillikariyer.netlify.app/assets/video/' + file, { method: request.method, headers });
      const out = new Headers();
      for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
        const v = up.headers.get(h);
        if (v) out.set(h, v);
      }
      out.set('cache-control', 'private, no-store');
      return new Response(up.body, { status: up.status, headers: out });
    }

    if (url.pathname === '/__gate/login' && request.method === 'POST') {
      const form = await request.formData();
      if (!(await botOk(form.get('cf-token')))) {
        return new Response('<div style="font-family:Arial;padding:30px;text-align:center"><h2>Bot doğrulaması başarısız</h2><a href="/">Geri dön</a></div>', {
          status: 403, headers: { 'content-type': 'text/html; charset=utf-8' }
        });
      }
      return new Response(null, {
        status: 302,
        headers: { 'location': '/', 'set-cookie': `${COOKIE}=1; Path=/; Max-Age=86400; HttpOnly; SameSite=Lax; Secure` }
      });
    }

    if (url.pathname === '/__gate/logout') {
      return new Response(null, {
        status: 302,
        headers: { 'location': '/', 'set-cookie': `${COOKIE}=; Path=/; Max-Age=0` }
      });
    }

    const cookie = request.headers.get('cookie') || '';
    if (!cookie.includes(COOKIE + '=1')) {
      return new Response(GATE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    }

    // HTML, CSS, JS ve veri dosyalari Netlify'dan taze alinir:
    // Workers statik varlik katmani eski surumu edge cache'de tutabiliyor.
    const isDoc = url.pathname === '/' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
    const isFreshAsset = /^\/assets\/(css|js|data)\//.test(url.pathname);
    if (isDoc || isFreshAsset) {
      const up = await fetch('https://akillikariyer.netlify.app' + url.pathname + url.search);
      const out = new Headers();
      const ct = up.headers.get('content-type');
      if (ct) out.set('content-type', ct);
      out.set('cache-control', 'no-store');
      return new Response(up.body, { status: up.status, headers: out });
    }

    return env.ASSETS.fetch(request);
  }
};
