/* Portfolyo Oluşturucu — AKKPages.portfolio modülü.
   panel.js bu modülü render() + bind() sırasıyla çağırır; tüm veri işlemleri AKKData üzerinden yapılır. */
(function () {
  'use strict';

  window.AKKPages = window.AKKPages || {};
  var D = window.AKKData;
  var U = window.AKKUI;

  function ic(n, st) { return '<i data-lucide="' + n + '"' + (st ? ' style="' + st + '"' : '') + '></i>'; }
  function esc(v) { return U ? U.esc(v) : String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m, k) { if (U) U.toast(m, k); }
  function refresh() { if (U) U.refreshIcons(); }
  function mount(html) { var c = document.getElementById('panelContent'); if (c) { c.innerHTML = html; refresh(); } }

  var THEMES = [
    ['modern', 'Modern', '#16B8B0'],
    ['classic', 'Klasik', '#1C466D'],
    ['dark', 'Koyu', '#142B4A'],
    ['minimal', 'Minimal', '#94A3B8']
  ];
  var VISIBILITY = [
    ['private', 'Özel — sadece ben'],
    ['unlisted', 'Bağlantıyla — bilenler görür'],
    ['public', 'Herkese açık']
  ];
  var LIST_DEFS = {
    education: { title: 'Eğitim', icon: 'graduation-cap', fields: [
      { k: 'school', label: 'Okul / Üniversite', ph: 'Örn. Boğaziçi Üniversitesi', full: true },
      { k: 'degree', label: 'Derece', ph: 'Lisans' },
      { k: 'field', label: 'Bölüm', ph: 'Bilgisayar Mühendisliği' },
      { k: 'start', label: 'Başlangıç', ph: '2018' },
      { k: 'end', label: 'Bitiş', ph: '2022' },
      { k: 'description', label: 'Açıklama', type: 'textarea', full: true, ph: 'Bölümle ilgili kısa bir not…' }
    ] },
    experience: { title: 'Deneyim', icon: 'briefcase', fields: [
      { k: 'role', label: 'Pozisyon', ph: 'Front-End Geliştirici' },
      { k: 'company', label: 'Şirket / Kurum', ph: 'Örn. Acme' },
      { k: 'start', label: 'Başlangıç', ph: 'Oca 2023' },
      { k: 'end', label: 'Bitiş', ph: 'Devam ediyor' },
      { k: 'description', label: 'Açıklama', type: 'textarea', full: true, ph: 'Yaptığın işleri ve etkini kısaca anlat…' }
    ] },
    skills: { title: 'Beceriler', icon: 'layers', fields: [
      { k: 'name', label: 'Beceri', ph: 'JavaScript' },
      { k: 'level', label: 'Seviye', type: 'select', opts: ['Başlangıç', 'Orta', 'İleri', 'Uzman'] }
    ] },
    certificates: { title: 'Sertifikalar', icon: 'award', fields: [
      { k: 'name', label: 'Sertifika', ph: 'AWS Cloud Practitioner', full: true },
      { k: 'issuer', label: 'Veren kurum', ph: 'Amazon' },
      { k: 'year', label: 'Yıl', ph: '2024' },
      { k: 'link', label: 'Doğrulama bağlantısı', ph: 'https://…', full: true }
    ] }
  };

  function defaults() {
    return {
      id: null, slug: '', share_token: '', full_name: '', headline: '', photo_url: '', summary: '',
      education: [], experience: [], skills: [], social: {}, certificates: [], contact: {},
      theme: 'modern', visibility: 'private'
    };
  }
  function clone(o) { try { return JSON.parse(JSON.stringify(o || {})); } catch (e) { return defaults(); } }
  function arr(v) {
    if (Array.isArray(v)) return v.map(function (x) { return (x && typeof x === 'object') ? clone(x) : { name: String(x == null ? '' : x) }; });
    return [];
  }
  function obj(v) { return (v && typeof v === 'object' && !Array.isArray(v)) ? clone(v) : {}; }
  function normalize(p) {
    var d = defaults();
    p = p || {};
    d.id = p.id || null;
    d.slug = p.slug || '';
    d.share_token = p.share_token || '';
    d.full_name = p.full_name || '';
    d.headline = p.headline || '';
    d.photo_url = p.photo_url || '';
    d.summary = p.summary || '';
    d.education = arr(p.education);
    d.experience = arr(p.experience);
    d.skills = arr(p.skills);
    d.certificates = arr(p.certificates);
    d.social = obj(p.social);
    d.contact = obj(p.contact);
    var ts = THEMES.map(function (t) { return t[0]; });
    var vs = VISIBILITY.map(function (v) { return v[0]; });
    d.theme = ts.indexOf(p.theme) > -1 ? p.theme : 'modern';
    d.visibility = vs.indexOf(p.visibility) > -1 ? p.visibility : 'private';
    return d;
  }
  function safeUrl(v) {
    var s = String(v == null ? '' : v).trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }
  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  function slugify(s) {
    return String(s || '').toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || ('portfolyo-' + Date.now().toString(36));
  }
  function splitTags(v) {
    return String(v || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 20);
  }
  function cmpProjects(a, b) {
    var x = Number(a.sort_order || 0), y = Number(b.sort_order || 0);
    if (x !== y) return x - y;
    return String(a.created_at || '').localeCompare(String(b.created_at || ''));
  }
  function initials(name) {
    var parts = String(name || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2);
    return (parts.length ? parts.map(function (p) { return p.charAt(0); }).join('') : '?').toLocaleUpperCase('tr-TR');
  }

  var state = { portfolio: null, projects: [], loading: true, error: '', tab: 'edit', saving: false, bound: false };
  var draft = defaults();

  /* ---------------- Kabuk ve yükleniyor / hata ---------------- */
  function shell(inner) { return '<div class="ak-module" id="akPortfolio">' + inner + '</div>'; }

  function loadingHtml() {
    return shell(U.head('Portfolyo Oluşturucu', 'Profesyonel portfolyonu oluştur, önizle ve paylaş.') +
      '<p class="ak-muted" style="margin:-8px 0 14px">' + ic('loader-circle', 'width:14px;height:14px') + ' Portfolyon yükleniyor…</p>' + U.skeleton(2));
  }

  function errorHtml(msg) {
    return shell(U.head('Portfolyo Oluşturucu', 'Profesyonel portfolyonu oluştur, önizle ve paylaş.') +
      U.errorBox(msg) + '<div class="ak-card-foot"><button type="button" class="ak-btn primary" data-act="retry">' + ic('rotate-ccw') + ' Yeniden dene</button></div>');
  }

  /* ---------------- Form yardımcıları ---------------- */
  function fieldHtml(label, control, full, hint) {
    return '<div class="ak-field' + (full ? ' full' : '') + '"><label>' + esc(label) + '</label>' + control +
      (hint ? '<small class="ak-muted">' + esc(hint) + '</small>' : '') + '</div>';
  }
  function textInput(attr, val, ph, type) {
    return '<input class="ak-input" type="' + (type || 'text') + '" ' + attr + ' value="' + esc(val) + '" placeholder="' + esc(ph || '') + '">';
  }
  function listFieldHtml(key, i, f, val) {
    var attrs = 'data-list="' + key + '" data-i="' + i + '" data-k="' + f.k + '"';
    var cls = 'ak-input' + (f.type === 'textarea' ? ' ak-textarea' : '') + (f.type === 'select' ? ' ak-select' : '');
    var control;
    if (f.type === 'textarea') {
      control = '<textarea class="' + cls + '" ' + attrs + ' placeholder="' + esc(f.ph || '') + '">' + esc(val) + '</textarea>';
    } else if (f.type === 'select') {
      control = '<select class="' + cls + '" ' + attrs + '>' + f.opts.map(function (o) {
        return '<option value="' + esc(o) + '"' + (val === o ? ' selected' : '') + '>' + esc(o) + '</option>';
      }).join('') + '</select>';
    } else {
      control = textInput(attrs, val, f.ph);
    }
    return fieldHtml(f.label, control, !!f.full);
  }
  function emptyItem(key) {
    var out = {};
    LIST_DEFS[key].fields.forEach(function (f) { out[f.k] = ''; });
    return out;
  }
  function rowsHtml(key) {
    var def = LIST_DEFS[key];
    var items = draft[key] || [];
    if (!items.length) return '<p class="ak-muted" style="font-size:.82rem">' + esc(def.title) + ' kaydı yok. Aşağıdaki düğmeyle ekle.</p>';
    return items.map(function (item, i) {
      var fields = def.fields.map(function (f) { return listFieldHtml(key, i, f, item[f.k] || ''); }).join('');
      return '<div class="ak-card" style="padding:12px;background:var(--ak-soft);box-shadow:none">' +
        '<div class="ak-spread" style="margin-bottom:10px"><b>' + esc(def.title) + ' #' + (i + 1) + '</b>' +
        '<button type="button" class="ak-icon-btn danger" data-act="row-del" data-list="' + key + '" data-i="' + i + '" aria-label="Satırı sil" title="Satırı sil">' + ic('trash-2') + '</button></div>' +
        '<div class="ak-form">' + fields + '</div></div>';
    }).join('');
  }
  function groupHtml(key) {
    var def = LIST_DEFS[key];
    return '<div style="margin-top:18px">' +
      '<div class="ak-spread" style="margin-bottom:8px"><h4 style="margin:0;display:flex;align-items:center;gap:8px">' + ic(def.icon, 'width:16px;height:16px') + esc(def.title) + '</h4>' +
      '<span class="ak-badge ak-badge-muted">' + (draft[key] || []).length + ' kayıt</span></div>' +
      '<div class="ak-stack">' + rowsHtml(key) +
      '<button type="button" class="ak-btn sm" data-act="row-add" data-list="' + key + '">' + ic('plus', 'width:15px;height:15px') + ' ' + esc(def.title) + ' ekle</button>' +
      '</div></div>';
  }

  function socialField(key, label, ph) {
    return fieldHtml(label, textInput('data-f="social.' + key + '"', draft.social[key] || '', ph), false);
  }
  function contactField(key, label, ph, type) {
    return fieldHtml(label, textInput('data-f="contact.' + key + '"', draft.contact[key] || '', ph, type || 'text'), false);
  }

  function editorHtml() {
    var p = draft;
    var photo = safeUrl(p.photo_url);
    var saved = !!state.portfolio;
    var themeChips = THEMES.map(function (t) {
      return '<button type="button" class="ak-chip' + (p.theme === t[0] ? ' active' : '') + '" data-act="theme" data-theme="' + t[0] + '">' +
        '<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' + t[2] + ';margin-right:6px"></span>' + esc(t[1]) + '</button>';
    }).join('');
    var visOptions = VISIBILITY.map(function (v) {
      return '<option value="' + v[0] + '"' + (p.visibility === v[0] ? ' selected' : '') + '>' + esc(v[1]) + '</option>';
    }).join('');

    return '<section class="ak-card" id="pfEditor">' +
      '<div class="ak-card-head"><div><h3>Portfolyo bilgileri</h3><p class="ak-muted">Yazdıkça sağdaki önizleme anında güncellenir.</p></div>' +
      (saved ? U.badge('Kaydedildi', 'success') : U.badge('Taslak', 'warn')) + '</div>' +

      '<div class="ak-form">' +
      fieldHtml('Ad Soyad', textInput('data-f="full_name"', p.full_name, 'Örn. Ayşe Yılmaz'), false) +
      fieldHtml('Ünvan / Manşet', textInput('data-f="headline"', p.headline, 'Örn. Front-End Geliştirici'), false) +
      fieldHtml('Özet', '<textarea class="ak-textarea" data-f="summary" placeholder="Kendini kısaca tanıt…">' + esc(p.summary) + '</textarea>', true) +
      fieldHtml('Fotoğraf', '<div class="ak-row">' +
        (photo ? '<img src="' + esc(photo) + '" class="ak-avatar" alt="Profil fotoğrafı">' : '<span class="ak-avatar-letter">' + esc(initials(p.full_name)) + '</span>') +
        '<input type="file" accept="image/*" class="ak-input" data-pf-photo style="flex:1;min-width:150px">' +
        '<input type="hidden" data-f="photo_url" value="' + esc(p.photo_url) + '"></div>', true, 'JPG veya PNG · en fazla 5 MB') +
      '</div>' +

      groupHtml('experience') + groupHtml('education') + groupHtml('skills') + groupHtml('certificates') +

      '<div style="margin-top:18px"><h4 style="margin:0 0 8px">' + ic('share-2', 'width:16px;height:16px') + ' Sosyal bağlantılar</h4>' +
      '<div class="ak-form">' +
      socialField('github', 'GitHub', 'https://github.com/kullanici') +
      socialField('linkedin', 'LinkedIn', 'https://linkedin.com/in/kullanici') +
      socialField('twitter', 'X / Twitter', 'https://x.com/kullanici') +
      socialField('website', 'Web sitesi', 'https://ornek.com') +
      '</div></div>' +

      '<div style="margin-top:18px"><h4 style="margin:0 0 8px">' + ic('mail', 'width:16px;height:16px') + ' İletişim</h4>' +
      '<div class="ak-form">' +
      contactField('email', 'E-posta', 'ornek@eposta.com', 'email') +
      contactField('phone', 'Telefon', '+90 5xx xxx xx xx', 'tel') +
      contactField('city', 'Şehir', 'İstanbul') +
      '</div></div>' +

      '<div style="margin-top:18px"><h4 style="margin:0 0 8px">' + ic('palette', 'width:16px;height:16px') + ' Tema</h4>' +
      '<div class="ak-chips">' + themeChips + '</div>' +
      '<div class="ak-form" style="margin-top:10px">' +
      fieldHtml('Görünüm', '<select class="ak-select" data-f="theme">' + THEMES.map(function (t) {
        return '<option value="' + t[0] + '"' + (p.theme === t[0] ? ' selected' : '') + '>' + esc(t[1]) + '</option>';
      }).join('') + '</select>', false) +
      fieldHtml('Gizlilik', '<select class="ak-select" data-f="visibility">' + visOptions + '</select>', false) +
      '</div></div>' +

      '<div class="ak-form-actions">' +
      '<button type="button" class="ak-btn" data-act="print">' + ic('printer') + ' PDF / Yazdır</button>' +
      '<button type="button" class="ak-btn primary" data-act="save"' + (state.saving ? ' disabled' : '') + '>' + ic('save') + ' ' + (state.saving ? 'Kaydediliyor…' : (saved ? 'Değişiklikleri kaydet' : 'Portfolyoyu oluştur')) + '</button>' +
      '</div></section>';
  }

  /* ---------------- Canlı önizleme ---------------- */
  function simpleList(title, iconName, items) {
    if (!items.length) return '';
    return '<div class="pfv-section"><h3>' + ic(iconName, 'width:18px;height:18px;vertical-align:-3px;margin-right:6px') + esc(title) + '</h3>' +
      '<ul class="ak-list">' + items.join('') + '</ul></div>';
  }
  function datedItem(title, sub, dateText, desc) {
    return '<li><span class="ak-dot"></span><div style="flex:1">' +
      '<b>' + esc(title) + '</b>' +
      (sub ? '<div class="ak-muted" style="font-size:.82rem">' + esc(sub) + '</div>' : '') +
      (dateText ? '<div class="ak-muted" style="font-size:.74rem">' + esc(dateText) + '</div>' : '') +
      (desc ? '<p style="margin:6px 0 0;font-size:.82rem;white-space:pre-wrap">' + esc(desc) + '</p>' : '') +
      '</div></li>';
  }

  function previewHtml() {
    var p = draft;
    var dark = p.theme === 'dark';
    var paperStyle = dark ? 'background:#0F1E33;' :
      p.theme === 'modern' ? 'background:linear-gradient(160deg,#EFFDFB,#FFFFFF 58%);' :
        p.theme === 'classic' ? 'background:#FFFDF7;' : 'background:#FFFFFF;';
    var borderColor = dark ? '#2B4360' : (p.theme === 'modern' ? '#BEEAE6' : (p.theme === 'classic' ? '#D9CBA9' : '#E2E8F0'));

    var photo = safeUrl(p.photo_url);
    var avatar = photo ? '<img src="' + esc(photo) + '" class="ak-avatar" alt="' + esc(p.full_name) + '" style="width:96px;height:96px">' :
      '<span class="ak-avatar-letter" style="width:96px;height:96px">' + esc(initials(p.full_name)) + '</span>';

    var contacts = [];
    if (p.contact.email) contacts.push('<span class="ak-tag">' + esc(p.contact.email) + '</span>');
    if (p.contact.phone) contacts.push('<span class="ak-tag">' + esc(p.contact.phone) + '</span>');
    if (p.contact.city) contacts.push('<span class="ak-tag">' + esc(p.contact.city) + '</span>');
    var socials = [['github', 'GitHub'], ['linkedin', 'LinkedIn'], ['twitter', 'X'], ['website', 'Web']].map(function (s) {
      var u = safeUrl(p.social[s[0]]);
      return u ? '<a class="ak-tag" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(s[1]) + ' ↗</a>' : '';
    }).join('');

    var exp = (p.experience || []).map(function (x) {
      return datedItem([x.role, x.company].filter(Boolean).join(' · ') || 'Deneyim', '',
        [x.start, x.end].filter(Boolean).join(' — '), x.description);
    });
    var edu = (p.education || []).map(function (x) {
      return datedItem(x.school || 'Eğitim', [x.degree, x.field].filter(Boolean).join(' · '),
        [x.start, x.end].filter(Boolean).join(' — '), x.description);
    });
    var certs = (p.certificates || []).map(function (x) {
      var link = safeUrl(x.link);
      return '<li><span class="ak-dot"></span><div style="flex:1"><b>' + esc(x.name || 'Sertifika') + '</b>' +
        '<div class="ak-muted" style="font-size:.8rem">' + esc([x.issuer, x.year].filter(Boolean).join(' · ')) + '</div>' +
        (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer" style="font-size:.76rem">Doğrulamayı gör ↗</a>' : '') +
        '</div></li>';
    });
    var skills = (p.skills || []).map(function (x) {
      return '<span class="ak-tag">' + esc(x.name || 'Beceri') + (x.level ? ' <b>· ' + esc(x.level) + '</b>' : '') + '</span>';
    }).join('');
    var projects = state.projects.slice().sort(cmpProjects).map(function (pr) {
      var img = safeUrl(pr.image_url), link = safeUrl(pr.link);
      var tags = (pr.tags || []).map(function (t) { return '<span class="ak-tag">' + esc(t) + '</span>'; }).join('');
      return '<li><span class="ak-dot"></span><div style="flex:1">' +
        '<div class="ak-spread"><b>' + esc(pr.title || 'Proje') + '</b>' +
        (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer" style="font-size:.76rem">Projeyi gör ↗</a>' : '') + '</div>' +
        (img ? '<img src="' + esc(img) + '" alt="" style="width:100%;max-height:150px;object-fit:cover;border-radius:10px;margin:8px 0">' : '') +
        (pr.description ? '<p style="margin:4px 0;font-size:.82rem;white-space:pre-wrap">' + esc(pr.description) + '</p>' : '') +
        '<div>' + tags + '</div></div></li>';
    });

    var body = '';
    body += '<div class="ak-hero" style="border-color:' + borderColor + ';padding:18px;background:transparent">' + avatar +
      '<div style="flex:1"><h3 style="font-size:1.45rem;margin:0">' + esc(p.full_name || 'Ad Soyad') + '</h3>' +
      '<p style="font-weight:700">' + esc(p.headline || 'Ünvanını yaz') + '</p>' +
      '<div class="ak-row" style="margin-top:8px">' + (contacts.length ? contacts.join('') : '<span class="ak-muted" style="font-size:.78rem">İletişim bilgilerini soldan ekle</span>') + '</div>' +
      '<div class="ak-row" style="margin-top:4px">' + socials + '</div></div></div>';
    body += '<div class="pfv-section"><p style="white-space:pre-wrap;margin:0">' +
      esc(p.summary || 'Özetini yazdıkça burada görünecek.') + '</p></div>';
    body += simpleList('Deneyim', 'briefcase', exp);
    body += simpleList('Eğitim', 'graduation-cap', edu);
    body += skills ? '<div class="pfv-section"><h3>' + ic('layers', 'width:18px;height:18px;vertical-align:-3px;margin-right:6px') + 'Beceriler</h3><div>' + skills + '</div></div>' : '';
    body += simpleList('Projeler', 'folder-open', projects);
    body += simpleList('Sertifikalar', 'award', certs);

    return '<div class="ak-portfolio-paper" data-theme="' + (dark ? 'dark' : 'light') + '" style="' + paperStyle + 'border-color:' + borderColor + '">' +
      '<style>.pfv-section{margin-top:22px}.pfv-section h3{font-size:.95rem;letter-spacing:.06em;text-transform:uppercase;margin:0 0 10px;opacity:.85}.pfv-section .ak-list li{background:transparent}</style>' +
      body + '</div>';
  }

  function updatePreview() {
    var box = document.getElementById('pfPreview');
    if (box) box.innerHTML = previewHtml();
    var share = document.getElementById('pfShareInner');
    if (share) share.innerHTML = shareInnerHtml();
    refresh();
  }

  /* ---------------- Paylaşım ---------------- */
  function shareUrl() {
    if (!state.portfolio || !state.portfolio.share_token) return '';
    return location.origin + '/portfolio-view.html?token=' + encodeURIComponent(state.portfolio.share_token);
  }
  function shareEnabled() {
    var v = state.portfolio ? state.portfolio.visibility : 'private';
    return !!state.portfolio && !!state.portfolio.share_token &&
      (v === 'unlisted' || v === 'public');
  }
  function shareInnerHtml() {
    var url = shareUrl(), enabled = shareEnabled();
    var savedVis = state.portfolio ? state.portfolio.visibility : 'private';
    var note = !state.portfolio ? 'Paylaşım bağlantısı için önce portfolyoyu kaydet.' :
      (!state.portfolio.share_token ? 'Paylaşım kodu bulunamadı; portfolyoyu yeniden kaydet.' :
        (savedVis === 'private' ? 'Gizliliği “Bağlantıyla” veya “Herkese açık” yapıp kaydettiğinde bağlantı etkinleşir.' :
          (draft.visibility !== savedVis ? 'Görünürlük değişikliğini kaydetmeyi unutma.' : '')));
    return '<div class="ak-grid two">' +
      '<div class="ak-card"><div class="ak-card-head"><div><h3>Paylaşım bağlantısı</h3><p class="ak-muted">Bağlantıyı kopyala ya da yeni sekmede aç.</p></div>' +
      (enabled ? U.badge('Etkin', 'success') : U.badge('Kapalı', 'muted')) + '</div>' +
      '<div class="ak-row"><input class="ak-input" id="pfShareUrl" style="flex:1;min-width:180px" readonly value="' + esc(enabled ? url : '') + '" placeholder="' + esc(note || 'Bağlantı yok') + '">' +
      '<button type="button" class="ak-btn" data-act="copy"' + (enabled ? '' : ' disabled') + '>' + ic('copy') + ' Kopyala</button>' +
      '<button type="button" class="ak-btn primary" data-act="open"' + (enabled ? '' : ' disabled') + '>' + ic('external-link') + ' Aç</button></div>' +
      (note ? '<p class="ak-muted" style="margin:10px 0 0;font-size:.8rem">' + esc(note) + '</p>' : '') +
      '</div>' +
      '<div class="ak-card"><div class="ak-card-head"><div><h3>PDF olarak dışa aktar</h3><p class="ak-muted">Önizlemeyi yazdırılabilir biçimde aç.</p></div></div>' +
      '<div class="ak-card-foot"><button type="button" class="ak-btn" data-act="print">' + ic('printer') + ' PDF / Yazdır</button>' +
      '<span class="ak-muted" style="font-size:.78rem">Tarayıcı penceresinde “PDF olarak kaydet”i seç.</span></div></div>' +
      '</div>';
  }
  function shareTabHtml() {
    return '<section class="ak-card" id="pfShare"><div class="ak-card-head"><div><h3>Paylaş &amp; dışa aktar</h3>' +
      '<p class="ak-muted">Portfolyonu dünyayla paylaş veya PDF olarak sakla.</p></div></div><div id="pfShareInner">' + shareInnerHtml() + '</div>' +
      '<div class="ak-divider"></div><div class="ak-spread"><div><b>Portfolyoyu sil</b><p class="ak-muted" style="font-size:.82rem;margin:2px 0 0">Projelerle birlikte kalıcı olarak kaldırılır.</p></div>' +
      '<button type="button" class="ak-btn danger" data-act="delete"' + (state.portfolio ? '' : ' disabled') + '>' + ic('trash-2') + ' Sil</button></div></section>';
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try {
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('Kopyalanamadı.'));
      } catch (e) { if (ta.parentNode) ta.parentNode.removeChild(ta); reject(e); }
    });
  }

  /* ---------------- Projeler ---------------- */
  function projectCard(pr) {
    var img = safeUrl(pr.image_url), link = safeUrl(pr.link);
    var tags = (pr.tags || []).map(function (t) { return '<span class="ak-tag">' + esc(t) + '</span>'; }).join('');
    return '<div class="ak-card" style="background:var(--ak-soft);box-shadow:none">' +
      '<div class="ak-spread"><div style="display:flex;gap:12px;align-items:flex-start">' +
      (img ? '<img src="' + esc(img) + '" alt="" style="width:56px;height:56px;object-fit:cover;border-radius:10px">' : '<span class="ak-avatar-letter" style="width:56px;height:56px;font-size:1rem">' + ic('image') + '</span>') +
      '<div><h3 style="margin:0 0 3px">' + esc(pr.title || 'Proje') + '</h3><div class="ak-muted" style="font-size:.78rem">Sıra: ' + esc(pr.sort_order == null ? '—' : pr.sort_order) + '</div></div></div>' +
      '<div class="ak-row"><button type="button" class="ak-icon-btn" data-act="project-edit" data-id="' + esc(pr.id) + '" title="Düzenle" aria-label="Düzenle">' + ic('pencil') + '</button>' +
      '<button type="button" class="ak-icon-btn danger" data-act="project-del" data-id="' + esc(pr.id) + '" title="Sil" aria-label="Sil">' + ic('trash-2') + '</button></div></div>' +
      (pr.description ? '<p style="margin:10px 0 6px;white-space:pre-wrap">' + esc(pr.description) + '</p>' : '') +
      '<div class="ak-row">' + tags + (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer" style="font-size:.78rem">Projeyi gör ↗</a>' : '') + '</div></div>';
  }
  function projectsTabHtml() {
    if (!state.portfolio) {
      return '<section class="ak-card">' + U.empty('Önce portfolyonu oluştur', 'Projeler portfolyoya bağlı kaydedilir. Bilgilerini kaydettikten sonra buraya proje ekleyebilirsin.', 'folder-open') +
        '<div class="ak-card-foot" style="justify-content:center"><button type="button" class="ak-btn primary" data-act="go-edit">' + ic('arrow-left') + ' Bilgileri düzenle</button></div></section>';
    }
    var list = state.projects.slice().sort(cmpProjects);
    return '<section class="ak-card"><div class="ak-card-head"><div><h3>Projelerim</h3><p class="ak-muted">Portfolyonda görünecek çalışmaların.</p></div>' +
      '<button type="button" class="ak-btn primary" data-act="project-add">' + ic('plus') + ' Yeni proje</button></div>' +
      (list.length ? '<div class="ak-stack">' + list.map(projectCard).join('') + '</div>' :
        U.empty('Henüz proje yok', 'Yaptığın çalışmaları ekleyerek portfolyonu güçlendir.', 'folder-open')) + '</section>';
  }

  function projectModal(pr) {
    pr = pr || {};
    var html = '<div class="ak-module" style="padding-bottom:0"><div class="ak-form">' +
      fieldHtml('Proje adı', '<input class="ak-input" name="title" value="' + esc(pr.title) + '" placeholder="Örn. E-ticaret arayüzü" required>', true) +
      fieldHtml('Açıklama', '<textarea class="ak-textarea" name="description" placeholder="Proje ne yapıyor, hangi teknolojileri kullandın?">' + esc(pr.description) + '</textarea>', true) +
      fieldHtml('Proje bağlantısı', '<input class="ak-input" name="link" value="' + esc(pr.link) + '" placeholder="https://…">', true) +
      fieldHtml('Görsel bağlantısı', '<input class="ak-input" name="image_url" value="' + esc(pr.image_url) + '" placeholder="https://…">', true) +
      fieldHtml('Etiketler', '<input class="ak-input" name="tags" value="' + esc((pr.tags || []).join(', ')) + '" placeholder="React, TypeScript, UI">', true, 'Virgülle ayır') +
      fieldHtml('Sıra', '<input class="ak-input" type="number" name="sort_order" value="' + esc(pr.sort_order == null ? state.projects.length + 1 : pr.sort_order) + '">', false) +
      '</div></div>';
    return U.modal({
      title: pr.id ? 'Projeyi düzenle' : 'Yeni proje',
      html: html,
      saveLabel: pr.id ? 'Güncelle' : 'Ekle',
      focus: '[name="title"]',
      validate: function (data) {
        if (!String(data.title || '').trim()) { toast('Proje adı gerekli.', 'error'); return false; }
        if (data.link && !safeUrl(data.link)) { toast('Proje bağlantısı http(s) ile başlamalı.', 'error'); return false; }
        if (data.image_url && !safeUrl(data.image_url)) { toast('Görsel bağlantısı http(s) ile başlamalı.', 'error'); return false; }
        return true;
      }
    });
  }

  /* ---------------- Ana görünüm ---------------- */
  function tabsHtml() {
    return U.tabs([['edit', 'Düzenle'], ['projects', 'Projeler'], ['share', 'Paylaş & PDF']], state.tab);
  }
  function viewHtml() {
    var banner = '';
    if (!state.portfolio && state.tab === 'edit') {
      banner = '<div class="ak-card" style="margin-bottom:16px">' +
        U.empty('Henüz portfolyon yok', 'Bilgilerini doldur, kaydet ve profesyonel bir sayfaya sahip ol.', 'briefcase') +
        '<div class="ak-card-foot" style="justify-content:center"><button type="button" class="ak-btn primary" data-act="focus-name">' + ic('plus') + ' Hemen oluştur</button></div></div>';
    }
    var content = state.tab === 'edit' ?
      '<div class="ak-grid two"><div>' + editorHtml() + '</div><div><section class="ak-card" style="position:sticky;top:12px">' +
      '<div class="ak-card-head"><div><h3>Canlı önizleme</h3><p class="ak-muted">Seçilen tema: ' + esc((THEMES.filter(function (t) { return t[0] === draft.theme; })[0] || THEMES[0])[1]) + '</p></div>' +
      U.badge('Önizleme', 'accent') + '</div><div id="pfPreview">' + previewHtml() + '</div></section></div></div>' :
      state.tab === 'projects' ? projectsTabHtml() : shareTabHtml();

    return shell(U.head('Portfolyo Oluşturucu', 'Profesyonel portfolyonu oluştur, önizle ve paylaş.',
      '<button type="button" class="ak-btn primary" data-act="save"' + (state.saving ? ' disabled' : '') + '>' + ic('save') + ' ' + (state.saving ? 'Kaydediliyor…' : 'Kaydet') + '</button>') +
      tabsHtml() + (state.error ? U.errorBox(state.error) + '<div class="ak-card-foot"><button type="button" class="ak-btn" data-act="retry">' + ic('rotate-ccw') + ' Yeniden dene</button></div>' : '') +
      banner + content);
  }

  function paint() { mount(viewHtml()); }

  /* ---------------- Veri işlemleri ---------------- */
  function captureForm() {
    var root = document.getElementById('pfEditor');
    if (!root) return;
    var nodes = root.querySelectorAll('[data-f],[data-list]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.hasAttribute('data-list')) {
        var key = el.getAttribute('data-list'), idx = parseInt(el.getAttribute('data-i'), 10), k = el.getAttribute('data-k');
        if (draft[key] && draft[key][idx] && k) draft[key][idx][k] = el.value;
      } else {
        var f = el.getAttribute('data-f');
        if (f.indexOf('social.') === 0) draft.social[f.slice(7)] = el.value;
        else if (f.indexOf('contact.') === 0) draft.contact[f.slice(8)] = el.value;
        else draft[f] = el.value;
      }
    }
  }

  function payload() {
    return {
      slug: draft.slug || slugify(draft.full_name),
      full_name: draft.full_name,
      headline: draft.headline,
      photo_url: draft.photo_url,
      summary: draft.summary,
      education: draft.education,
      experience: draft.experience,
      skills: draft.skills,
      social: draft.social,
      certificates: draft.certificates,
      contact: draft.contact,
      theme: draft.theme,
      visibility: draft.visibility
    };
  }

  function load() {
    state.loading = true; state.error = '';
    mount(loadingHtml());
    if (!D) { state.error = 'Veri katmanı yüklenemedi.'; state.loading = false; mount(errorHtml(state.error)); return; }
    try { D.need(); } catch (e) { state.loading = false; state.error = e.message; mount(errorHtml(state.error)); return; }
    D.list('portfolios', D.ownFilter('select=*')).then(function (rows) {
      state.portfolio = (rows && rows[0]) ? rows[0] : null;
      draft = normalize(state.portfolio);
      return D.list('portfolio_projects', D.ownFilter('select=*'));
    }).then(function (rows) {
      state.projects = Array.isArray(rows) ? rows : [];
      state.loading = false;
      paint();
    }).catch(function (e) {
      state.loading = false; state.error = (e && e.message) || 'Portfolyo yüklenemedi.';
      mount(errorHtml(state.error));
    });
  }

  function save() {
    if (state.saving) return;
    captureForm();
    if (!String(draft.full_name || '').trim()) { toast('Lütfen ad soyadını yaz.', 'error'); var f = document.querySelector('#pfEditor [data-f="full_name"]'); if (f) f.focus(); return; }
    state.saving = true; paint();
    var body = payload();
    var req;
    if (state.portfolio && state.portfolio.id) {
      req = D.update('portfolios', D.ownFilter('id=eq.' + state.portfolio.id), body);
    } else {
      var row = D.ownRow(body);
      row.share_token = draft.share_token || uuid();
      req = D.create('portfolios', row);
    }
    req.then(function (savedRow) {
      state.saving = false;
      if (savedRow) state.portfolio = savedRow;
      draft = normalize(state.portfolio);
      paint();
      toast('Portfolyon kaydedildi.', 'success');
    }).catch(function (e) {
      state.saving = false;
      paint();
      toast((e && e.message) || 'Kaydetme başarısız.', 'error');
    });
  }

  function handlePhoto(file) {
    if (!file) return;
    if (!/^image\//.test(file.type || '')) { toast('Lütfen bir görsel dosyası seç.', 'error'); return; }
    toast('Fotoğraf yükleniyor…', 'info');
    D.upload(file, 'portfolio').then(function (url) {
      captureForm();
      draft.photo_url = url;
      updatePreview();
      var hidden = document.querySelector('#pfEditor [data-f="photo_url"]');
      if (hidden) hidden.value = url;
      var wrap = hidden && hidden.parentNode ? hidden.parentNode : null;
      if (wrap) {
        var oldImg = wrap.querySelector('img.ak-avatar'), oldLetter = wrap.querySelector('.ak-avatar-letter');
        if (oldLetter) oldLetter.outerHTML = '<img src="' + esc(url) + '" class="ak-avatar" alt="Profil fotoğrafı">';
        else if (oldImg) oldImg.src = url;
      }
      toast('Fotoğraf yüklendi. Kaydetmeyi unutma.', 'success');
    }).catch(function (e) { toast((e && e.message) || 'Fotoğraf yüklenemedi.', 'error'); });
  }

  function addProject() {
    if (!state.portfolio) { toast('Önce portfolyoyu kaydet.', 'error'); return; }
    projectModal(null).then(function (data) {
      if (!data) return;
      var row = D.ownRow({
        portfolio_id: state.portfolio.id,
        title: String(data.title).trim(),
        description: data.description || '',
        link: data.link || '',
        image_url: data.image_url || '',
        tags: splitTags(data.tags),
        sort_order: parseInt(data.sort_order, 10) || (state.projects.length + 1)
      });
      D.create('portfolio_projects', row).then(function (created) {
        if (created) state.projects.push(created);
        paint(); toast('Proje eklendi.', 'success');
      }).catch(function (e) { toast((e && e.message) || 'Proje eklenemedi.', 'error'); });
    });
  }
  function editProject(id) {
    var pr = state.projects.filter(function (x) { return String(x.id) === String(id); })[0];
    if (!pr) return;
    projectModal(pr).then(function (data) {
      if (!data) return;
      var row = {
        title: String(data.title).trim(),
        description: data.description || '',
        link: data.link || '',
        image_url: data.image_url || '',
        tags: splitTags(data.tags),
        sort_order: parseInt(data.sort_order, 10) || 0
      };
      D.update('portfolio_projects', D.ownFilter('id=eq.' + pr.id), row).then(function (updated) {
        state.projects = state.projects.map(function (x) { return String(x.id) === String(pr.id) ? (updated || Object.assign({}, x, row)) : x; });
        paint(); toast('Proje güncellendi.', 'success');
      }).catch(function (e) { toast((e && e.message) || 'Proje güncellenemedi.', 'error'); });
    });
  }
  function deleteProject(id) {
    var pr = state.projects.filter(function (x) { return String(x.id) === String(id); })[0];
    if (!pr) return;
    U.confirm('“' + (pr.title || 'Proje') + '” silinsin mi? Bu işlem geri alınamaz.').then(function (ok) {
      if (!ok) return;
      D.remove('portfolio_projects', D.ownFilter('id=eq.' + pr.id)).then(function () {
        state.projects = state.projects.filter(function (x) { return String(x.id) !== String(id); });
        paint(); toast('Proje silindi.', 'success');
      }).catch(function (e) { toast((e && e.message) || 'Proje silinemedi.', 'error'); });
    });
  }
  function deletePortfolio() {
    if (!state.portfolio) return;
    var id = state.portfolio.id;
    U.confirm('Portfolyon ve tüm projelerin kalıcı olarak silinecek. Devam et?').then(function (ok) {
      if (!ok) return;
      var cleanup = state.projects.length ? D.remove('portfolio_projects', D.ownFilter('portfolio_id=eq.' + id)) : Promise.resolve(null);
      cleanup.then(function () { return D.remove('portfolios', D.ownFilter('id=eq.' + id)); })
        .then(function () {
          state.portfolio = null; state.projects = []; draft = defaults(); state.tab = 'edit';
          paint(); toast('Portfolyo silindi.', 'success');
        }).catch(function (e) { toast((e && e.message) || 'Silme başarısız.', 'error'); });
    });
  }
  function printPreview() {
    if (state.tab !== 'edit') { state.tab = 'edit'; paint(); setTimeout(function () { window.print(); }, 160); }
    else window.print();
  }

  /* ---------------- Olay bağlama ---------------- */
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-ak-tab],[data-act]') : null;
    if (!t || !document.getElementById('akPortfolio')) return;
    if (t.hasAttribute('data-ak-tab')) {
      captureForm(); state.tab = t.getAttribute('data-ak-tab'); paint(); return;
    }
    var act = t.getAttribute('data-act');
    if (act === 'retry') { load(); return; }
    if (act === 'save') { save(); return; }
    if (act === 'print') { captureForm(); printPreview(); return; }
    if (act === 'delete') { deletePortfolio(); return; }
    if (act === 'focus-name') { state.tab = 'edit'; paint(); var f = document.querySelector('#pfEditor [data-f="full_name"]'); if (f) f.focus(); return; }
    if (act === 'go-edit') { state.tab = 'edit'; paint(); return; }
    if (act === 'row-add') {
      captureForm(); var key = t.getAttribute('data-list');
      if (LIST_DEFS[key]) { draft[key] = (draft[key] || []).concat([emptyItem(key)]); paint(); }
      return;
    }
    if (act === 'row-del') {
      captureForm(); var k2 = t.getAttribute('data-list'), i2 = parseInt(t.getAttribute('data-i'), 10);
      if (draft[k2]) { draft[k2].splice(i2, 1); paint(); }
      return;
    }
    if (act === 'theme') {
      captureForm(); draft.theme = t.getAttribute('data-theme');
      var sel = document.querySelector('#pfEditor [data-f="theme"]'); if (sel) sel.value = draft.theme;
      document.querySelectorAll('#pfEditor [data-act="theme"]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-theme') === draft.theme); });
      updatePreview(); return;
    }
    if (act === 'copy') {
      var url = shareUrl();
      if (!url) return;
      copyText(url).then(function () { toast('Bağlantı kopyalandı.', 'success'); })
        .catch(function () { toast('Bağlantı kopyalanamadı; elle kopyalayabilirsin.', 'error'); });
      return;
    }
    if (act === 'open') { var u = shareUrl(); if (u) window.open(u, '_blank', 'noopener'); return; }
    if (act === 'project-add') { addProject(); return; }
    if (act === 'project-edit') { editProject(t.getAttribute('data-id')); return; }
    if (act === 'project-del') { deleteProject(t.getAttribute('data-id')); return; }
  }
  function syncThemeChips() {
    document.querySelectorAll('#pfEditor [data-act="theme"]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-theme') === draft.theme);
    });
  }
  function onInput(e) {
    var el = e.target;
    if (!el || !document.getElementById('akPortfolio')) return;
    if (el.hasAttribute('data-pf-photo')) return;
    if (el.hasAttribute('data-f') || el.hasAttribute('data-list')) {
      captureForm();
      if (el.getAttribute('data-f') === 'theme') syncThemeChips();
      updatePreview();
    }
  }
  function onChange(e) {
    var el = e.target;
    if (!el || !document.getElementById('akPortfolio')) return;
    if (el.hasAttribute('data-pf-photo')) { handlePhoto(el.files && el.files[0]); return; }
    if (el.hasAttribute('data-f') || el.hasAttribute('data-list')) {
      captureForm();
      if (el.getAttribute('data-f') === 'theme') syncThemeChips();
      updatePreview();
    }
  }

  /* ---------------- Sözleşme ---------------- */
  window.AKKPages.portfolio = {
    render: function () { return loadingHtml(); },
    bind: function () {
      if (!state.bound) {
        state.bound = true;
        document.addEventListener('click', onClick);
        document.addEventListener('input', onInput);
        document.addEventListener('change', onChange);
      }
      load();
    }
  };
})();
