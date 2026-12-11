/* Ortak Supabase veri katmanı — yeni modüllerin tamamı bunu kullanır.
   Publishable key + kullanıcı JWT'si; service_role ASLA istemcide yok.
   Site ayrımı için x-site-id başlığı gönderilir (RLS buna göre çalışır). */
(function () {
  'use strict';
  /* URL/key geç okunur: bu dosya bazı sayfalarda supabase-config.js'ten
     önce yüklenebilir. Değerler çağrı anında okunur. */
  function U() { return String(window.AK_SUPABASE_URL || '').replace(/\/+$/, ''); }
  function K() { return window.AK_SUPABASE_KEY || ''; }

  function site() { return /\.workers\.dev$/.test(location.hostname) ? 'cloudflare' : 'netlify'; }
  function session() { return (window.SBAuth && window.SBAuth.get()) || null; }
  function uid() { var s = session(); return (s && s.id) || null; }
  function need() { if (!uid()) throw new Error('Bu işlem için giriş yapmalısın.'); return session(); }
  function headers(prefer) {
    var s = session();
    var h = { 'apikey': K(), 'Content-Type': 'application/json', 'x-site-id': site() };
    if (s && s.access_token) h.Authorization = 'Bearer ' + s.access_token;
    if (prefer) h.Prefer = prefer;
    return h;
  }
  function check(r) {
    if (r.ok) return r.status === 204 || r.status === 205 ? null : r.json();
    return r.text().then(function (t) {
      var msg = t;
      try { var j = JSON.parse(t); msg = j.message || j.error_description || j.msg || j.details || t; } catch (e) {}
      throw new Error(msg || ('HTTP ' + r.status));
    });
  }
  function list(table, query) {
    return fetch(U() + '/rest/v1/' + table + '?' + (query || 'select=*'), { headers: headers() }).then(check);
  }
  function one(table, query) {
    var h = headers(); h.Accept = 'application/vnd.pgrst.object+json';
    return fetch(U() + '/rest/v1/' + table + '?' + query, { headers: h }).then(check);
  }
  function create(table, row) {
    return fetch(U() + '/rest/v1/' + table, { method: 'POST', headers: headers('return=representation'), body: JSON.stringify(row) })
      .then(check).then(function (a) { return Array.isArray(a) ? a[0] : a; });
  }
  function update(table, filter, row) {
    return fetch(U() + '/rest/v1/' + table + '?' + filter, { method: 'PATCH', headers: headers('return=representation'), body: JSON.stringify(row) })
      .then(check).then(function (a) { return Array.isArray(a) ? a[0] : a; });
  }
  function remove(table, filter) {
    return fetch(U() + '/rest/v1/' + table + '?' + filter, { method: 'DELETE', headers: headers('return=minimal') }).then(check);
  }
  function rpc(name, args) {
    return fetch(U() + '/rest/v1/rpc/' + name, { method: 'POST', headers: headers(), body: JSON.stringify(args || {}) }).then(check);
  }
  function ownFilter(extra) { return 'user_id=eq.' + uid() + '&site=eq.' + site() + (extra ? '&' + extra : ''); }
  function ownRow(extra) { return Object.assign({ user_id: uid(), site: site() }, extra || {}); }
  function upload(file, folder) {
    need();
    if (!file) return Promise.reject(new Error('Dosya seçilmedi.'));
    if (file.size > 5 * 1024 * 1024) return Promise.reject(new Error('Dosya 5 MB’dan küçük olmalı.'));
    var safe = String(file.name || 'dosya').replace(/[^a-zA-Z0-9._-]/g, '_').slice(-60);
    var path = uid() + '/' + (folder || 'genel') + '/' + Date.now() + '-' + safe;
    var h = { apikey: K(), Authorization: 'Bearer ' + session().access_token, 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' };
    return fetch(U() + '/storage/v1/object/portfolio-media/' + path, { method: 'POST', headers: h, body: file })
      .then(check).then(function () { return U() + '/storage/v1/object/public/portfolio-media/' + path; });
  }
  /* Gerçek Workers AI uç noktası; JWT zorunlu, site dışında çalışmaz. */
  function coach(message, history, context) {
    var s = need();
    return fetch('/api/coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + s.access_token },
      body: JSON.stringify({ message: message, history: history || [], context: context || {} })
    }).then(check);
  }

  window.AKKData = {
    url: U, site: site, uid: uid, session: session, need: need, headers: headers,
    list: list, one: one, create: create, update: update, remove: remove, rpc: rpc,
    ownFilter: ownFilter, ownRow: ownRow, upload: upload, coach: coach
  };
})();
