/* Netlify statik sürüm: oturum, üye alanı ve ortak davranışlar */
(function () {
  'use strict';

  var KEY = 'akk_session';
  var base = '/';

  function session() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function setSession(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
    if (window.MemberData && data && data.email) {
      MemberData.ensure(data.email, data.name, { registeredAt: data.registeredAt });
    }
  }
  function clearSession() { localStorage.removeItem(KEY); }

  function friendlyName(email) {
    if (!email) return 'Misafir';
    var n = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    return n.replace(/\b\w/g, function (c) { return c.toLocaleUpperCase('tr-TR'); }) || 'Üye';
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
      if (!/^\S+@\S+\.\S+$/.test(email)) { alert('Geçerli bir e-posta adresi girin.'); return; }
      if (!pw || pw.length < 6) { alert('Şifre en az 6 karakter olmalı.'); return; }
      setSession({
        email: email,
        name: (first + ' ' + last).trim() || (nameInput && nameInput.value ? nameInput.value : friendlyName(email)),
        registeredAt: new Date().toISOString(),
        demo: email.toLowerCase() === 'demo@akillikariyer.com'
      });
      location.href = '/dashboard/index.html';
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
    document.querySelectorAll('[data-demo-login]').forEach(function (b) {
      b.addEventListener('click', function () {
        setSession({ email: 'demo@akillikariyer.com', name: 'Demo Kullanıcı', demo: true, registeredAt: new Date().toISOString() });
        location.href = '/dashboard/index.html';
      });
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
    initLogout();
    initDemoLoginButton();
    initDashboard();
    initMemberOnly();
    restrictDemoPages();
    if (window.lucide) window.lucide.createIcons();
  }

  window.AKSession = { get: session, set: setSession, clear: clearSession, name: friendlyName };
  window.AKConfirmLogout = confirmLogout;
})();
