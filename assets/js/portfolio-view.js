/* Herkese açık portfolyo sayfası — giriş gerekmez, token ile Supabase RPC çağırır. */
(function () {
  'use strict';

  var D = window.AKKData;
  var U = window.AKKUI;
  var root = document.getElementById('pvRoot');

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ic(n) { return '<i data-lucide="' + n + '"></i>'; }
  function safeUrl(v) { var s = String(v == null ? '' : v).trim(); return /^https?:\/\//i.test(s) ? s : ''; }
  function refresh() { if (U) U.refreshIcons(); else if (window.lucide) window.lucide.createIcons(); }
  function initialAvatar(name) {
    var parts = String(name || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2);
    return (parts.length ? parts.map(function (p) { return p.charAt(0); }).join('') : '?').toLocaleUpperCase('tr-TR');
  }
  function param(name) {
    var m = new RegExp('(?:\\?|&)' + name + '=([^&#]*)').exec(window.location.search);
    try { return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''; } catch (e) { return m ? m[1] : ''; }
  }
  function siteDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }

  function setPaperTheme(theme) {
    document.querySelectorAll('.pv-paper').forEach(function (el) {
      el.setAttribute('data-theme', (theme === 'dark' || siteDark()) ? 'dark' : 'light');
    });
  }
  function toggleTheme() {
    var dark = !siteDark();
    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('akk-theme', dark ? 'dark' : 'light'); } catch (e) {}
    if (root) setPaperTheme(root.getAttribute('data-portfolio-theme') || '');
    var btn = document.getElementById('pvThemeBtn');
    if (btn) btn.setAttribute('aria-label', dark ? 'Açık temaya geç' : 'Koyu temaya geç');
    refresh();
  }

  function loadingHtml() {
    return '<div class="ak-module pv-wrap">' +
      '<div class="ak-card" style="max-width:780px;margin:40px auto">' + (U ? U.skeleton(3) : '') + '</div></div>';
  }
  function notFoundHtml(detail) {
    return '<div class="ak-module pv-wrap"><div class="pv-notfound">' +
      '<div class="pv-notfound-ic">' + ic('search-x') + '</div>' +
      '<h1>Portfolyo bulunamadı</h1>' +
      '<p>' + esc(detail || 'Bu bağlantı geçersiz, portfolyo özel yapılmış veya kaldırılmış olabilir.') + '</p>' +
      '<a class="ak-btn primary" href="/">' + ic('home') + ' Ana sayfaya dön</a>' +
      '</div></div>';
  }

  function pickPortfolio(res) {
    if (!res) return null;
    if (Array.isArray(res)) return res[0] || null;
    if (res.portfolio && typeof res.portfolio === 'object') return res.portfolio;
    if (res.profile && typeof res.profile === 'object') return res.profile;
    if (res.portfolios && typeof res.portfolios === 'object' && !Array.isArray(res.portfolios)) return res.portfolios;
    if (res.data && typeof res.data === 'object' && !Array.isArray(res.data)) return res.data;
    return res;
  }
  function pickProjects(res, p) {
    var a = (res && (res.projects || res.portfolio_projects)) || (p && (p.projects || p.portfolio_projects));
    return Array.isArray(a) ? a : [];
  }
  function sortProjects(list) {
    return list.slice().sort(function (a, b) {
      var x = Number(a.sort_order || 0), y = Number(b.sort_order || 0);
      return x === y ? String(a.created_at || '').localeCompare(String(b.created_at || '')) : x - y;
    });
  }
  function itemsHtml(title, iconName, items) {
    if (!items.length) return '';
    return '<section class="pv-section"><h2>' + esc(title) + '</h2><ul class="ak-list">' + items.join('') + '</ul></section>';
  }
  function itemHtml(title, sub, dates, desc) {
    return '<li><span class="ak-dot"></span><div style="flex:1">' +
      '<div class="pv-item-title">' + esc(title) + '</div>' +
      (sub ? '<div class="ak-muted pv-item-sub">' + esc(sub) + '</div>' : '') +
      (dates ? '<div class="ak-muted pv-item-date">' + esc(dates) + '</div>' : '') +
      (desc ? '<p class="pv-item-desc">' + esc(desc) + '</p>' : '') +
      '</div></li>';
  }
  function tagRow(values) {
    return '<div class="pv-links">' + values.filter(Boolean).join('') + '</div>';
  }

  function render(data) {
    var res = data || {};
    var p = pickPortfolio(res) || {};
    var projects = sortProjects(pickProjects(res, p));
    var theme = p.theme || 'modern';
    var dark = theme === 'dark' || siteDark();
    var paperStyle = dark ? 'background:#0F1E33;' :
      theme === 'modern' ? 'background:linear-gradient(165deg,#EFFDFB,#FFFFFF 55%);' :
        theme === 'classic' ? 'background:#FFFDF7;' : 'background:#FFFFFF;';
    var photo = safeUrl(p.photo_url);
    var avatar = photo ? '<img class="pv-photo" src="' + esc(photo) + '" alt="' + esc(p.full_name) + '">' :
      '<div class="pv-photo pv-letter">' + esc(initialAvatar(p.full_name)) + '</div>';

    var contact = (p.contact && typeof p.contact === 'object' && !Array.isArray(p.contact)) ? p.contact : {};
    var social = (p.social && typeof p.social === 'object' && !Array.isArray(p.social)) ? p.social : {};
    var contacts = [];
    if (contact.email) contacts.push('<span class="ak-tag">' + ic('mail') + ' ' + esc(contact.email) + '</span>');
    if (contact.phone) contacts.push('<span class="ak-tag">' + ic('phone') + ' ' + esc(contact.phone) + '</span>');
    if (contact.city) contacts.push('<span class="ak-tag">' + ic('map-pin') + ' ' + esc(contact.city) + '</span>');
    var socialLinks = [['github', 'GitHub'], ['linkedin', 'LinkedIn'], ['twitter', 'X'], ['website', 'Web sitesi']].map(function (s) {
      var u = safeUrl(social[s[0]]);
      return u ? '<a class="pv-social" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(s[1]) + ' ↗</a>' : '';
    });

    var exp = (Array.isArray(p.experience) ? p.experience : []).map(function (x) {
      return itemHtml([x.role, x.company].filter(Boolean).join(' · ') || 'Deneyim', '',
        [x.start, x.end].filter(Boolean).join(' — '), x.description);
    });
    var edu = (Array.isArray(p.education) ? p.education : []).map(function (x) {
      return itemHtml(x.school || 'Eğitim', [x.degree, x.field].filter(Boolean).join(' · '),
        [x.start, x.end].filter(Boolean).join(' — '), x.description);
    });
    var certs = (Array.isArray(p.certificates) ? p.certificates : []).map(function (x) {
      var link = safeUrl(x.link);
      return '<li><span class="ak-dot"></span><div style="flex:1"><div class="pv-item-title">' + esc(x.name || 'Sertifika') + '</div>' +
        '<div class="ak-muted pv-item-sub">' + esc([x.issuer, x.year].filter(Boolean).join(' · ')) + '</div>' +
        (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer" class="pv-mini-link">Doğrulamayı gör ↗</a>' : '') + '</div></li>';
    });
    var skills = (Array.isArray(p.skills) ? p.skills : []).map(function (x) {
      return '<span class="ak-tag">' + esc(x.name || 'Beceri') + (x.level ? ' · ' + esc(x.level) : '') + '</span>';
    }).join('');
    var projectCards = projects.map(function (pr) {
      var img = safeUrl(pr.image_url), link = safeUrl(pr.link);
      var tags = (Array.isArray(pr.tags) ? pr.tags : []).map(function (t) { return '<span class="ak-tag">' + esc(t) + '</span>'; }).join('');
      return '<article class="ak-card pv-project">' +
        (img ? '<img src="' + esc(img) + '" alt="" class="pv-project-img" loading="lazy">' : '') +
        '<div class="pv-project-body"><h3>' + esc(pr.title || 'Proje') + '</h3>' +
        (pr.description ? '<p>' + esc(pr.description) + '</p>' : '') +
        '<div class="pv-links">' + tags + '</div>' +
        (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer" class="pv-mini-link">Projeyi gör ↗</a>' : '') +
        '</div></article>';
    }).join('');

    var html = '<div class="ak-module pv-wrap">' +
      '<div class="ak-portfolio-paper pv-paper" data-theme="' + (dark ? 'dark' : 'light') + '" style="' + paperStyle + '">' +
      '<div class="pv-hero">' + avatar + '<div class="pv-hero-text">' +
      '<span class="pv-kicker">KARİYER PORTFOLYOSU</span><h1>' + esc(p.full_name || 'Portfolyo') + '</h1>' +
      (p.headline ? '<p class="pv-headline">' + esc(p.headline) + '</p>' : '') +
      (contacts.length ? '<div style="margin-top:12px">' + tagRow(contacts) + '</div>' : '') +
      (socialLinks.length ? '<div style="margin-top:6px">' + tagRow(socialLinks) + '</div>' : '') +
      '</div></div>' +
      (p.summary ? '<section class="pv-section"><h2>Hakkımda</h2><p class="pv-summary">' + esc(p.summary) + '</p></section>' : '') +
      itemsHtml('Deneyim', 'briefcase', exp) +
      itemsHtml('Eğitim', 'graduation-cap', edu) +
      (skills ? '<section class="pv-section"><h2>Beceriler</h2><div class="pv-links">' + skills + '</div></section>' : '') +
      (projectCards ? '<section class="pv-section"><h2>Projeler</h2><div class="pv-grid">' + projectCards + '</div></section>' : '') +
      itemsHtml('Sertifikalar', 'award', certs) +
      '</div></div>';

    root.innerHTML = html;
    root.setAttribute('data-portfolio-theme', theme);
    setPaperTheme(theme);
    refresh();
  }

  function start() {
    var token = param('token');
    if (!root) return;
    root.innerHTML = loadingHtml();
    refresh();
    var themeBtn = document.getElementById('pvThemeBtn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    var printBtn = document.getElementById('pvPrintBtn');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
    if (!token) { root.innerHTML = notFoundHtml('Bağlantıda bir portfolyo kodu bulunamadı.'); refresh(); return; }
    if (!D) { root.innerHTML = notFoundHtml('Portfolyo servisi şu anda kullanılamıyor.'); refresh(); return; }
    D.rpc('get_public_portfolio', { p_token: token }).then(function (res) {
      var p = pickPortfolio(res);
      if (!p || (p.visibility && p.visibility === 'private')) {
        root.innerHTML = notFoundHtml('Bu portfolyo özel yapılmış veya bağlantı artık geçerli değil.');
        refresh(); return;
      }
      render(res);
    }).catch(function () {
      root.innerHTML = notFoundHtml('Portfolyo yüklenemedi. Bağlantıyı kontrol edip tekrar deneyin.');
      refresh();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
