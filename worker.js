const SITEKEY = '0x4AAAAAAGeRa30R7wWxXK8Y';
const SECRET = '0x4AAAAAAGeRa34LloMi9mgPzebuZNKVjMs';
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
.box{display:flex;align-items:center;gap:12px;border:1px solid #d6deea;border-radius:12px;padding:13px 14px;background:#f8fafc;text-align:left;margin-bottom:18px}
.box b{display:block;font-size:.82rem}.box small{display:block;font-size:.66rem;color:#94a3b8;margin-top:2px}
button{width:100%;border:0;border-radius:12px;padding:13px;background:linear-gradient(135deg,#16B8B0,#0E918B);color:#fff;font:inherit;font-size:.88rem;font-weight:800;cursor:pointer}
.note{margin-top:16px;font-size:.66rem;color:#94a3b8}
</style></head><body><div class="card"><div class="mark">✦</div><div class="brand"><b>Akıllı Kariyer</b><small>GELECEĞİNİ KEŞFET</small></div>
<h2>Siteye devam etmeden önce</h2><p>Bot olmadığını doğrula. Cloudflare güvenlik kontrolü.</p>
<form method="post" action="/__gate/login">
<div class="box"><div class="cf-turnstile" data-sitekey="${SITEKEY}"></div><div><b>Ben robot değilim</b><small>Cloudflare Turnstile doğrulaması</small></div></div>
<button type="submit">Devam et →</button></form>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<div class="note">Cloudflare bot koruması</div></div></body></html>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/__gate/login' && request.method === 'POST') {
      const form = await request.formData();
      if (!(await botOk(form.get('cf-turnstile-response')))) {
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

    return env.ASSETS.fetch(request);
  }
};
