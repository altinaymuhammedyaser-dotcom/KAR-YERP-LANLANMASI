const ORIGIN = 'https://akillikariyer.netlify.app';
const COOKIE = 'ak_gate';
const TURNSTILE_SECRET = '0x4AAAAAAGeRa34LloMi9mgPzebuZNKVjMs';
const TURNSTILE_SITEKEY = '0x4AAAAAAGeRa30R7wWxXK8Y';

async function turnstileOk(token) {
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret: TURNSTILE_SECRET, response: String(token) });
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const data = await res.json();
    return !!data.success;
  } catch (e) { return false; }
}

const LOGIN_PAGE = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Güvenli Erişim — Akıllı Kariyer</title>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#142B4A;background:#f4f7fb}
.card{width:100%;max-width:420px;background:#fff;border:1px solid #e2e8f0;border-radius:24px;padding:34px;text-align:center;box-shadow:0 30px 80px -35px rgba(20,43,74,.45)}
.mark{width:58px;height:58px;margin:0 auto 16px;border-radius:18px;display:grid;place-items:center;background:linear-gradient(135deg,#F6821F,#E25822);color:#fff;font-size:26px}
.kicker{font-size:.66rem;font-weight:850;letter-spacing:.15em;color:#E25822}
h1{margin:8px 0;font-size:1.4rem;letter-spacing:-.03em}
p{color:#64748b;font-size:.82rem;line-height:1.6;margin:0 0 22px}
label{display:block;text-align:left;font-size:.76rem;font-weight:750;margin-bottom:7px}
input{width:100%;border:1px solid #d6deea;border-radius:12px;padding:13px 14px;font:inherit;font-size:.88rem;background:#f8fafc}
input:focus{outline:none;border-color:#16B8B0;box-shadow:0 0 0 3px rgba(22,184,176,.16)}
button{width:100%;margin-top:14px;border:0;border-radius:12px;padding:13px;background:linear-gradient(135deg,#16B8B0,#0E918B);color:#fff;font:inherit;font-size:.88rem;font-weight:800;cursor:pointer}
.note{margin-top:18px;font-size:.68rem;color:#94a3b8;line-height:1.5}
.botbox{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0 4px;padding:10px 12px;border:1px solid #d6deea;border-radius:12px;background:#f8fafc}
.botbox>span{font-size:.78rem;font-weight:750;color:#142B4A}
</style></head><body><div class="card"><div class="mark">✦</div><div class="kicker">CLOUDFLARE GÜVENLİ ERİŞİM</div>
<h1>Hesabını doğrula</h1><p>Akıllı Kariyer'e erişmek için e-posta adresini gir ve bot olmadığını doğrula.</p>
<form method="post" action="/__gate/login"><label>E-posta adresi</label><input type="email" name="email" required placeholder="ornek@gmail.com">
<div class="botbox"><span>Ben bot değilim ✓</span><div class="cf-turnstile" data-sitekey="${TURNSTILE_SITEKEY}" data-callback="cfOk" data-theme="light"></div></div>
<input type="hidden" name="cf-token" id="cfToken"><button type="submit">Devam et →</button></form>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<script>function cfOk(t){document.getElementById('cfToken').value=t;}</script>
<div class="note">Cloudflare Turnstile bot koruması · akillikariyer.netlify.app kaynağı</div></div></body></html>`;

function hasGate(request) {
  const cookie = request.headers.get('cookie') || '';
  return cookie.includes(COOKIE + '=1');
}

async function fetchOrigin(request) {
  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, ORIGIN);
  const headers = new Headers(request.headers);
  headers.set('host', 'akillikariyer.netlify.app');
  for (const key of Array.from(headers.keys())) {
    if (key.startsWith('cf-')) headers.delete(key);
  }
  const init = { method: request.method, headers, redirect: 'manual' };
  if (!['GET', 'HEAD'].includes(request.method)) init.body = request.body;
  const res = await fetch(target.toString(), init);
  const out = new Headers(res.headers);
  out.delete('content-security-policy');
  const loc = out.get('location');
  if (loc && loc.startsWith(ORIGIN)) out.set('location', loc.replace(ORIGIN, url.origin));
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get('origin') || '';
    const cors = {
      'access-control-allow-origin': /netlify\.app$|workers\.dev$|localhost/.test(origin) ? origin : '*',
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'content-type'
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    if (url.pathname === '/__gate/verify' && request.method === 'POST') {
      const data = await request.json().catch(function () { return {}; });
      return new Response(JSON.stringify({ success: await turnstileOk(data.token) }), {
        headers: Object.assign({ 'content-type': 'application/json' }, cors)
      });
    }

    if (url.pathname === '/__gate/login' && request.method === 'POST') {
      const form = await request.formData();
      const email = String(form.get('email') || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        return new Response('Geçerli bir e-posta adresi girin.', { status: 400 });
      }
      if (!(await turnstileOk(form.get('cf-token')))) {
        return new Response('<div style="font-family:Arial;padding:30px;text-align:center"><h2>Bot doğrulaması başarısız</h2><p>"Ben bot değilim" kutusunu işaretleyip tekrar deneyin.</p><a href="/__gate">Geri dön</a></div>', {
          status: 403, headers: { 'content-type': 'text/html; charset=utf-8' }
        });
      }
      return new Response(null, {
        status: 302,
        headers: {
          'location': '/',
          'set-cookie': `${COOKIE}=1; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax; Secure`
        }
      });
    }

    if (url.pathname === '/__gate/logout') {
      return new Response(null, {
        status: 302,
        headers: { 'location': '/__gate', 'set-cookie': `${COOKIE}=; Path=/; Max-Age=0` }
      });
    }

    if (url.pathname === '/__gate' || !hasGate(request)) {
      return new Response(LOGIN_PAGE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    }

    return fetchOrigin(request);
  }
};
