/* Cloudflare Turnstile — "Ben robot değilim" doğrulama kutusu */
(function () {
  'use strict';
  var SITEKEY = '0x4AAAAAAGeRa30R7wWxXK8Y';
  var VERIFY = 'https://guvenli-giris.akilli-kariyer-giris.workers.dev/__gate/verify';
  var widgets = {}, tokens = {}, checked = {};
  var loaded = false;

  function render() {
    if (!window.turnstile || !window.turnstile.render) return;
    document.querySelectorAll('.bot-check:not([data-rendered])').forEach(function (box) {
      box.setAttribute('data-rendered', '1');
      var key = box.dataset.form || 'form';
      var host = box.querySelector('.cf-turnstile');
      if (!host) return;
      var id = window.turnstile.render(host, {
        sitekey: SITEKEY,
        size: 'invisible',
        execution: 'execute',
        callback: function (token) {
          tokens[key] = token;
          checked[key] = true;
          box.classList.remove('loading');
          box.classList.add('ok');
          box.setAttribute('aria-checked', 'true');
          var st = box.querySelector('.bot-state');
          if (st) st.textContent = 'Doğrulandı';
        },
        'error-callback': function () {
          checked[key] = false;
          box.classList.remove('loading', 'ok');
          box.setAttribute('aria-checked', 'false');
        }
      });
      widgets[key] = id;
      box.addEventListener('click', function () {
        if (checked[key]) return;
        box.classList.add('loading');
        try { window.turnstile.execute(id); }
        catch (e) { box.classList.remove('loading'); }
      });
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
  function isChecked(key) { return !!checked[key || 'form']; }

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

  window.TurnstileGuard = { load: load, render: render, token: token, verify: verify, isChecked: isChecked };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
