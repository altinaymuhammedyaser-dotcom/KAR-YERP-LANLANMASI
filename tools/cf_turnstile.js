/* Cloudflare Turnstile widget domain yönetimi (wrangler oturum token'i ile). */
const fs = require('fs');
const TOKEN_FILE = 'C:/Users/User/AppData/Roaming/xdg.config/.wrangler/config/default.toml';
const ACCOUNT = '2fb54b071a3295da1b4b03d51d4a8a2b';
const SITEKEY = '0x4AAAAAAGeWfH54vzr8aKML';
const DOMAIN = 'akillikariyer-site.akilli-kariyer-giris.workers.dev';

const token = fs.readFileSync(TOKEN_FILE, 'utf8').match(/oauth_token\s*=\s*"([^"]+)"/)[1];
const api = (path, options = {}) => fetch('https://api.cloudflare.com/client/v4' + path, {
  ...options,
  headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', ...(options.headers || {}) }
}).then(async r => ({ status: r.status, json: await r.json().catch(() => ({})) }));

(async () => {
  const path = '/accounts/' + ACCOUNT + '/challenges/widgets';
  const list = await api(path);
  console.log('list status', list.status, 'success', list.json.success);
  if (!list.json.success) { console.log(JSON.stringify(list.json.errors).slice(0, 800)); return; }
  const widgets = list.json.result || [];
  console.log('widget fields', Object.keys(widgets[0] || {}).join(','));
  const widget = widgets.find(w => (w.sitekey || w.site_key || '') === SITEKEY) || widgets[0];
  if (!widget) { console.log('widget not found'); return; }
  console.log('widget', widget.id, 'sitekey', widget.sitekey || widget.site_key, 'mode', widget.mode, 'domains', JSON.stringify(widget.domains));
  if ((widget.domains || []).includes(DOMAIN)) { console.log('domain already allowed'); return; }
  if (process.argv.includes('--update')) {
    const domains = [...(widget.domains || []), DOMAIN];
    const r = await api(path + '/' + SITEKEY, { method: 'PUT', body: JSON.stringify({
      domains, mode: widget.mode, name: widget.name || 'Akıllı Kariyer',
      bot_fight_mode: !!widget.bot_fight_mode,
      clearance_level: widget.clearance_level || 'interactive',
      ephemeral_id: !!widget.ephemeral_id,
      offlabel: !!widget.offlabel
    }) });
    console.log('update status', r.status, 'success', r.json.success);
    console.log('domains', JSON.stringify(r.json.result && r.json.result.domains));
    if (!r.json.success) console.log(JSON.stringify(r.json.errors).slice(0, 800));
  } else {
    console.log('run with --update to add domain');
  }
})();
