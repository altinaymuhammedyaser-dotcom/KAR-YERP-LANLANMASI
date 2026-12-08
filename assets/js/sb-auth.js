/* Gerçek Supabase Auth — e-posta + şifre ile giriş */
(function () {
  'use strict';
  var URL = window.AK_SUPABASE_URL || '';
  var KEY = window.AK_SUPABASE_KEY || '';
  var AUTH = URL + '/auth/v1';
  var SITE_SUFFIX = /akillikariyer-site\.akilli-kariyer-giris\.workers\.dev/.test(location.hostname) ? '_cf' : '';
  var SKEY = 'akk_sb_session' + SITE_SUFFIX;
  var SSESSION = 'akk_session' + SITE_SUFFIX;
  var DEMO_EMAIL = 'demo@akillikariyer.com';

  function get() {
    try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; }
  }
  function set(data) {
    if (data && data.access_token) {
      var prev = get() || {};
      var email = (data.user && data.user.email) || data.email || prev.email || '';
      var name = (data.user && data.user.user_metadata && data.user.user_metadata.name) || data.name || prev.name || '';
      var id = (data.user && data.user.id) || data.id || prev.id || '';
      localStorage.setItem(SKEY, JSON.stringify({
        access_token: data.access_token,
        refresh_token: data.refresh_token || prev.refresh_token || '',
        expires_at: data.expires_at || (Date.now() / 1000 + (data.expires_in || 3600)),
        email: email,
        id: id,
        name: name,
        demo: email === DEMO_EMAIL
      }));
      localStorage.setItem(SSESSION, JSON.stringify({
        email: email,
        name: name,
        demo: email === DEMO_EMAIL,
        registeredAt: prev.registeredAt || new Date().toISOString()
      }));
    }
    return get();
  }
  function clear() { localStorage.removeItem(SKEY); localStorage.removeItem(SSESSION); }
  function isDemo() { var s = get(); return !!(s && s.demo); }
  function token() { var s = get(); return s ? s.access_token : ''; }
  function email() { var s = get(); return s ? s.email : ''; }
  function name() { var s = get(); return s ? s.name : ''; }

  function api(path, body, method) {
    return fetch(AUTH + path, {
      method: method || 'POST',
      headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
      .catch(function () { return { ok: false, data: {} }; });
  }

  function authError(d, fallback) {
    var msg = d.msg || d.message || d.error_description || fallback;
    if (d.error_code === 'captcha_failed' || /captcha/i.test(String(msg))) {
      var raw = String(msg), det = '';
      if (/no captcha_token/i.test(raw)) det = ' (token gidmedi)';
      else if (/invalid-input-secret|invalid-secret/i.test(raw)) det = ' (sunucu anahtarı hatalı)';
      else if (/timeout-or-duplicate/i.test(raw)) det = ' (token eski, kutuyu yeniden işaretleyin)';
      else if (/invalid-input-response/i.test(raw)) det = ' (token geçersiz)';
      msg = 'Bot doğrulaması tamamlanmadı. "Ben robot değilim" kutusunu işaretleyip tekrar deneyin.' + det;
    }
    return msg;
  }

  function signIn(e, p, captcha) {
    var security = captcha ? { gotrue_meta_security: { captcha_token: captcha } } : {};
    var body = Object.assign({ email: e, password: p }, security);
    return api('/token?grant_type=password', body).then(function (r) {
      if (r.ok && r.data.access_token) return { ok: true, session: set(r.data) };
      var msg = authError(r.data, 'E-posta veya şifre hatalı.');
      return { ok: false, error: msg };
    });
  }
  function signUp(e, p, nameValue, captcha) {
    var security = captcha ? { gotrue_meta_security: { captcha_token: captcha } } : {};
    var body = Object.assign({ email: e, password: p, data: { name: nameValue || '' } }, security);
    return api('/signup', body).then(function (r) {
      if (r.ok && r.data.access_token) return { ok: true, session: set(r.data) };
      if (r.ok && r.data.user) return { ok: true, needLogin: true };
      return { ok: false, error: authError(r.data, 'Kayıt oluşturulamadı.') };
    });
  }
  function signOut() {
    var t = token();
    if (t) fetch(AUTH + '/logout', { method: 'POST', headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + t } }).catch(function () {});
    clear();
  }
  function refresh() {
    var s = get();
    if (!s || !s.refresh_token) return Promise.resolve(false);
    return api('/token?grant_type=refresh_token', { refresh_token: s.refresh_token }).then(function (r) {
      if (r.ok && r.data.access_token) { set(r.data); return true; }
      return false;
    });
  }
  function user() {
    var t = token();
    if (!t) return Promise.resolve(null);
    return fetch(AUTH + '/user', { headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + t } })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  window.SBAuth = {
    get: get, set: set, clear: clear, token: token, email: email, name: name,
    isDemo: isDemo, signIn: signIn, signUp: signUp, signOut: signOut, refresh: refresh, user: user
  };
})();
