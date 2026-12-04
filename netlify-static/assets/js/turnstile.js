/* Cloudflare Turnstile — Cloudflare'in kendi "Ben robot değilim" kutusu (managed) */
(function () {
  'use strict';
  var SITEKEY = '0x4AAAAAAGeWfH54vzr8aKML';
  var VERIFY = 'https://guvenli-giris.akilli-kariyer-giris.workers.dev/__gate/verify';
  var widgets = {}, tokens = {}, checked = {};
  var loaded = false;

  function setState(box, state) {
    var st = box.querySelector('.bot-state');
    if (state === 'ok') {
      box.classList.remove('loading');
      box.classList.add('ok');
      box.setAttribute('aria-checked', 'true');
      if (st) st.textContent = '✓ Doğrulandı';
    } else if (state === 'loading') {
      box.classList.add('loading');
      box.classList.remove('ok');
      box.setAttribute('aria-checked', 'false');
      if (st) st.textContent = 'Doğrulanıyor…';
    } else if (state === 'error') {
      box.classList.remove('loading', 'ok');
      box.setAttribute('aria-checked', 'false');
      if (st) st.textContent = 'Doğrulama başarısız, tekrar işaretleyin';
    } else if (st) {
      box.classList.remove('loading', 'ok');
      box.setAttribute('aria-checked', 'false');
      st.textContent = 'Kutuyu işaretleyin';
    }
  }

  function render() {
    if (!window.turnstile || !window.turnstile.render) return;
    document.querySelectorAll('.bot-check:not([data-rendered])').forEach(function (box) {
      box.setAttribute('data-rendered', '1');
      var key = box.dataset.form || 'form';
      /* Cloudflare'in kendi widget'ını kutunun içine bas */
      box.innerHTML = '<div class="cf-native"></div>' +
        '<div class="bot-cap">Cloudflare Turnstile bot doğrulaması <span class="bot-state">Kutuyu işaretleyin</span></div>';
      var host = box.querySelector('.cf-native');
      var id = window.turnstile.render(host, {
        sitekey: SITEKEY,
        appearance: 'always',
        theme: 'auto',
        retry: 'auto',
        'retry-interval': 8000,
        callback: function (token) {
          tokens[key] = token;
          checked[key] = true;
          setState(box, 'ok');
        },
        'expired-callback': function () {
          checked[key] = false;
          setState(box, 'idle');
        },
        'timeout-callback': function () {
          checked[key] = false;
          setState(box, 'idle');
        },
        'error-callback': function () {
          checked[key] = false;
          setState(box, 'error');
        }
      });
      widgets[key] = id;
    });
  }

  function load() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true; s.defer = true;
    s.onload = render;
    s.onerror = function () {
      document.querySelectorAll('.bot-check .bot-state').forEach(function (st) {
        st.textContent = 'Cloudflare yüklenemedi, sayfayı yenileyin';
      });
    };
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
