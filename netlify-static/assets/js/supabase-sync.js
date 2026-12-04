/* Supabase veri katmanı — tüm üye/CV/test verileri Supabase'de.
   Kimlik ve erişim SBAuth (Supabase Auth) üzerinden gelir. */
(function () {
  'use strict';
  var URL = window.AK_SUPABASE_URL || '';
  var KEY = window.AK_SUPABASE_KEY || '';
  var TABLE = URL + '/rest/v1/members';

  function session() { return (window.SBAuth && window.SBAuth.get()) || null; }
  function isDemo() { return !!(window.SBAuth && window.SBAuth.isDemo()); }
  function email() { return (session() && session().email || '').toLowerCase(); }
  function uid() { return (session() && session().id) || ''; }
  function headers(prefer) {
    var s = session();
    var h = { 'apikey': KEY, 'Content-Type': 'application/json' };
    if (s && s.access_token) h['Authorization'] = 'Bearer ' + s.access_token;
    if (prefer) h['Prefer'] = prefer;
    return h;
  }
  function toRow(m) {
    return {
      email: m.email, name: m.name || '', demo: !!m.demo, provider: m.provider || '',
      registered_at: m.registeredAt || null, cv: m.cv || {}, tests: m.tests || {},
      user_id: uid() || null
    };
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
    return fetch(TABLE + '?select=*', { headers: headers() })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { return Array.isArray(rows) ? rows.map(toMember) : []; })
      .catch(function () { return []; });
  }

  function upsert(m) {
    if (!URL || !KEY || !m || !m.email) return Promise.resolve(false);
    return fetch(TABLE, {
      method: 'POST',
      headers: headers('resolution=merge-duplicates,return=minimal'),
      body: JSON.stringify([toRow(m)])
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }

  function pushAll() {
    if (!window.MemberData) return Promise.resolve(false);
    var list = isDemo() ? (MemberData.all() || MemberData.get() || []) : [MemberData.current()].filter(Boolean);
    return Promise.all(list.map(upsert)).then(function (r) { return r.some(Boolean); });
  }

  function pull() {
    return list().then(function (remote) {
      if (!remote.length || !window.MemberData || !session()) return;
      if (isDemo()) {
        window.MemberData.setRemote(remote);
      } else {
        var cur = window.MemberData.get() || [];
        remote.forEach(function (r) {
          var i = -1;
          cur.forEach(function (x, n) { if (x.email === r.email) i = n; });
          if (i >= 0) cur[i] = r; else cur.push(r);
        });
        window.MemberData.mergeRemote(cur);
      }
      window.dispatchEvent(new CustomEvent('akk-member-data-changed', { detail: { source: 'supabase' } }));
      if (window.MemberData) {
        if (isDemo()) pushAll();
        else { var m = MemberData.current(); if (m) upsert(m); }
      }
    });
  }

  function onChange(e) {
    if (e && e.detail && e.detail.source === 'supabase') return;
    if (!session()) return;
    if (isDemo()) { pushAll(); return; }
    var m = window.MemberData && window.MemberData.current && window.MemberData.current();
    if (m) upsert(m);
  }
  window.addEventListener('akk-member-data-changed', onChange);

  window.SupabaseSync = {
    list: list, upsert: upsert, pull: pull, pushAll: pushAll,
    ready: !!(URL && KEY), url: URL
  };

  /* Giriş değiştiğinde veriyi yeniden çek */
  window.addEventListener('akk-auth-changed', function () {
    if (session()) pull(); else if (window.MemberData) window.MemberData.setRemote([]);
  });
  if (session()) pull();
})();
