/* Supabase senkronizasyonu — üye/CV/test verilerini buluta yazar ve okur.
   Her üyenin kendi erişim token'ı vardır; demo hesabı tüm kayıtları görür. */
(function () {
  'use strict';
  var URL = window.AK_SUPABASE_URL || '';
  var KEY = window.AK_SUPABASE_KEY || '';
  var TABLE = URL + '/rest/v1/members';
  var DEMO_EMAIL = 'demo@akillikariyer.com';
  var DEMO_TOKEN = 'ak-demo-9f3c2';
  var TOKENS = 'akk_sb_tokens';

  function tokenMap() {
    try { return JSON.parse(localStorage.getItem(TOKENS) || '{}'); } catch (e) { return {}; }
  }
  function tokenFor(email) {
    email = String(email || '').toLowerCase();
    if (email === DEMO_EMAIL) return DEMO_TOKEN;
    var m = tokenMap();
    if (!m[email]) {
      m[email] = 'ak-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      try { localStorage.setItem(TOKENS, JSON.stringify(m)); } catch (e) {}
    }
    return m[email];
  }
  window.TokenFor = tokenFor;
  function currentEmail() {
    try { return String((JSON.parse(localStorage.getItem('akk_session') || '{}')).email || '').toLowerCase(); } catch (e) { return ''; }
  }
  function isDemo() { return currentEmail() === DEMO_EMAIL; }
  function headers(token, prefer) {
    var h = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'x-ak-token': token || DEMO_TOKEN, 'Content-Type': 'application/json' };
    if (prefer) h['Prefer'] = prefer;
    return h;
  }
  function toRow(m) {
    var row = {
      email: m.email, name: m.name || '', demo: !!m.demo, provider: m.provider || '',
      registered_at: m.registeredAt || null, cv: m.cv || {}, tests: m.tests || {}
    };
    /* Demo tüm kayıtları güncellerken token'ı değiştirmez (üyelerin erişimi bozulmasın) */
    if (!isDemo()) row.token = tokenFor(m.email);
    return row;
  }
  function toMember(r) {
    return {
      id: 'sb-' + r.email, email: r.email, name: r.name, demo: !!r.demo,
      provider: r.provider || '', registeredAt: r.registered_at || '',
      cv: r.cv || {}, tests: r.tests || {}
    };
  }

  function list() {
    if (!URL || !KEY || !window.MemberData) return Promise.resolve([]);
    return fetch(TABLE + '?select=*', {
      headers: headers(isDemo() ? DEMO_TOKEN : tokenFor(currentEmail()))
    }).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { return Array.isArray(rows) ? rows.map(toMember) : []; })
      .catch(function () { return []; });
  }

  function upsert(m) {
    if (!URL || !KEY || !m || !m.email) return Promise.resolve(false);
    var token = tokenFor(m.email);
    var head = isDemo() ? DEMO_TOKEN : token;
    return fetch(TABLE, {
      method: 'POST',
      headers: headers(head, 'resolution=merge-duplicates,return=minimal'),
      body: JSON.stringify([toRow(m)])
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }

  function pushAll() {
    if (!window.MemberData) return Promise.resolve(false);
    var list = isDemo() ? (MemberData.all() || MemberData.get() || []) : (MemberData.get() || []);
    return Promise.all(list.map(upsert)).then(function (r) { return r.some(Boolean); });
  }

  /* Yerel veriyi Supabase'den gelenle birleştir */
  function pull() {
    return list().then(function (remote) {
      if (!remote.length || !window.MemberData) return;
      var local = (isDemo() ? MemberData.all() : MemberData.get()) || [];
      remote.forEach(function (r) {
        var i = -1;
        local.forEach(function (x, n) { if (x.email === r.email) i = n; });
        if (i >= 0) local[i] = r; else local.push(r);
      });
      if (isDemo()) {
        window.MemberData.setRemote(local);
      } else {
        window.MemberData.mergeRemote(local);
      }
      window.dispatchEvent(new CustomEvent('akk-member-data-changed', { detail: { source: 'supabase' } }));
    });
  }

  /* Yerel değişiklikleri buluta yaz */
  function onChange(e) {
    if (e && e.detail && e.detail.source === 'supabase') return;
    if (isDemo()) { pushAll(); return; }
    var m = window.MemberData && window.MemberData.current && window.MemberData.current();
    if (m) upsert(m);
  }
  window.addEventListener('akk-member-data-changed', onChange);

  window.SupabaseSync = {
    list: list, upsert: upsert, pull: pull, pushAll: pushAll,
    ready: !!(URL && KEY), url: URL, tokenFor: tokenFor
  };

  /* İlk açılışta uzaktan veriyi çek, sonra yerel değişiklikleri gönder */
  if (window.SupabaseSync.ready) {
    pull().then(function () {
      if (!isDemo()) {
        var m = window.MemberData && window.MemberData.current && window.MemberData.current();
        if (m) upsert(m);
      }
    });
  }
})();
