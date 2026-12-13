/* Netlify statik sürüm: oturum, üye alanı ve ortak davranışlar */
(function () {
  'use strict';

  var SITE_SUFFIX = /^akillikariyer(\.|-site).*\.workers\.dev$/.test(location.hostname) ? '_cf' : '';
  var KEY = 'akk_session' + SITE_SUFFIX;
  var base = '/';

  function session() {
    try {
      var local = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (local && local.localSwitch) return local;
    } catch (e) {}
    if (window.SBAuth) {
      var sb = window.SBAuth.get();
      if (sb && sb.access_token) return { email: sb.email, name: sb.name, demo: !!sb.demo, registeredAt: sb.registeredAt, provider: sb.provider };
      return null;
    }
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function setSession(data) {
    var backupKey = 'akk_auth_backup' + SITE_SUFFIX, switchKey = 'akk_auth_switch' + SITE_SUFFIX;
    if (window.SBAuth && data && data.access_token) {
      localStorage.removeItem(switchKey);
      window.SBAuth.set(data);
      var loginEmail = (data.user && data.user.email) || data.email || window.SBAuth.email();
      if (window.MemberData && loginEmail) {
        MemberData.ensure(loginEmail, window.SBAuth.name() || data.name, { registeredAt: data.registeredAt });
      }
      window.dispatchEvent(new Event('akk-auth-changed'));
      return;
    }
    if (window.SBAuth) {
      var current = window.SBAuth.get(), backup = null;
      try { backup = JSON.parse(localStorage.getItem(backupKey) || 'null'); } catch (e) {}
      if (data && data.demo && ((current && current.access_token && current.email === data.email) || (backup && backup.access_token && backup.email === data.email))) {
        window.SBAuth.set(current && current.access_token ? current : backup);
        localStorage.removeItem(switchKey);
        localStorage.removeItem(backupKey);
        window.dispatchEvent(new Event('akk-auth-changed'));
        return;
      }
      if (current && current.access_token) {
        try { localStorage.setItem(backupKey, JSON.stringify(current)); } catch (e) {}
      }
      window.SBAuth.clear();
    }
    var local = Object.assign({}, data || {}, { localSwitch: true });
    localStorage.setItem(switchKey, '1');
    localStorage.setItem(KEY, JSON.stringify(local));
    if (window.MemberData && data && data.email) {
      MemberData.ensure(data.email, data.name, { registeredAt: data.registeredAt });
    }
    window.dispatchEvent(new Event('akk-auth-changed'));
  }
  function clearSession() {
    if (window.SBAuth) window.SBAuth.signOut();
    localStorage.removeItem(KEY);
    localStorage.removeItem('akk_auth_switch' + SITE_SUFFIX);
    localStorage.removeItem('akk_auth_backup' + SITE_SUFFIX);
    window.dispatchEvent(new Event('akk-auth-changed'));
  }

  function friendlyName(email) {
    if (!email) return 'Misafir';
    var n = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    return n.replace(/\b\w/g, function (c) { return c.toLocaleUpperCase('tr-TR'); }) || 'Üye';
  }

  /* Turnstile token'ını TEK KULLANIMLIK alır; yoksa widget'ı çalıştırır. Token aksa bile giriş akması için boş da döner. */
  function ensureCaptcha(done) {
    if (!window.TurnstileGuard) { done(''); return; }
    var t = TurnstileGuard.consume('auth');
    if (t) { done(t); return; }
    TurnstileGuard.execute('auth').then(function (t2) { done(TurnstileGuard.consume('auth') || t2 || ''); });
  }

  /* İş yeri hesabında yalnızca iş yeri + ortak sayfalar kalır; öğrenci/iş arayan
     sayfaları menüden gizlenir (sayfalar silinmez, hesap türü değişince geri gelir). */
  var STUDENT_PAGES = ['tests', 'results', 'recommendations', 'explore', 'favorites', 'activities',
    'roadmap', 'skill-gap', 'cv-builder', 'interview-sim', 'personality-test', 'portfolio',
    'learning', 'achievements', 'report', 'exams', 'certificates', 'skills', 'leaderboard',
    'test-compare', 'member-data'];
  var employerTries = 0;
  function applyEmployerNav(employer) {
    try { localStorage.setItem('akk_account_type', employer ? 'employer' : 'job_seeker'); } catch (e) {}
    window.AKK_ACCOUNT_TYPE = employer ? 'employer' : 'job_seeker';
    document.documentElement.setAttribute('data-account', window.AKK_ACCOUNT_TYPE);
    document.querySelectorAll('[data-employer-nav]').forEach(function (a) {
      if (employer) { a.style.removeProperty('display'); a.removeAttribute('data-employer-hidden'); }
      else { a.setAttribute('data-employer-hidden', '1'); a.style.setProperty('display', 'none', 'important'); }
    });
    /* İş yeri hesabında "Genel Bakış" yerine doğrudan ilan yönetimi açılır. */
    document.querySelectorAll('[data-nav="index"]').forEach(function (a) {
      if (employer) { a.setAttribute('data-emp-index-hidden', '1'); a.style.setProperty('display', 'none', 'important'); }
      else if (a.getAttribute('data-emp-index-hidden')) { a.style.removeProperty('display'); a.removeAttribute('data-emp-index-hidden'); }
    });
    if (employer && document.body && document.body.getAttribute('data-dashboard') === 'index' && !window.__akkEmployerRedirect) {
      window.__akkEmployerRedirect = 1;
      window.location.replace('/dashboard/my-listings.html');
      return;
    }
    STUDENT_PAGES.forEach(function (key) {
      document.querySelectorAll('[data-nav="' + key + '"], a[href="/dashboard/' + key + '.html"]').forEach(function (a) {
        if (employer) { a.setAttribute('data-student-hidden', '1'); a.style.setProperty('display', 'none', 'important'); }
        else if (a.getAttribute('data-student-hidden') && !a.getAttribute('data-admin-hidden') && !a.getAttribute('data-demo-hidden')) {
          a.style.removeProperty('display'); a.removeAttribute('data-student-hidden');
        }
      });
    });
  }
  function restrictDemoPages() {
    var s = session();
    var isDemo = !!(s && s.demo === true && String(s.email || '').toLowerCase() === 'demo@akillikariyer.com');
    ['member-data', 'test-compare'].forEach(function (key) {
      document.querySelectorAll('[data-nav="' + key + '"], a[href="/dashboard/' + key + '.html"]').forEach(function (a) {
        if (isDemo) { a.style.removeProperty('display'); a.removeAttribute('data-demo-hidden'); }
        else { a.setAttribute('data-demo-hidden', '1'); a.style.setProperty('display', 'none', 'important'); }
      });
    });
    /* Yönetim menüsü ve hesap türü Supabase'de sunucu tarafında doğrulanır. */
    var adminLinks = document.querySelectorAll('[data-nav="admin"], a[href="/dashboard/admin.html"]');
    function showAdmin(ok) {
      adminLinks.forEach(function (a) {
        if (ok) { a.style.removeProperty('display'); a.removeAttribute('data-admin-hidden'); }
        else { a.setAttribute('data-admin-hidden', '1'); a.style.setProperty('display', 'none', 'important'); }
      });
    }
    showAdmin(false);
    if (window.AKKData && window.AKKData.uid()) {
      employerTries = 0;
      window.AKKData.rpc('is_admin', {}).then(function (r) { showAdmin(r === true || r === 'true'); }).catch(function () { showAdmin(false); });
      window.AKKData.list('members', 'user_id=eq.' + window.AKKData.uid() + '&select=account_type')
        .then(function (r) { applyEmployerNav(!!(r && r[0] && r[0].account_type === 'employer')); })
        .catch(function () { applyEmployerNav(false); });
    } else if (employerTries < 4) {
      /* Veri katmanı henüz yüklenmemiş olabilir; kısa süre sonra tekrar dene. */
      employerTries++;
      setTimeout(restrictDemoPages, 500);
    } else {
      applyEmployerNav(false);
    }
  }

  function updateHeader() {
    var s = session();
    var actions = document.querySelector('.header-actions');
    if (!actions) return;
    var loginLink = actions.querySelector('a[href="/login"]');
    var regLink = actions.querySelector('a[href="/register"]');
    if (s) {
      if (loginLink) {
        loginLink.href = '/dashboard/index.html';
        loginLink.textContent = 'Panelim';
        loginLink.setAttribute('aria-label', 'Üye paneli');
      }
      if (regLink) {
        regLink.href = '#';
        regLink.textContent = 'Çıkış Yap';
        regLink.setAttribute('aria-label', 'Çıkış yap');
        regLink.addEventListener('click', function (e) {
          e.preventDefault();
          confirmLogout();
        });
      }
      document.querySelectorAll('.mobile-nav-links a[href="/login"]').forEach(function (a) {
        a.href = '/dashboard/index.html';
        a.innerHTML = '<i data-lucide="layout-dashboard" style="width:16px;height:16px"></i> Panelim';
      });
      document.querySelectorAll('.mobile-nav-links a[href="/register"]').forEach(function (a) {
        a.href = '#';
        a.textContent = 'Çıkış Yap';
        a.addEventListener('click', function (e) { e.preventDefault(); confirmLogout(); });
      });
    } else {
      if (loginLink) loginLink.href = '/access';
      document.querySelectorAll('.mobile-nav-links a[href="/login"]').forEach(function (a) { a.href = '/access'; });
    }
  }

  function initAuthForms() {
    var form = document.querySelector('form.auth-form');
    if (!form) return;
    var isRegister = /register/i.test(location.pathname);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = (form.querySelector('input[name="email"]') || {}).value || '';
      var pw = (form.querySelector('input[name="password"]') || {}).value || '';
      var nameInput = form.querySelector('input[name="name"]');
      var first = (form.querySelector('input[name="first_name"]') || {}).value || '';
      var last = (form.querySelector('input[name="last_name"]') || {}).value || '';
      var accountType = (form.querySelector('select[name="account_type"]') || {}).value || 'job_seeker';
      if (!/^\S+@\S+\.\S+$/.test(email)) { alert('Geçerli bir e-posta adresi girin.'); return; }
      if (!pw || pw.length < 6) { alert('Şifre en az 6 karakter olmalı.'); return; }
      function proceed(tok) {
        var after = function () {
          if (window.MemberData && window.MemberData.ensure) MemberData.ensure(email, nameValue, { registeredAt: new Date().toISOString(), accountType: accountType });
          if (window.SupabaseSync) SupabaseSync.pull();
          location.href = '/dashboard/index.html';
        };
        var fail = function (msg) { alert(msg); };
        var captcha = tok || (window.TurnstileGuard ? TurnstileGuard.token('auth') : '');
        var nameValue = (first + ' ' + last).trim() || (nameInput && nameInput.value ? nameInput.value : friendlyName(email));
        if (window.SBAuth) {
          if (isRegister) {
            SBAuth.signUp(email, pw, nameValue, captcha)
              .then(function (r) {
                if (!r.ok) return fail(r.error);
                if (r.needLogin) return SBAuth.signIn(email, pw, captcha).then(function (r2) { if (!r2.ok) return fail(r2.error); setSession(r2.session); after(); });
                setSession(r.session); after();
              });
          } else {
            SBAuth.signIn(email, pw, captcha).then(function (r) {
              if (!r.ok) return fail(r.error);
              setSession(r.session); after();
            });
          }
          return;
        }
        setSession({
          email: email,
          name: nameValue,
          registeredAt: new Date().toISOString(),
          demo: email.toLowerCase() === 'demo@akillikariyer.com'
        });
        location.href = '/dashboard/index.html';
      }
      ensureCaptcha(function (token) {
        proceed(token);
      });
    });
  }

  function confirmLogout() {
    var old = document.getElementById('akLogoutModal');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.id = 'akLogoutModal';
    wrap.className = 'ak-logout-overlay';
    wrap.innerHTML = '<div class="ak-logout-box" role="dialog" aria-modal="true" aria-labelledby="akLogoutTitle">' +
      '<div class="ak-logout-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></div>' +
      '<h3 id="akLogoutTitle">Hesaptan çıkmak istiyor musunuz?</h3>' +
      '<p>Çıkış yaptığınızda üye paneline tekrar giriş yapmanız gerekir. CV ve test verileriniz bu cihazda güvenle saklanmaya devam eder.</p>' +
      '<div class="ak-logout-actions"><button type="button" class="ak-logout-back">Hayır, geri dön</button><button type="button" class="ak-logout-yes">Evet, çıkış yap</button></div></div>';
    document.body.appendChild(wrap);
    function close() { wrap.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    wrap.querySelector('.ak-logout-back').addEventListener('click', close);
    wrap.querySelector('.ak-logout-yes').addEventListener('click', function () { clearSession(); location.href = '/?cikis=1'; });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    document.addEventListener('keydown', onKey);
    setTimeout(function () { wrap.querySelector('.ak-logout-back').focus(); }, 40);
    return false;
  }

  function initLogout() {
    // Dinamik olarak oluşturulan panel içerikleri için delege edilmiş dinleyici
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('[data-logout], a[href="/logout"], a[href="/logout.html"]');
      if (!b) return;
      e.preventDefault();
      confirmLogout();
    });
  }

  function initDashboard() {
    var page = document.body.getAttribute('data-dashboard');
    if (!page) return;
    var s = session();
    var gate = document.getElementById('authGate');
    if (!s) {
      if (gate) gate.style.display = 'flex';
      return;
    }
    if (gate) gate.style.display = 'none';
    document.querySelectorAll('[data-user-name]').forEach(function (n) { n.textContent = s.name || friendlyName(s.email); });
    document.querySelectorAll('[data-user-email]').forEach(function (n) { n.textContent = s.email; });
    var initials = (s.name || 'AK').split(' ').map(function (x) { return x[0]; }).slice(0, 2).join('').toLocaleUpperCase('tr-TR');
    document.querySelectorAll('[data-user-initials]').forEach(function (n) { n.textContent = initials; });
    var active = document.querySelector('[data-nav="' + page + '"]');
    if (active) active.classList.add('is-active');
    injectSideLogout();
  }

  function injectSideLogout() {
    var side = document.getElementById('panel-side');
    if (!side || document.getElementById('panelSideLogout')) return;
    var box = document.createElement('div');
    box.id = 'panelSideLogout';
    box.className = 'panel-side-logout';
    box.innerHTML = '<button type="button" data-logout aria-label="Hesaptan çık">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>' +
      '<span>Hesaptan çık</span></button>';
    var back = Array.prototype.filter.call(side.querySelectorAll('a[href="/"]'), function (a) {
      return /siteye dön/i.test(a.textContent || '');
    })[0];
    if (back) side.insertBefore(box, back);
    else side.appendChild(box);
  }

  function initDemoLoginButton() {
    var gateBox = document.querySelector('#authGate .box');
    if (window.TurnstileGuard && gateBox && !gateBox.querySelector('.bot-check')) {
      var box = document.createElement('div');
      box.className = 'bot-check';
      box.setAttribute('data-form', 'auth');
      box.setAttribute('role', 'checkbox');
      box.setAttribute('aria-checked', 'false');
      box.tabIndex = 0;
      gateBox.insertBefore(box, gateBox.querySelector('.panel-actions') || null);
      setTimeout(function () { TurnstileGuard.render(); }, 50);
    }
    document.querySelectorAll('[data-demo-login]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (window.SBAuth) {
          ensureCaptcha(function (cap) {
            SBAuth.signIn('demo@akillikariyer.com', 'Demo!2345', cap).then(function (r) {
              if (!r.ok) { alert(r.error); return; }
              setSession(r.session);
              if (window.SupabaseSync) SupabaseSync.pull();
              location.href = '/dashboard/index.html';
            });
          });
          return;
        }
        setSession({ email: 'demo@akillikariyer.com', name: 'Demo Kullanıcı', demo: true, registeredAt: new Date().toISOString() });
        location.href = '/dashboard/index.html';
      });
    });
  }

  function googleModal() {
    var old = document.getElementById('akGoogleModal');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.id = 'akGoogleModal';
    wrap.className = 'ak-google-overlay';
    wrap.innerHTML = '<div class="ak-google-box" role="dialog" aria-modal="true" aria-labelledby="akGoogleTitle">' +
      '<button type="button" class="ak-google-close" aria-label="Kapat">✕</button>' +
      '<div class="ak-google-logo"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.1 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.9 24.6c0-1.6-.1-2.8-.4-4H24v8.6h12.8c-.5 3-2.1 5.6-4.6 7.3l7.3 5.7c4.3-4 7.4-9.8 7.4-17.6z"/><path fill="#FBBC05" d="M10.4 28.7A14.4 14.4 0 0 1 9.7 24c0-1.6.3-3.2.7-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.2 0 11.5-2 15.3-5.6l-7.3-5.7c-2 1.4-4.7 2.2-8 2.2-6.4 0-11.7-3.6-13.6-8.9l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/></svg></div>' +
      '<h3 id="akGoogleTitle">Google ile devam et</h3>' +
      '<p>Google hesabınla hızlıca giriş yapabilir veya yeni hesap oluşturabilirsin.</p>' +
      '<form class="ak-google-form"><label>Gmail adresi<input type="email" required maxlength="190" placeholder="ornek@gmail.com" autocomplete="email"></label>' +
      '<div class="ak-google-error" hidden>Bu alan için geçerli bir Gmail adresi girin (örnek@gmail.com).</div>' +
      '<button type="submit" class="ak-google-primary">Google ile devam et →</button></form>' +
      '<div class="ak-google-sep"><span>veya</span></div>' +
      '<a class="ak-google-create" href="https://accounts.google.com/signup/v2/createaccount?service=mail&continue=https%3A%2F%2Fmail.google.com%2Fmail%2F" target="_blank" rel="noopener">Yeni Gmail hesabı oluştur ↗</a>' +
      '<p class="ak-google-note">Bu statik sürümde Google bağlantısı demo akışıyla çalışır. Gerçek OAuth entegrasyonu için Google istemci kimliği gereklidir.</p></div>';
    document.body.appendChild(wrap);
    var input = wrap.querySelector('input'), err = wrap.querySelector('.ak-google-error');
    function close() { wrap.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    wrap.querySelector('.ak-google-close').addEventListener('click', close);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    document.addEventListener('keydown', onKey);
    wrap.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var email = input.value.trim().toLowerCase();
      if (!/^[^\s@]+@(gmail\.com|googlemail\.com)$/.test(email)) { err.hidden = false; input.focus(); return; }
      err.hidden = true;
      var name = friendlyName(email);
      var pw = 'Gg' + Math.random().toString(36).slice(2) + '!A1';
      if (window.SBAuth) {
        ensureCaptcha(function (cap) {
          SBAuth.signUp(email, pw, name, cap).then(function (r) {
            if (!r.ok) return alert(r.error);
            if (r.needLogin) return SBAuth.signIn(email, pw, cap).then(function (r2) {
              if (!r2.ok) return alert(r2.error);
              setSession(r2.session); if (window.SupabaseSync) SupabaseSync.pull();
              close(); location.href = '/dashboard/index.html';
            });
            setSession(r.session); if (window.SupabaseSync) SupabaseSync.pull();
            close(); location.href = '/dashboard/index.html';
          });
        });
        return;
      }
      setSession({ email: email, name: name, demo: email === 'demo@akillikariyer.com',
        registeredAt: new Date().toISOString(), provider: 'google' });
      close();
      location.href = '/dashboard/index.html';
    });
    setTimeout(function () { input.focus(); }, 60);
  }

  function initGoogleAuth() {
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('[data-google-auth]');
      if (!b) return;
      e.preventDefault();
      if (window.AKGoogleAuth && window.AKGoogleAuth.configured()) window.AKGoogleAuth.signIn();
      else googleModal();
    });
  }

  function initMemberOnly() {
    var s = session();
    document.querySelectorAll('a[href="/career-test"], a[href="/career-test/"], [data-member-only]').forEach(function (el) {
      var target = el.closest('li') || el;
      if (!s) {
        target.setAttribute('data-ct-hidden', '1');
        target.style.setProperty('display', 'none', 'important');
      } else if (target.getAttribute('data-ct-hidden')) {
        target.style.removeProperty('display');
        target.removeAttribute('data-ct-hidden');
      }
    });
    var gate = document.getElementById('ctGate');
    if (gate) gate.style.display = s ? 'none' : 'flex';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else { run(); }

  function run() {
    updateHeader();
    initAuthForms();
    initGoogleAuth();
    initLogout();
    initDemoLoginButton();
    initDashboard();
    initMemberOnly();
    restrictDemoPages();
    window.addEventListener('akk-auth-changed', restrictDemoPages);
    if (window.lucide) window.lucide.createIcons();
  }

  window.AKSession = { get: session, set: setSession, clear: clearSession, name: friendlyName };
  window.AKConfirmLogout = confirmLogout;
  window.AKGoogleDemo = googleModal;
})();
