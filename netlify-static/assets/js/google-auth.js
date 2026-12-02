/* Gerçek Google (Gmail) kimlik doğrulaması — Google Identity Services */
(function () {
  'use strict';
  var CID = String(window.AK_GOOGLE_CLIENT_ID || '').trim();
  var ready = false;

  function loadGIS(done) {
    if (window.google && window.google.accounts) { done(); return; }
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = function () { done(); };
    s.onerror = function () { done(); };
    document.head.appendChild(s);
  }

  function decodeCredential(cred) {
    try {
      var p = String(cred).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(decodeURIComponent(escape(atob(p))));
    } catch (e) { return null; }
  }

  function finish(profile) {
    if (!profile || !profile.email) return;
    var email = String(profile.email).toLowerCase();
    var name = profile.name || email.split('@')[0];
    if (window.AKSession) {
      window.AKSession.set({
        email: email,
        name: name,
        demo: email === 'demo@akillikariyer.com',
        registeredAt: new Date().toISOString(),
        provider: 'google',
        googleSub: profile.sub || ''
      });
    }
    location.href = '/dashboard/index.html';
  }

  function init() {
    if (!CID || !window.google || !window.google.accounts) return;
    try {
      window.google.accounts.id.initialize({
        client_id: CID,
        callback: function (r) { finish(decodeCredential(r.credential)); },
        ux_mode: 'popup',
        auto_select: false
      });
      // Tarayıcıda oturum açık bir Gmail hesabı varsa hesabı seçip bağlanmasını sunar.
      window.google.accounts.id.prompt(function () {});
    } catch (e) {}
    ready = true;
  }

  function signIn() {
    if (!CID) {
      if (window.AKGoogleDemo) window.AKGoogleDemo();
      else location.href = 'https://accounts.google.com/signin/v2/identifier?continue=https%3A%2F%2Fmail.google.com%2Fmail%2F';
      return;
    }
    if (!ready || !window.google || !window.google.accounts) {
      loadGIS(function () { init(); requestAccount(); });
      return;
    }
    requestAccount();
  }

  function requestAccount() {
    try {
      var client = window.google.accounts.oauth2.initTokenClient({
        client_id: CID,
        scope: 'openid email profile',
        ux_mode: 'popup',
        callback: function (resp) {
          if (!resp || resp.error || !resp.access_token) return;
          fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { 'Authorization': 'Bearer ' + resp.access_token }
          }).then(function (r) { return r.json(); }).then(finish).catch(function () {});
        }
      });
      client.requestAccessToken({ prompt: 'select_account' });
    } catch (e) {
      try { window.google.accounts.id.prompt(function () {}); } catch (e2) {}
    }
  }

  window.AKGoogleAuth = { signIn: signIn, configured: function () { return !!CID; } };

  if (CID) loadGIS(init);
})();
