/* Üye verileri — CV ve test cevapları (statik demo veri katmanı) */
(function () {
  'use strict';
  var KEY = 'akk_vault_9f3c2';
  var OLD_KEY = 'akk_members_v1';
  var DEMO_EMAIL = 'demo@akillikariyer.com';
  var SITE_SUFFIX = /^akillikariyer(\.|-site).*\.workers\.dev$/.test(location.hostname) ? '_cf' : '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function b64e(str) {
    var b = new TextEncoder().encode(str), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  }
  function b64d(str) {
    var b = atob(str), a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return new TextDecoder().decode(a);
  }
  function raw() {
    var stored = localStorage.getItem(KEY);
    if (stored) { try { var v = JSON.parse(b64d(stored)); if (Array.isArray(v)) return v; } catch (e) {} }
    var old = localStorage.getItem(OLD_KEY);
    if (old) { try { var o = JSON.parse(old); if (Array.isArray(o)) { set(o); localStorage.removeItem(OLD_KEY); return o; } } catch (e) {} }
    return seed();
  }
  function set(list) { try { localStorage.setItem(KEY, b64e(JSON.stringify(list))); } catch (e) {} }
  function setRemote(list) { set(list); }
  function mergeRemote(list) {
    var cur = raw();
    list.forEach(function (r) {
      var i = -1;
      cur.forEach(function (x, n) { if (x.email === r.email) i = n; });
      if (i >= 0) cur[i] = r; else cur.push(r);
    });
    set(cur);
  }
  function isDemo() {
    var s = currentUser();
    return !!(s && s.demo === true && String(s.email || '').toLowerCase() === DEMO_EMAIL);
  }
  /** Herkese açık erişim: demo hesabı tüm kayıtları, normal üye yalnızca kendi kaydını alır. */
  function get() {
    var list = raw(), me = identity().email;
    if (isDemo()) return list;
    return me ? list.filter(function (x) { return x.email === me; }) : [];
  }
  function all() { return isDemo() ? raw() : []; }
  function current() {
    var me = identity().email;
    return me ? raw().filter(function (x) { return x.email === me; })[0] || null : null;
  }
  /** Yalnızca hesap değiştirme için kimlik listesi (CV/test verisi içermez). */
  function identities() {
    return raw().map(function (m) {
      return { email: m.email, name: m.name, demo: !!m.demo, provider: m.provider || '', registeredAt: m.registeredAt || '' };
    });
  }
  function seed() {
    var d = new Date().toLocaleString('tr-TR');
    var list = [
      { id: 'm1', name: 'Elif Kaya', email: 'elif@ornek.com', demo: false, cv: { name: 'Elif Kaya', email: 'elif@ornek.com', phone: '+90 532 111 22 33', city: 'İzmir', edu: 'Bilgisayar Mühendisliği, Lisans', skills: 'JavaScript, HTML, CSS, Analitik düşünme', summary: 'Front-end geliştirici olarak deneyim kazanmak istiyorum.' }, tests: {
        career: [{ date: d, score: 78, answers: [{ q: 'Yeni bir yazılım aracını öğrenmek keyif verir.', a: '4' }, { q: 'Bir topluluk önünde fikrini anlatmak kolaydır.', a: '3' }, { q: 'Karmaşık problemi parçalara ayırıp çözmeyi severim.', a: '5' }] }],
        interview: [{ date: d, score: 75, answers: [{ q: 'Mülakatı nasıl hazırlandınız?', a: 'Şirketi araştırdım ve örnekler hazırladım.', correct: true }, { q: 'Bir takım çatışmasını nasıl çözdünüz?', a: 'Bilmiyorum.', correct: false }, { q: 'En çok zorlandığınız proje?', a: 'Zaman baskısını planlayarak yönettim.', correct: true }] }]
      } },
      { id: 'm2', name: 'Mert Yılmaz', email: 'mert@ornek.com', demo: false, cv: { name: 'Mert Yılmaz', email: 'mert@ornek.com', phone: '+90 533 444 55 66', city: 'Ankara', edu: 'İşletme, Lisans', skills: 'Pazarlama, İletişim, Proje yönetimi', summary: 'Pazarlama alanında kariyer hedefliyorum.' }, tests: {
        career: [{ date: d, score: 64, answers: [{ q: 'Yeni bir yazılım aracını öğrenmek keyif verir.', a: '2' }, { q: 'Bir topluluk önünde fikrini anlatmak kolaydır.', a: '5' }, { q: 'Karmaşık problemi parçalara ayırıp çözmeyi severim.', a: '3' }] }],
        interview: [{ date: d, score: 58, answers: [{ q: 'Mülakatı nasıl hazırlandınız?', a: 'Kısa bir hazırlık yaptım.', correct: false }, { q: 'Bir takım çatışmasını nasıl çözdünüz?', a: 'Önce tarafları dinledim, ortak çözüm buldum.', correct: true }, { q: 'En çok zorlandığınız proje?', a: 'Erteleme','correct': false }] }]
      } },
      { id: 'm3', name: 'Zeynep Aydın', email: 'zeynep@ornek.com', demo: false, cv: { name: 'Zeynep Aydın', email: 'zeynep@ornek.com', phone: '+90 555 777 88 99', city: 'İstanbul', edu: 'Halkla İlişkiler, Lisans', skills: 'İletişim, Yaratıcılık, Sosyal medya', summary: 'Kurumsal iletişim uzmanı olmak istiyorum.' }, tests: {
        personality: [{ date: d, score: 82, answers: [{ q: 'Sıra dışı fikirler üretmek keyif verir.', a: '5' }, { q: 'Yeni insanlarla sohbet etmek beni mutlu eder.', a: '4' }] }]
      } }
    ];
    set(list);
    return list;
  }
  function currentUser() {
    try { return JSON.parse(localStorage.getItem('akk_session' + SITE_SUFFIX) || '{}'); } catch (e) { return {}; }
  }
  function memberFor(email, name) {
    var list = raw();
    var m = list.filter(function (x) { return x.email === email; })[0];
    if (!m) { m = { id: 'u' + Date.now(), name: name || email, email: email, demo: true, cv: {}, tests: {} }; list.push(m); set(list); }
    return m;
  }
  /** Gerçek üye kaydı/girişi olduğunda üye listesine ekler. */
  function ensure(email, name, meta) {
    if (!email) return null;
    var list = raw(), m = list.filter(function (x) { return x.email === email; })[0];
    if (!m) {
      m = { id: 'u' + Date.now(), name: name || friendly(email), email: email,
            demo: email.toLowerCase() === 'demo@akillikariyer.com',
            accountType: (meta && meta.accountType) || 'job_seeker',
            registeredAt: meta && meta.registeredAt ? meta.registeredAt : new Date().toISOString(),
            cv: {}, tests: {} };
      list.push(m);
      set(list);
    } else {
      if (name && !m.name) m.name = name;
      if (meta && meta.accountType) m.accountType = meta.accountType;
      if (meta && meta.registeredAt && !m.registeredAt) m.registeredAt = meta.registeredAt;
      set(list);
    }
    return m;
  }
  function friendly(email) {
    return String(email || '').split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, function (c) { return c.toLocaleUpperCase('tr-TR'); }) || 'Üye';
  }
  function changed(email) {
    if (window.dispatchEvent && window.CustomEvent) {
      window.dispatchEvent(new CustomEvent('akk-member-data-changed', { detail: { email: email } }));
    }
  }
  function put(list, m) {
    var idx = -1;
    list.forEach(function (x, i) { if (x.email === m.email) idx = i; });
    if (idx >= 0) list[idx] = m; else list.push(m);
    set(list);
    changed(m.email);
  }
  function identity() {
    var u = currentUser();
    return { email: u.email || '', name: u.name || '' };
  }
  /** Giriş yapan üyenin kaydedilmiş CV bilgileri (yoksa null). */
  function currentCV() {
    var id = identity();
    if (!id.email) return null;
    var m = raw().filter(function (x) { return x.email === id.email; })[0];
    return m && m.cv && Object.keys(m.cv).length ? m.cv : null;
  }
  function saveCV(cv) {
    var id = identity();
    var email = id.email || String(cv.email || '').trim();
    if (!email) return null;
    var list = raw();
    var m = list.filter(function (x) { return x.email === email; })[0] || {
      id: 'u' + Date.now(), name: id.name || cv.name || friendly(email), email: email,
      demo: email.toLowerCase() === 'demo@akillikariyer.com',
      registeredAt: new Date().toISOString(), cv: {}, tests: {}
    };
    m.name = cv.name || m.name;
    m.cv = Object.assign({}, m.cv || {}, cv, { updatedAt: new Date().toISOString() });
    put(list, m);
    return m.cv;
  }
  /** Profil sayfasındaki kişisel bilgileri de üye kaydına yazar. */
  function saveProfile(p) {
    var id = identity();
    if (!id.email) return null;
    var list = raw();
    var m = list.filter(function (x) { return x.email === id.email; })[0];
    if (!m) return null;
    m.name = p.name != null ? p.name : m.name;
    m.cv = Object.assign({}, m.cv || {}, {
      name: p.name != null ? p.name : (m.cv.name || m.name),
      phone: p.phone != null ? p.phone : (m.cv.phone || ''),
      city: p.city != null ? p.city : (m.cv.city || ''),
      interest: p.interest != null ? p.interest : (m.cv.interest || ''),
      bio: p.bio != null ? p.bio : (m.cv.bio || ''),
      updatedAt: new Date().toISOString()
    });
    put(list, m);
    return m.cv;
  }
  function addTest(key, attempt) {
    var u = currentUser();
    if (!u.email) return;
    var m = memberFor(u.email, u.name);
    if (!m.tests) m.tests = {};
    if (!Array.isArray(m.tests[key])) m.tests[key] = [];
    m.tests[key].push(attempt);
    if (m.tests[key].length > 6) m.tests[key] = m.tests[key].slice(-6);
    var list = raw(), idx = -1;
    list.forEach(function (x, i) { if (x.email === u.email) idx = i; });
    if (idx >= 0) list[idx] = m; else list.push(m);
    set(list);
    changed(u.email);
  }
  window.MemberData = { get: get, all: all, current: current, identities: identities, isDemo: isDemo, ensure: ensure, currentCV: currentCV, saveCV: saveCV, saveProfile: saveProfile, addTest: addTest, seed: seed, esc: esc, setRemote: setRemote, mergeRemote: mergeRemote };
})();
