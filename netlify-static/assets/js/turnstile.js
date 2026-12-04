/* Cloudflare Turnstile — "Ben robot değilim" kutusu.
   Token artık Supabase Auth'a gönderilir ve doğrulamayı Supabase sunucusu yapar. */
(function () {
  'use strict';
  var SITEKEY = '0x4AAAAAAGeWfH54vzr8aKML';
  var widgets = {}, tokens = {}, checked = {}, waiters = {}, boxes = {};
  var loaded = false;

  function deliver(key, token) {
    if (waiters[key]) {
      var w = waiters[key];
      delete waiters[key];
      w(token || '');
    }
  }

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
          deliver(key, token);
        },
        'expired-callback': function () {
          checked[key] = false;
          delete tokens[key];
          setState(box, 'idle');
        },
        'timeout-callback': function () {
          checked[key] = false;
          delete tokens[key];
          setState(box, 'idle');
        },
        'error-callback': function () {
          checked[key] = false;
          delete tokens[key];
          setState(box, 'error');
          deliver(key, '');
        }
      });
      boxes[key] = box;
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

  /* Token TEK KULLANIMLIKTIR: gönderirken al. (Widget'ı hemen yeniden çalıştırmıyoruz — eski token'ı geçersiz kılabilir.) */
  function consume(key) {
    key = key || 'form';
    var t = tokens[key] || '';
    if (t) {
      delete tokens[key];
      checked[key] = false;
      if (boxes[key]) setState(boxes[key], 'idle');
    }
    return t;
  }

  /* Token yoksa veya süresi dolduysa widget'ı yeniden çalıştırıp taze token getirir. */
  function execute(key) {
    key = key || 'form';
    if (tokens[key]) return Promise.resolve(tokens[key]);
    return new Promise(function (resolve) {
      var timer = null;
      function finish(t) {
        if (timer) { clearTimeout(timer); timer = null; }
        resolve(t || '');
      }
      waiters[key] = finish;
      function tryRun() {
        if (window.turnstile && window.turnstile.execute && widgets[key]) {
          try { window.turnstile.execute(widgets[key]); } catch (e) {}
        } else if (window.turnstile && window.turnstile.render) {
          render();
          if (widgets[key]) { try { window.turnstile.execute(widgets[key]); } catch (e) {} }
        } else {
          load();
        }
      }
      tryRun();
      timer = setTimeout(function () { finish(tokens[key] || ''); }, 12000);
    });
  }

  window.TurnstileGuard = { load: load, render: render, token: token, execute: execute, consume: consume, isChecked: isChecked };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
