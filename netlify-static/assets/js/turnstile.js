/* Cloudflare Turnstile bot doğrulama yardımcısı */
(function () {
  'use strict';
  var SITEKEY = '0x4AAAAAAGeRa30R7wWxXK8Y';
  var VERIFY = 'https://guvenli-giris.akilli-kariyer-giris.workers.dev/__gate/verify';
  var tokens = {};
  var loaded = false;

  function render() {
    if (!window.turnstile || !window.turnstile.render) return;
    document.querySelectorAll('.cf-turnstile:not([data-rendered])').forEach(function (box) {
      box.setAttribute('data-rendered', '1');
      var id = window.turnstile.render(box, {
        sitekey: SITEKEY,
        theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
        callback: function (token) { tokens[box.dataset.form || 'form'] = token; },
        'expired-callback': function () { tokens[box.dataset.form || 'form'] = ''; }
      });
      box.dataset.widgetId = id;
    });
  }

  function load() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true; s.defer = true;
    s.onload = render;
    document.head.appendChild(s);
  }

  function token(key) { return tokens[key || 'form'] || ''; }

  function verify(key) {
    var t = token(key);
    if (!t) return Promise.resolve(false);
    return fetch(VERIFY, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: t })
    }).then(function (r) { return r.json(); }).then(function (d) { return !!d.success; })
      .catch(function () { return false; });
  }

  window.TurnstileGuard = { load: load, render: render, token: token, verify: verify };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
