/* Supabase veri katmanı — tüm üye/CV/test verileri Supabase'de.
   Kimlik ve erişim SBAuth (Supabase Auth) üzerinden gelir.
   KURAL: Her üye YALNIZCA kendi satırını yazar; demo hepsini yalnızca okur.
   (Demo'nun başkalarının satırına user_id yazması yasaktır — sahipliği bozardı.) */
(function () {
  'use strict';
  var URL = window.AK_SUPABASE_URL || '';
  var KEY = window.AK_SUPABASE_KEY || '';
  var TABLE = URL + '/rest/v1/members';

  function session() { return (window.SBAuth && window.SBAuth.get()) || null; }
  function isDemo() { return !!(window.SBAuth && window.SBAuth.isDemo()); }
  function email() { return (session() && session().email || '').toLowerCase(); }
  function uid() { return (session() && session().id) || ''; }
  function headers(prefer, keepalive) {
    var s = session();
    var h = { 'apikey': KEY, 'Content-Type': 'application/json' };
    if (s && s.access_token) h['Authorization'] = 'Bearer ' + s.access_token;
    if (prefer) h['Prefer'] = prefer;
    return h;
  }
  function toRow(m) {
    return {
      email: m.email, name: m.name || '', demo: !!m.demo, provider: m.provider || '',
      account_type: m.accountType || 'job_seeker',
      registered_at: m.registeredAt || null, cv: m.cv || {}, tests: m.tests || {},
      user_id: uid() || null
    };
  }
  function toMember(r) {
    return {
      id: 'sb-' + r.email, email: r.email, name: r.name, demo: !!r.demo,
      provider: r.provider || '', accountType: r.account_type || 'job_seeker',
      registeredAt: r.registered_at || '',
      cv: r.cv || {}, tests: r.tests || {}
    };
  }

  function list() {
    if (!URL || !KEY || !window.MemberData) return Promise.resolve([]);
    return fetch(TABLE + '?select=*', { headers: headers() })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { return Array.isArray(rows) ? rows.map(toMember) : []; })
      .catch(function () { return []; });
  }

  /* Yalnızca KENDİ satırını yazar. Başkasının satırına dokunmaz.
     keepalive: sekme kapatılırken bile teslim edilsin. */
  function upsertMine(keepalive) {
    if (!URL || !KEY || !window.MemberData) return Promise.resolve(false);
    var me = email();
    if (!me) return Promise.resolve(false);
    var m = (window.MemberData.get() || []).filter(function (x) { return String(x.email || '').toLowerCase() === me; })[0] || (MemberData.current && MemberData.current());
    if (!m || !m.email) return Promise.resolve(false);
    return fetch(TABLE, {
      method: 'POST',
      headers: headers('resolution=merge-duplicates,return=minimal'),
      keepalive: !!keepalive,
      body: JSON.stringify([toRow(m)])
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }

  /* Geriye uyum: pushAll artık yalnızca kendi satırını yollar. */
  function pushAll() { return upsertMine(false); }
  function upsert(m) {
    var me = email();
    if (m && String(m.email || '').toLowerCase() === me) return upsertMine(false);
    return Promise.resolve(false);
  }

  /* SALT OKUMA: uzak veriyi çekip yerel kasaya birleştirir. Yazma yapmaz. */
  function stamp(m) { return String((m && m.cv && m.cv.updatedAt) || ''); }
  function mergeNewest(remote) {
    var cur = window.MemberData.get() || [];
    remote.forEach(function (r) {
      var i = -1;
      cur.forEach(function (x, n) { if (x.email === r.email) i = n; });
      if (i < 0) cur.push(r);
      else if (stamp(r) > stamp(cur[i])) cur[i] = r;
    });
    window.MemberData.setRemote(cur);
  }
  function pull() {
    return list().then(function (remote) {
      if (!remote.length || !window.MemberData || !session()) return;
      mergeNewest(remote);
      window.dispatchEvent(new CustomEvent('akk-member-data-changed', { detail: { source: 'supabase' } }));
    });
  }

  var dirty = false;
  var timer = null;
  function flush() { dirty = false; timer = null; upsertMine(false); }
  function onChange(e) {
    if (e && e.detail && e.detail.source === 'supabase') return;
    if (!session()) return;
    dirty = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, 700);
  }
  window.addEventListener('akk-member-data-changed', onChange);

  /* Sekme kapanırken / arka plana geçerken bekleyen veri kaybolmasın. */
  function urgent() {
    if (!dirty) return;
    if (timer) { clearTimeout(timer); timer = null; }
    dirty = false;
    upsertMine(true);
  }
  window.addEventListener('pagehide', urgent);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') urgent(); });

  window.SupabaseSync = {
    list: list, upsert: upsert, pull: pull, pushAll: pushAll, upsertMine: upsertMine,
    ready: !!(URL && KEY), url: URL
  };

  /* Giriş değiştiğinde veriyi yeniden çek */
  window.addEventListener('akk-auth-changed', function () {
    var ui = window.AKSession && window.AKSession.get();
    if (ui && ui.localSwitch) return; /* yerel hesap değiştirme: Supabase verisini sıfırlama */
    if (session()) pull(); else if (window.MemberData) window.MemberData.setRemote([]);
  });
  if (session()) pull();

  /* Demo paneli taze veri otomatik gelsin: 20 sn'de bir salt okuma. */
  if (isDemo()) setInterval(function () { if (session()) pull(); }, 20000);
})();
