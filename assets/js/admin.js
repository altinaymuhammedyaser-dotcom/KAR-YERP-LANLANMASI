/* Yönetim paneli modülü — yalnızca yönetici hesaplarına açık.
   Sözleşme: window.AKKPages.admin = { render(), bind() }.
   Tüm veri işlemleri AKKData üzerinden, tüm çıktı AKKUI yardımcılarıyla kaçılarak üretilir. */
(function () {
  'use strict';
  window.AKKPages = window.AKKPages || {};

  var D = window.AKKData;
  var U = window.AKKUI;
  if (!D || !U) return;

  var TABS = [
    ['stats', 'İstatistikler'],
    ['courses', 'Eğitimler'],
    ['categories', 'Kategoriler'],
    ['jobs', 'İş İlanları'],
    ['portfolios', 'Portfolyolar'],
    ['tickets', 'Destek Talepleri'],
    ['badges', 'Rozetler'],
    ['announcements', 'Duyurular']
  ];

  var STAT_TABLES = [
    ['members', 'Üyeler', 'users'],
    ['learning_courses', 'Eğitimler', 'book-open'],
    ['user_course_progress', 'Kurs ilerlemeleri', 'graduation-cap'],
    ['job_listings', 'İş ilanları', 'briefcase'],
    ['portfolios', 'Portfolyolar', 'folder-open'],
    ['support_tickets', 'Destek talepleri', 'life-buoy'],
    ['user_achievements', 'Kazanılan rozetler', 'award'],
    ['career_tasks', 'Kariyer görevleri', 'calendar-days'],
    ['saved_jobs', 'Kaydedilen işler', 'bookmark']
  ];

  var EMP = { full_time: 'Tam zamanlı', part_time: 'Yarı zamanlı', internship: 'Staj', remote: 'Uzaktan', new_grad: 'Yeni mezun' };
  var EXP = { entry: 'Yeni mezun', junior: '1–3 yıl', mid: '3–5 yıl', senior: '5+ yıl' };
  var VIS = { private: 'Özel', unlisted: 'Bağlantı ile', public: 'Herkese açık' };
  var VIS_TONE = { private: 'muted', unlisted: 'warn', public: 'success' };
  var ST = { open: 'Açık', in_progress: 'İşlemde', answered: 'Yanıtlandı', closed: 'Kapalı' };
  var ST_TONE = { open: 'warn', in_progress: 'accent', answered: 'success', closed: 'muted' };
  var TONE = { info: 'Bilgi', success: 'Başarı', warning: 'Uyarı' };
  var TONE_BADGE = { info: 'accent', success: 'success', warning: 'warn' };

  var state = {
    checked: false,
    admin: false,
    loading: true,
    error: '',
    tab: 'stats',
    stats: {},
    courses: [],
    jobs: [],
    portfolios: [],
    tickets: [],
    badges: [],
    announcements: [],
    ticketStatus: 'all',
    search: {}
  };

  /* --------------------------- yardımcılar --------------------------- */
  function esc(v) { return U.esc(v); }
  function icon(n) { return '<i data-lucide="' + esc(n) + '"></i>'; }
  function toast(m, k) { U.toast(m, k); }
  function isHttp(v) { return /^https?:\/\//i.test(String(v == null ? '' : v).trim()); }
  function idFilter(id) { return 'id=eq.' + encodeURIComponent(String(id)); }
  function codeFilter(code) { return 'code=eq.' + encodeURIComponent(String(code)); }
  function shortId(v) { var s = String(v || ''); return s ? s.slice(0, 8) : '—'; }
  /* Üye kimliği: sunucu destek talebine user_email'i yazar (JWT'den). */
  function memberEmail(t) { return (t && t.user_email) ? t.user_email : shortId(t && t.user_id); }
  function nowISO() { return new Date().toISOString(); }
  function listText(v) {
    if (Array.isArray(v)) return v.join(', ');
    if (typeof v === 'string') {
      try { var a = JSON.parse(v); return Array.isArray(a) ? a.join(', ') : v; } catch (e) { return v; }
    }
    return '';
  }
  function splitList(v) {
    return String(v == null ? '' : v).split(',').map(function (x) { return x.trim(); }).filter(function (x) { return !!x; });
  }
  function jsonText(v) {
    if (v == null) return '{}';
    if (typeof v === 'string') return v;
    try { return JSON.stringify(v); } catch (e) { return '{}'; }
  }
  function norm(v) {
    return String(v == null ? '' : v).toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
      .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
  }
  function find(arr, id) {
    for (var i = 0; i < (arr || []).length; i++) { if (String(arr[i].id) === String(id)) return arr[i]; }
    return null;
  }
  function findCode(arr, code) {
    for (var i = 0; i < (arr || []).length; i++) { if (String(arr[i].code) === String(code)) return arr[i]; }
    return null;
  }
  function field(label, control, full) {
    return '<div class="ak-field' + (full ? ' full' : '') + '"><label>' + esc(label) + '</label>' + control + '</div>';
  }
  function selectField(name, options, current) {
    return '<select class="ak-select" name="' + esc(name) + '">' + options.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (String(current == null ? '' : current) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('') + '</select>';
  }
  function checkField(label, checked) {
    return '<label class="ak-check full"><input type="checkbox" name="is_active" value="1"' + (checked ? ' checked' : '') + '> ' + esc(label) + '</label>';
  }
  function table(headers, rows) {
    return '<div class="ak-table-wrap"><table class="ak-table"><thead><tr>' +
      headers.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function toolbar(key, action) {
    return '<div class="ak-toolbar">' +
      '<div class="ak-search">' + icon('search') +
      '<input type="search" data-search="' + esc(key) + '" value="' + esc(state.search[key] || '') + '" placeholder="Listede ara…" autocomplete="off"></div>' +
      (action || '') + '</div>';
  }
  function sectionWrap(key, inner) {
    return '<section class="ak-stack" data-section="' + esc(key) + '">' + inner + '</section>';
  }
  function shell(inner) { return '<div class="ak-module" data-ak-admin>' + inner + '</div>'; }
  function portfolioLink(p) {
    var tpl = window.AKK_PORTFOLIO_URL;
    if (tpl) {
      return String(tpl).replace('{token}', encodeURIComponent(p.share_token || ''))
        .replace('{slug}', encodeURIComponent(p.slug || ''));
    }
    return '/portfolio-view.html?token=' + encodeURIComponent(p.share_token || p.slug || '');
  }

  /* --------------------------- veri yükleme --------------------------- */
  function safeList(tableName, query) {
    return D.list(tableName, query).catch(function (e) {
      toast(tableName + ' okunamadı: ' + ((e && e.message) || 'bilinmeyen hata'), 'error');
      return [];
    });
  }
  function loadStats() {
    /* Global toplamlar admin_table_counts (SECURITY DEFINER, sunucuda is_admin
       doğrulaması) ile alınır; RLS istemci sayımlarını kendi satırlarıyla
       sınırladığı için düz list sayımları gerçek toplamı vermez. */
    function local() {
      return Promise.all(STAT_TABLES.map(function (s) {
        if (s[0] === 'members') {
          return D.rpc('admin_member_count', {}).then(function (n) { return Number(n); })
            .catch(function () { return null; });
        }
        return D.list(s[0], 'select=id').then(function (a) { return (a || []).length; })
          .catch(function () { return null; });
      })).then(function (vals) {
        STAT_TABLES.forEach(function (s, i) { state.stats[s[0]] = vals[i]; });
        paint();
      });
    }
    return D.rpc('admin_table_counts', {}).then(function (o) {
      if (!o || typeof o !== 'object') return local();
      STAT_TABLES.forEach(function (s) { state.stats[s[0]] = o[s[0]] == null ? null : Number(o[s[0]]); });
      paint();
    }).catch(local);
  }
  function load(showSkeleton) {
    state.error = '';
    if (showSkeleton) { state.loading = true; paint(); }
    return Promise.all([
      safeList('learning_courses', 'select=*'),
      safeList('job_listings', 'select=*'),
      safeList('portfolios', 'select=*'),
      safeList('support_tickets', 'select=*&order=created_at.desc'),
      safeList('achievement_definitions', 'select=*'),
      safeList('system_announcements', 'select=*')
    ]).then(function (a) {
      state.courses = a[0] || [];
      state.jobs = a[1] || [];
      state.portfolios = a[2] || [];
      state.tickets = a[3] || [];
      state.badges = a[4] || [];
      state.announcements = a[5] || [];
      state.loading = false;
      paint();
      return loadStats();
    }).catch(function (e) {
      state.loading = false;
      fail(e, 'Veriler yüklenemedi');
    });
  }
  function fail(e, prefix) {
    var m = (e && e.message) || String(e || 'Bilinmeyen hata');
    state.error = m;
    toast(prefix + ': ' + m, 'error');
    paint();
  }
  function run(promise, okMsg) {
    return Promise.resolve(promise).then(function () {
      toast(okMsg, 'success');
      return load(false);
    }).catch(function (e) { fail(e, 'İşlem tamamlanamadı'); });
  }
  function confirmDelete(noun, fn, okMsg) {
    U.confirm(noun + ' kalıcı olarak silinecek. Devam etmek istediğine emin misin?').then(function (yes) {
      if (yes) run(fn(), okMsg);
    });
  }
  function confirmAction(message, fn, okMsg) {
    U.confirm(message).then(function (yes) {
      if (yes) run(fn(), okMsg);
    });
  }

  /* --------------------------- render --------------------------- */
  function statsRow() {
    return '<div class="ak-stats">' + STAT_TABLES.map(function (s) {
      var v = state.stats[s[0]];
      return '<div class="ak-stat"><span>' + icon(s[2]) + '</span><b>' + esc(v == null ? '—' : v) + '</b><span>' + esc(s[1]) + '</span></div>';
    }).join('') + '</div>';
  }
  function denied() {
    return '<div class="ak-card" style="max-width:640px">' +
      '<div class="ak-card-head"><h3>Erişim kısıtlı</h3>' + U.badge('YÖNETİCİ', 'danger') + '</div>' +
      '<p><b>Bu alan yalnızca yönetici hesaplarına açıktır.</b> İçerik, ilan, destek ve sistem yönetimi araçları görüntülenemiyor.</p>' +
      (state.error ? '<p class="ak-muted">' + esc(state.error) + '</p>' : '') +
      '<div class="ak-card-foot"><a class="ak-btn" href="/dashboard/index.html">Genel bakışa dön</a></div></div>';
  }
  function render() {
    var h = U.head('Yönetim Paneli', 'İçerik, ilan, destek ve sistem yönetimi.',
      '<button type="button" class="ak-btn" data-act="reload">' + icon('refresh-cw') + ' Yenile</button>');
    if (!state.checked) {
      return shell(h + '<div class="ak-card"><p class="ak-muted">Yönetici yetkisi doğrulanıyor…</p></div>' + U.skeleton(4));
    }
    if (!state.admin) return shell(h + denied());
    if (state.loading) return shell(h + U.skeleton(6));
    return shell(h + (state.error ? U.errorBox(state.error) : '') + statsRow() +
      U.tabs(TABS, state.tab) + sectionHtml());
  }
  function sectionHtml() {
    switch (state.tab) {
      case 'courses': return coursesSection();
      case 'categories': return categoriesSection();
      case 'jobs': return jobsSection();
      case 'portfolios': return portfoliosSection();
      case 'tickets': return ticketsSection();
      case 'badges': return badgesSection();
      case 'announcements': return announcementsSection();
      default: return statsSection();
    }
  }
  function paint() {
    U.mount(render());
    wire();
  }

  /* --------------------------- bölümler --------------------------- */
  function statsSection() {
    /* Türkçe etiketler — ham tablo adları küçük yazıyla belirtilir. */
    var LABELS = {
      members: 'Kayıtlı üye', learning_courses: 'Aktif eğitim', user_course_progress: 'Kurs ilerleme kaydı',
      job_listings: 'Aktif iş ilanı', portfolios: 'Portfolyo', support_tickets: 'Destek talebi',
      user_achievements: 'Kazanılan rozet', career_tasks: 'Kariyer görevi', saved_jobs: 'Kaydedilen ilan'
    };
    var rows = STAT_TABLES.map(function (s) {
      var v = state.stats[s[0]];
      return '<tr data-row><td><b>' + esc(LABELS[s[0]] || s[0]) + '</b><br><small>' + esc(s[0]) + '</small></td>' +
        '<td><b>' + esc(v == null ? '—' : v) + '</b></td><td>' +
        U.badge(v == null ? 'Erişilemedi' : 'Canlı', v == null ? 'danger' : 'success') + '</td></tr>';
    }).join('');
    return sectionWrap('stats', '<div class="ak-card">' +
      '<div class="ak-card-head"><div><h3>Canlı veri özeti</h3><p class="ak-muted">Sunucu tarafında yönetici yetkisiyle doğrulanan gerçek toplamlar (tüm üyeler).</p></div>' +
      '<button type="button" class="ak-btn sm" data-act="stats-refresh">' + icon('refresh-cw') + ' Yenile</button></div>' +
      table(['Veri', 'Kayıt', 'Durum'], rows) + '</div>');
  }

  function coursesSection() {
    var add = '<button type="button" class="ak-btn primary sm" data-act="course-add">' + icon('plus') + ' Yeni eğitim</button>';
    var rows = state.courses.map(function (c) {
      var title = isHttp(c.url) ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.title) + '</a>' : esc(c.title);
      return '<tr data-row>' +
        '<td>' + U.badge(c.category || '—', 'accent') + '</td>' +
        '<td><b>' + title + '</b><br><small>' + esc((c.description || '').slice(0, 90)) + '</small></td>' +
        '<td>' + esc(c.level || '—') + '<br><small>' + esc(c.duration || '—') + '</small></td>' +
        '<td>' + esc(c.provider || '—') + '</td>' +
        '<td>' + U.badge(c.is_active === false ? 'Pasif' : 'Aktif', c.is_active === false ? 'muted' : 'success') + '</td>' +
        '<td><div class="ak-row">' +
        '<button type="button" class="ak-btn sm" data-act="course-edit" data-id="' + esc(c.id) + '">Düzenle</button>' +
        '<button type="button" class="ak-btn sm" data-act="course-toggle" data-id="' + esc(c.id) + '">' + (c.is_active === false ? 'Etkinleştir' : 'Pasifleştir') + '</button>' +
        '<button type="button" class="ak-btn sm danger" data-act="course-del" data-id="' + esc(c.id) + '">Sil</button>' +
        '</div></td></tr>';
    }).join('');
    return sectionWrap('courses', '<div class="ak-card">' +
      '<div class="ak-card-head"><div><h3>Eğitim kaynakları</h3><p class="ak-muted">' + state.courses.length + ' kayıt · gerçek kaynak bağlantıları.</p></div>' + add + '</div>' +
      toolbar('courses') +
      (rows ? table(['Kategori', 'Eğitim', 'Seviye / Süre', 'Kaynak', 'Durum', 'İşlemler'], rows) :
        U.empty('Henüz eğitim yok', 'Yeni bir eğitim kaynağı ekleyerek başlayabilirsin.', 'book-open')) + '</div>');
  }

  function categories() {
    var map = {}, out = [];
    state.courses.forEach(function (c) {
      var k = String(c.category || '').trim();
      if (!k) return;
      if (!map[k]) { map[k] = { name: k, count: 0 }; out.push(map[k]); }
      map[k].count++;
    });
    return out.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'tr'); });
  }
  function categoriesSection() {
    var cats = categories();
    var rows = cats.map(function (c) {
      return '<tr data-row><td><b>' + esc(c.name) + '</b></td><td>' + U.badge(c.count + ' eğitim', 'accent') + '</td>' +
        '<td><button type="button" class="ak-btn sm" data-act="cat-rename" data-cat="' + esc(c.name) + '">Yeniden adlandır</button></td></tr>';
    }).join('');
    return sectionWrap('categories', '<div class="ak-card">' +
      '<div class="ak-card-head"><div><h3>Eğitim kategorileri</h3><p class="ak-muted">Kategoriler eğitim kayıtlarından türetilir; yeniden adlandırma tüm eğitimlere uygulanır.</p></div>' +
      U.badge(cats.length + ' kategori') + '</div>' + toolbar('categories') +
      (rows ? table(['Kategori', 'Gerçek eğitim sayısı', 'İşlem'], rows) :
        U.empty('Kategori bulunamadı', 'Eğitim eklendiğinde kategoriler burada otomatik görünür.', 'folder-open')) + '</div>');
  }

  function jobsSection() {
    var add = '<button type="button" class="ak-btn primary sm" data-act="job-add">' + icon('plus') + ' Yeni ilan</button>';
    var rows = state.jobs.map(function (j) {
      var src = isHttp(j.source_url) ? '<a href="' + esc(j.source_url) + '" target="_blank" rel="noopener">' + esc(j.source || 'Kaynak') + '</a>' : esc(j.source || '—');
      return '<tr data-row>' +
        '<td>' + esc(j.title) + '<br><small>' + esc(j.company || '—') + ' · ' + esc(j.city || '—') + '</small></td>' +
        '<td>' + src + '</td>' +
        '<td>' + esc(EMP[j.employment_type] || j.employment_type || '—') + '<br><small>' + esc(EXP[j.experience_level] || j.experience_level || '—') + '</small></td>' +
        '<td>' + esc(U.fmtDate(j.deadline)) + '</td>' +
        '<td>' + U.badge(j.is_active === false ? 'Pasif' : 'Aktif', j.is_active === false ? 'muted' : 'success') + '</td>' +
        '<td><div class="ak-row">' +
        '<button type="button" class="ak-btn sm" data-act="job-edit" data-id="' + esc(j.id) + '">Düzenle</button>' +
        '<button type="button" class="ak-btn sm" data-act="job-toggle" data-id="' + esc(j.id) + '">' + (j.is_active === false ? 'Etkinleştir' : 'Pasifleştir') + '</button>' +
        '<button type="button" class="ak-btn sm danger" data-act="job-del" data-id="' + esc(j.id) + '">Sil</button>' +
        '</div></td></tr>';
    }).join('');
    return sectionWrap('jobs', '<div class="ak-card">' +
      '<div class="ak-card-head"><div><h3>İş ilanları</h3><p class="ak-muted">' + state.jobs.length + ' ilan · yalnızca doğrulanmış kaynak bağlantıları.</p></div>' + add + '</div>' +
      toolbar('jobs') +
      (rows ? table(['İlan', 'Kaynak', 'Tür / Deneyim', 'Son tarih', 'Durum', 'İşlemler'], rows) :
        U.empty('Henüz ilan yok', 'Doğrulanmış bir kaynak bağlantısıyla yeni ilan ekleyebilirsin.', 'briefcase')) + '</div>');
  }

  function portfoliosSection() {
    var rows = state.portfolios.map(function (p) {
      var v = p.visibility || 'private';
      var next = v === 'private' ? 'unlisted' : (v === 'unlisted' ? 'public' : 'private');
      var link = (v === 'public' || v === 'unlisted') && (p.share_token || p.slug) ?
        '<a class="ak-btn sm" href="' + esc(portfolioLink(p)) + '" target="_blank" rel="noopener">' + icon('external-link') + ' Aç</a>' : '—';
      return '<tr data-row>' +
        '<td><b>' + esc(p.full_name || 'İsimsiz') + '</b><br><small>' + esc(p.headline || '') + '</small></td>' +
        '<td>' + esc(shortId(p.user_id)) + '<br><small>' + esc(p.site || '—') + '</small></td>' +
        '<td>' + U.badge(VIS[v] || v, VIS_TONE[v] || 'muted') + '</td>' +
        '<td>' + esc(p.theme || '—') + '</td>' +
        '<td>' + esc(U.fmtDate(p.created_at)) + '</td>' +
        '<td><div class="ak-row">' +
        '<button type="button" class="ak-btn sm" data-act="portfolio-toggle" data-id="' + esc(p.id) + '" data-next="' + esc(next) + '">Görünürlüğü değiştir</button>' +
        link + '</div></td></tr>';
    }).join('');
    return sectionWrap('portfolios', '<div class="ak-card">' +
      '<div class="ak-card-head"><div><h3>Portfolyolar</h3><p class="ak-muted">' + state.portfolios.length + ' portfolyo · salt okunur liste, görünürlük yönetimi yapılabilir.</p></div>' +
      U.badge('Salt okunur', 'muted') + '</div>' + toolbar('portfolios') +
      (rows ? table(['Sahip', 'Üye / Site', 'Görünürlük', 'Tema', 'Oluşturulma', 'İşlemler'], rows) :
        U.empty('Portfolyo bulunamadı', 'Üyeler portfolyo oluşturduğunda burada listelenir.', 'briefcase')) + '</div>');
  }

  function ticketsSection() {
    var filters = [['all', 'Tümü (' + state.tickets.length + ')']].concat(Object.keys(ST).map(function (k) {
      var n = state.tickets.filter(function (t) { return t.status === k; }).length;
      return [k, ST[k] + ' (' + n + ')'];
    }));
    var list = state.tickets.filter(function (t) { return state.ticketStatus === 'all' || t.status === state.ticketStatus; });
    var rows = list.map(function (t) {
      var closed = t.status === 'closed';
      return '<tr data-row>' +
        '<td><b>#' + esc(t.ticket_no || shortId(t.id)) + '</b><br><small>' + esc(U.fmtDate(t.created_at)) + '</small></td>' +
        '<td><b>' + esc(t.subject) + '</b><br><small>' + esc(memberEmail(t)) + ' · ' + esc(t.category || '—') + ' · ' + esc(t.site || '—') + '</small></td>' +
        '<td>' + U.badge(ST[t.status] || t.status || '—', ST_TONE[t.status] || 'muted') + '</td>' +
        '<td><div class="ak-row">' +
        '<button type="button" class="ak-btn sm" data-act="ticket-open" data-id="' + esc(t.id) + '">Detay / Yanıtla</button>' +
        (closed ? '' : '<button type="button" class="ak-btn sm danger" data-act="ticket-close" data-id="' + esc(t.id) + '">Kapat</button>') +
        '</div></td></tr>';
    }).join('');
    var chips = '<div class="ak-chips">' + filters.map(function (f) {
      return '<button type="button" class="ak-chip' + (state.ticketStatus === f[0] ? ' active' : '') +
        '" data-act="ticket-filter" data-status="' + esc(f[0]) + '">' + esc(f[1]) + '</button>';
    }).join('') + '</div>';
    return sectionWrap('tickets', '<div class="ak-card">' +
      '<div class="ak-card-head"><div><h3>Destek talepleri</h3><p class="ak-muted">Tüm üye talepleri; hangi üyeden geldiğini gör, yanıtla, yanıtlandı olarak işaretle veya kapat.</p></div>' +
      U.badge(state.tickets.length + ' talep') + '</div>' + chips + toolbar('tickets') +
      (rows ? table(['Talep', 'Konu · Üye', 'Durum', 'İşlemler'], rows) :
        U.empty('Talep bulunamadı', 'Seçili filtrede destek talebi bulunmuyor.', 'life-buoy')) + '</div>');
  }

  function badgesSection() {
    var add = '<button type="button" class="ak-btn primary sm" data-act="badge-add">' + icon('plus') + ' Yeni rozet</button>';
    var rows = state.badges.map(function (b) {
      var rule = jsonText(b.rule);
      return '<tr data-row>' +
        '<td><b>' + esc(b.title) + '</b><br><small>' + esc(b.code) + '</small></td>' +
        '<td>' + esc(b.icon || 'award') + '</td>' +
        '<td>' + esc(b.points == null ? 0 : b.points) + '</td>' +
        '<td><small>' + esc(rule.slice(0, 80)) + (rule.length > 80 ? '…' : '') + '</small></td>' +
        '<td>' + U.badge(b.is_active === false ? 'Pasif' : 'Aktif', b.is_active === false ? 'muted' : 'success') + '</td>' +
        '<td><div class="ak-row">' +
        '<button type="button" class="ak-btn sm" data-act="badge-edit" data-code="' + esc(b.code) + '">Düzenle</button>' +
        '<button type="button" class="ak-btn sm" data-act="badge-toggle" data-code="' + esc(b.code) + '">' + (b.is_active === false ? 'Etkinleştir' : 'Pasifleştir') + '</button>' +
        '<button type="button" class="ak-btn sm danger" data-act="badge-del" data-code="' + esc(b.code) + '">Sil</button>' +
        '</div></td></tr>';
    }).join('');
    return sectionWrap('badges', '<div class="ak-card">' +
      '<div class="ak-card-head"><div><h3>Rozet tanımları</h3><p class="ak-muted">' + state.badges.length + ' rozet · kural alanı geçerli JSON olmalı.</p></div>' + add + '</div>' +
      toolbar('badges') +
      (rows ? table(['Rozet', 'İkon', 'Puan', 'Kural', 'Durum', 'İşlemler'], rows) :
        U.empty('Rozet tanımı yok', 'Yeni bir başarı rozeti tanımlayabilirsin.', 'award')) + '</div>');
  }

  function announcementsSection() {
    var add = '<button type="button" class="ak-btn primary sm" data-act="ann-add">' + icon('plus') + ' Yeni duyuru</button>';
    var rows = state.announcements.map(function (a) {
      return '<tr data-row>' +
        '<td><b>' + esc(a.title) + '</b><br><small>' + esc((a.body || '').slice(0, 90)) + '</small></td>' +
        '<td>' + U.badge(TONE[a.tone] || a.tone || 'info', TONE_BADGE[a.tone] || 'accent') + '</td>' +
        '<td>' + esc(U.fmtDate(a.created_at)) + '</td>' +
        '<td>' + U.badge(a.is_active === false ? 'Pasif' : 'Aktif', a.is_active === false ? 'muted' : 'success') + '</td>' +
        '<td><div class="ak-row">' +
        '<button type="button" class="ak-btn sm" data-act="ann-edit" data-id="' + esc(a.id) + '">Düzenle</button>' +
        '<button type="button" class="ak-btn sm" data-act="ann-toggle" data-id="' + esc(a.id) + '">' + (a.is_active === false ? 'Etkinleştir' : 'Pasifleştir') + '</button>' +
        '<button type="button" class="ak-btn sm danger" data-act="ann-del" data-id="' + esc(a.id) + '">Sil</button>' +
        '</div></td></tr>';
    }).join('');
    return sectionWrap('announcements', '<div class="ak-card">' +
      '<div class="ak-card-head"><div><h3>Sistem duyuruları</h3><p class="ak-muted">' + state.announcements.length + ' duyuru · üyelere gösterilen bilgilendirmeler.</p></div>' + add + '</div>' +
      toolbar('announcements') +
      (rows ? table(['Duyuru', 'Ton', 'Tarih', 'Durum', 'İşlemler'], rows) :
        U.empty('Duyuru yok', 'Yeni bir sistem duyurusu ekleyebilirsin.', 'megaphone')) + '</div>');
  }

  /* --------------------------- formlar --------------------------- */
  function courseForm(row) {
    row = row || {};
    return U.modal({
      title: row.id ? 'Eğitimi düzenle' : 'Yeni eğitim ekle',
      html: '<div class="ak-form">' +
        field('Kategori', '<input class="ak-input" name="category" value="' + esc(row.category || '') + '" required>') +
        field('Başlık', '<input class="ak-input" name="title" value="' + esc(row.title || '') + '" required>') +
        field('Seviye', selectField('level', [['Başlangıç', 'Başlangıç'], ['Orta', 'Orta'], ['İleri', 'İleri']], row.level || 'Başlangıç')) +
        field('Süre', '<input class="ak-input" name="duration" value="' + esc(row.duration || '') + '" placeholder="Örn. 6 saat">') +
        field('Sağlayıcı', '<input class="ak-input" name="provider" value="' + esc(row.provider || '') + '">') +
        field('Bağlantı', '<input class="ak-input" name="url" type="url" value="' + esc(row.url || '') + '" placeholder="https://..." required>') +
        field('Açıklama', '<textarea class="ak-textarea" name="description">' + esc(row.description || '') + '</textarea>', true) +
        field('Kazanımlar (virgülle ayrı)', '<input class="ak-input" name="objectives" value="' + esc(listText(row.objectives)) + '">', true) +
        field('Etiketler (virgülle ayrı)', '<input class="ak-input" name="tags" value="' + esc(listText(row.tags)) + '">', true) +
        checkField('Aktif', row.is_active !== false) + '</div>',
      saveLabel: row.id ? 'Değişiklikleri kaydet' : 'Eğitimi ekle',
      validate: function (d) {
        if (!String(d.title || '').trim() || !String(d.category || '').trim()) { toast('Başlık ve kategori zorunlu.', 'error'); return false; }
        if (!isHttp(d.url)) { toast('Eğitim bağlantısı http/https ile başlamalı.', 'error'); return false; }
        return true;
      },
      focus: '[name=title]'
    });
  }
  function saveCourse(row) {
    courseForm(row).then(function (d) {
      if (!d) return;
      var data = {
        category: String(d.category).trim(),
        title: String(d.title).trim(),
        description: String(d.description || '').trim(),
        level: String(d.level || 'Başlangıç'),
        duration: String(d.duration || '').trim(),
        provider: String(d.provider || '').trim(),
        url: String(d.url).trim(),
        objectives: splitList(d.objectives),
        tags: splitList(d.tags),
        is_active: !!d.is_active
      };
      var p = row && row.id ? D.update('learning_courses', idFilter(row.id), data) : D.create('learning_courses', data);
      run(p, row && row.id ? 'Eğitim güncellendi.' : 'Eğitim eklendi.');
    });
  }
  function renameCategory(cat) {
    U.modal({
      title: 'Kategoriyi yeniden adlandır',
      html: '<div class="ak-form">' +
        field('Yeni kategori adı', '<input class="ak-input" name="category" value="' + esc(cat.name) + '" required>', true) +
        '<p class="ak-muted full">“' + esc(cat.name) + '” kategorisindeki <b>' + cat.count + '</b> eğitimin kategorisi güncellenecek.</p></div>',
      saveLabel: 'Tümünü güncelle',
      validate: function (d) {
        if (!String(d.category || '').trim()) { toast('Kategori adı boş olamaz.', 'error'); return false; }
        return true;
      },
      focus: '[name=category]'
    }).then(function (d) {
      if (!d) return;
      var next = String(d.category).trim();
      if (next === cat.name) { toast('Kategori adı değişmedi.', 'info'); return; }
      var items = state.courses.filter(function (c) { return String(c.category || '').trim() === cat.name; });
      var jobs = items.map(function (c) { return D.update('learning_courses', idFilter(c.id), { category: next }); });
      run(Promise.all(jobs), items.length + ' eğitimin kategorisi güncellendi.');
    });
  }

  function jobForm(row) {
    row = row || {};
    return U.modal({
      title: row.id ? 'İlanı düzenle' : 'Yeni iş ilanı',
      html: '<div class="ak-form">' +
        field('Kaynak adı', '<input class="ak-input" name="source" value="' + esc(row.source || '') + '" placeholder="Örn. Şirket kariyer sitesi" required>') +
        field('Kaynak bağlantısı', '<input class="ak-input" name="source_url" type="url" value="' + esc(row.source_url || '') + '" placeholder="https://..." required>') +
        field('Başlık', '<input class="ak-input" name="title" value="' + esc(row.title || '') + '" required>') +
        field('Şirket', '<input class="ak-input" name="company" value="' + esc(row.company || '') + '" required>') +
        field('Şehir', '<input class="ak-input" name="city" value="' + esc(row.city || '') + '">') +
        field('Kategori', '<input class="ak-input" name="category" value="' + esc(row.category || '') + '">') +
        field('Çalışma türü', selectField('employment_type', [
          ['full_time', 'Tam zamanlı'], ['part_time', 'Yarı zamanlı'], ['internship', 'Staj'],
          ['remote', 'Uzaktan'], ['new_grad', 'Yeni mezun']
        ], row.employment_type || 'full_time')) +
        field('Deneyim', selectField('experience_level', [
          ['entry', 'Yeni mezun'], ['junior', '1–3 yıl'], ['mid', '3–5 yıl'], ['senior', '5+ yıl']
        ], row.experience_level || 'entry')) +
        field('Son tarih', '<input class="ak-input" name="deadline" type="date" value="' + esc(row.deadline || '') + '">') +
        field('Etiketler (virgülle ayrı)', '<input class="ak-input" name="tags" value="' + esc(listText(row.tags)) + '">', true) +
        field('Açıklama', '<textarea class="ak-textarea" name="description">' + esc(row.description || '') + '</textarea>', true) +
        checkField('Aktif', row.is_active !== false) + '</div>',
      saveLabel: row.id ? 'Değişiklikleri kaydet' : 'İlanı ekle',
      validate: function (d) {
        if (!String(d.source || '').trim() || !isHttp(d.source_url)) { toast('Doğrulanmış kaynak bağlantısı zorunlu', 'error'); return false; }
        if (!String(d.title || '').trim() || !String(d.company || '').trim()) { toast('İlan başlığı ve şirket zorunlu.', 'error'); return false; }
        return true;
      },
      focus: '[name=source_url]'
    });
  }
  function saveJob(row) {
    jobForm(row).then(function (d) {
      if (!d) return;
      var data = {
        source: String(d.source).trim(),
        source_url: String(d.source_url).trim(),
        title: String(d.title).trim(),
        company: String(d.company).trim(),
        city: String(d.city || '').trim(),
        category: String(d.category || '').trim(),
        employment_type: String(d.employment_type || 'full_time'),
        experience_level: String(d.experience_level || 'entry'),
        description: String(d.description || '').trim(),
        tags: splitList(d.tags),
        deadline: String(d.deadline || '') || null,
        is_active: !!d.is_active
      };
      if (!row || !row.id) data.created_by = D.uid();
      var p = row && row.id ? D.update('job_listings', idFilter(row.id), data) : D.create('job_listings', data);
      run(p, row && row.id ? 'İlan güncellendi.' : 'İlan eklendi.');
    });
  }

  function badgeForm(row) {
    row = row || {};
    var edit = !!row.code;
    return U.modal({
      title: edit ? 'Rozeti düzenle' : 'Yeni rozet tanımla',
      html: '<div class="ak-form">' +
        field('Kod', '<input class="ak-input" name="code" value="' + esc(row.code || '') + '"' + (edit ? ' readonly' : '') + ' required>') +
        field('Başlık', '<input class="ak-input" name="title" value="' + esc(row.title || '') + '" required>') +
        field('Puan', '<input class="ak-input" name="points" type="number" min="0" value="' + esc(row.points == null ? 10 : row.points) + '">') +
        field('İkon', '<input class="ak-input" name="icon" value="' + esc(row.icon || 'award') + '">') +
        field('Kural (JSON)', '<textarea class="ak-textarea" name="rule">' + esc(jsonText(row.rule)) + '</textarea>', true) +
        field('Açıklama', '<textarea class="ak-textarea" name="description">' + esc(row.description || '') + '</textarea>', true) +
        checkField('Aktif', row.is_active !== false) + '</div>',
      saveLabel: edit ? 'Değişiklikleri kaydet' : 'Rozeti oluştur',
      validate: function (d) {
        var code = String(d.code || '').trim();
        if (!code || !String(d.title || '').trim()) { toast('Kod ve başlık zorunlu.', 'error'); return false; }
        if (!/^[A-Za-z0-9_.-]+$/.test(code)) { toast('Kod yalnızca harf, rakam, nokta, _ ve - içerebilir.', 'error'); return false; }
        try { JSON.parse(String(d.rule || '{}')); } catch (e) { toast('Kural alanı geçerli bir JSON olmalı.', 'error'); return false; }
        return true;
      },
      focus: '[name=title]'
    });
  }
  function saveBadge(row) {
    badgeForm(row).then(function (d) {
      if (!d) return;
      var pts = parseInt(d.points, 10);
      if (!isFinite(pts) || pts < 0) pts = 0;
      var data = {
        code: String(d.code).trim(),
        title: String(d.title).trim(),
        description: String(d.description || '').trim(),
        icon: String(d.icon || 'award').trim() || 'award',
        points: pts,
        rule: JSON.parse(String(d.rule || '{}')),
        is_active: !!d.is_active
      };
      var code = row && row.code ? row.code : data.code;
      var p = editFlag(row) ? D.update('achievement_definitions', codeFilter(code), data) : D.create('achievement_definitions', data);
      run(p, editFlag(row) ? 'Rozet güncellendi.' : 'Rozet oluşturuldu.');
    });
  }
  function editFlag(row) { return !!(row && row.code); }

  function annForm(row) {
    row = row || {};
    return U.modal({
      title: row.id ? 'Duyuruyu düzenle' : 'Yeni duyuru',
      html: '<div class="ak-form">' +
        field('Başlık', '<input class="ak-input" name="title" value="' + esc(row.title || '') + '" required>', true) +
        field('İçerik', '<textarea class="ak-textarea" name="body">' + esc(row.body || '') + '</textarea>', true) +
        field('Ton', selectField('tone', [['info', 'Bilgi'], ['success', 'Başarı'], ['warning', 'Uyarı']], row.tone || 'info')) +
        checkField('Aktif', row.is_active !== false) + '</div>',
      saveLabel: row.id ? 'Değişiklikleri kaydet' : 'Duyuruyu yayınla',
      validate: function (d) {
        if (!String(d.title || '').trim() || !String(d.body || '').trim()) { toast('Başlık ve içerik zorunlu.', 'error'); return false; }
        return true;
      },
      focus: '[name=title]'
    });
  }
  function saveAnn(row) {
    annForm(row).then(function (d) {
      if (!d) return;
      var data = {
        title: String(d.title).trim(),
        body: String(d.body).trim(),
        tone: String(d.tone || 'info'),
        is_active: !!d.is_active
      };
      if (!row || !row.id) data.created_by = D.uid();
      var p = row && row.id ? D.update('system_announcements', idFilter(row.id), data) : D.create('system_announcements', data);
      run(p, row && row.id ? 'Duyuru güncellendi.' : 'Duyuru yayınlandı.');
    });
  }

  /* --------------------------- destek talebi --------------------------- */
  function openTicket(t) {
    D.list('support_messages', 'ticket_id=eq.' + encodeURIComponent(t.id) + '&order=created_at.asc')
      .then(function (msgs) {
        var thread = (msgs && msgs.length) ? '<ul class="ak-timeline">' + msgs.map(function (m) {
          return '<li><time>' + esc(U.fmtDateTime(m.created_at) + ' · ' + (m.sender === 'admin' ? 'Yönetici' : 'Üye')) + '</time>' +
            '<p>' + esc(m.body) + '</p></li>';
        }).join('') + '</ul>' : '<p class="ak-muted">Bu talebe henüz mesaj yazılmadı.</p>';
        return U.modal({
          title: 'Talep #' + (t.ticket_no || shortId(t.id)),
          html: '<div class="ak-stack">' +
            '<div class="ak-card"><div class="ak-card-head"><div><h3>' + esc(t.subject) + '</h3>' +
            '<p class="ak-muted">' + esc(memberEmail(t)) + ' · ' + esc(t.site || '—') + ' · ' + esc(U.fmtDateTime(t.created_at)) + '</p></div>' +
            U.badge(ST[t.status] || t.status || '—', ST_TONE[t.status] || 'muted') + '</div>' +
            '<p>' + esc(t.description) + '</p></div>' +
            '<div><h4 class="ak-label">Mesajlar</h4>' + thread + '</div>' +
            '<div class="ak-form">' + field('Yanıtın', '<textarea class="ak-textarea" name="body" placeholder="Üyeye yazacağın yanıtı gir…"></textarea>', true) + '</div></div>',
          saveLabel: 'Yanıtı gönder',
          validate: function (d) {
            if (!String(d.body || '').trim()) { toast('Yanıt boş olamaz.', 'error'); return false; }
            return true;
          },
          focus: '[name=body]'
        });
      })
      .then(function (d) {
        if (!d) return;
        var me = D.uid();
        if (!me) { toast('Yanıt göndermek için giriş yapmalısın.', 'error'); return; }
        var p = D.create('support_messages', {
          ticket_id: t.id,
          user_id: me,
          sender: 'admin',
          body: String(d.body).trim()
        }).then(function () {
          return D.update('support_tickets', idFilter(t.id), { status: 'answered' });
        });
        return run(p, 'Yanıt gönderildi ve talep yanıtlandı olarak işaretlendi.');
      })
      .catch(function (e) { fail(e, 'Talep açılamadı'); });
  }

  /* --------------------------- olay bağlama --------------------------- */
  function applySearch(root) {
    Object.keys(state.search).forEach(function (key) {
      var q = norm(state.search[key]);
      if (!q) return;
      var sec = root.querySelector('[data-section="' + key + '"]');
      if (!sec) return;
      var rows = sec.querySelectorAll('tbody [data-row]');
      for (var i = 0; i < rows.length; i++) {
        rows[i].hidden = norm(rows[i].textContent).indexOf(q) < 0;
      }
    });
  }
  function onInput(e) {
    var el = e.target;
    var key = el && el.getAttribute && el.getAttribute('data-search');
    if (!key) return;
    state.search[key] = el.value || '';
    var sec = el.closest ? el.closest('[data-section]') : null;
    if (!sec) return;
    var q = norm(state.search[key]);
    var rows = sec.querySelectorAll('tbody [data-row]');
    for (var i = 0; i < rows.length; i++) rows[i].hidden = !!q && norm(rows[i].textContent).indexOf(q) < 0;
  }
  function onClick(e) {
    var root = document.querySelector('#panelContent .ak-module[data-ak-admin]');
    if (!root) return;
    var tabEl = e.target && e.target.closest ? e.target.closest('[data-ak-tab]') : null;
    if (tabEl && root.contains(tabEl)) {
      state.tab = tabEl.getAttribute('data-ak-tab') || 'stats';
      paint();
      return;
    }
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el || !root.contains(el)) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');
    var code = el.getAttribute('data-code');

    if (act === 'reload') { load(false); return; }
    if (act === 'stats-refresh') { loadStats().then(function () { toast('İstatistikler güncellendi.', 'success'); }); return; }
    if (act === 'ticket-filter') { state.ticketStatus = el.getAttribute('data-status') || 'all'; paint(); return; }

    if (act === 'course-add') { saveCourse(null); return; }
    if (act === 'course-edit') { var c = find(state.courses, id); if (c) saveCourse(c); return; }
    if (act === 'course-toggle') {
      var c2 = find(state.courses, id); if (!c2) return;
      var cNext = c2.is_active === false;
      run(D.update('learning_courses', idFilter(id), { is_active: cNext }), cNext ? 'Eğitim etkinleştirildi.' : 'Eğitim pasifleştirildi.');
      return;
    }
    if (act === 'course-del') { confirmDelete('Eğitimi', function () { return D.remove('learning_courses', idFilter(id)); }, 'Eğitim silindi.'); return; }
    if (act === 'cat-rename') {
      var cat = categories().filter(function (x) { return x.name === el.getAttribute('data-cat'); })[0];
      if (cat) renameCategory(cat);
      return;
    }
    if (act === 'job-add') { saveJob(null); return; }
    if (act === 'job-edit') { var j = find(state.jobs, id); if (j) saveJob(j); return; }
    if (act === 'job-toggle') {
      var j2 = find(state.jobs, id); if (!j2) return;
      var jNext = j2.is_active === false;
      run(D.update('job_listings', idFilter(id), { is_active: jNext }), jNext ? 'İlan etkinleştirildi.' : 'İlan pasifleştirildi.');
      return;
    }
    if (act === 'job-del') { confirmDelete('İlanı', function () { return D.remove('job_listings', idFilter(id)); }, 'İlan silindi.'); return; }
    if (act === 'portfolio-toggle') {
      var next = el.getAttribute('data-next') || 'private';
      run(D.update('portfolios', idFilter(id), { visibility: next }), 'Portfolyo görünürlüğü “' + (VIS[next] || next) + '” olarak güncellendi.');
      return;
    }
    if (act === 'ticket-open') { var t = find(state.tickets, id); if (t) openTicket(t); return; }
    if (act === 'ticket-close') {
      confirmAction('Bu destek talebi kapatılacak. Devam etmek istediğine emin misin?', function () {
        return D.update('support_tickets', idFilter(id), { status: 'closed', closed_at: nowISO() });
      }, 'Destek talebi kapatıldı.');
      return;
    }
    if (act === 'badge-add') { saveBadge(null); return; }
    if (act === 'badge-edit') { var b = findCode(state.badges, code); if (b) saveBadge(b); return; }
    if (act === 'badge-toggle') {
      var b2 = findCode(state.badges, code); if (!b2) return;
      var bNext = b2.is_active === false;
      run(D.update('achievement_definitions', codeFilter(code), { is_active: bNext }), bNext ? 'Rozet etkinleştirildi.' : 'Rozet pasifleştirildi.');
      return;
    }
    if (act === 'badge-del') {
      confirmDelete('Rozeti', function () { return D.remove('achievement_definitions', codeFilter(code)); }, 'Rozet silindi.');
      return;
    }
    if (act === 'ann-add') { saveAnn(null); return; }
    if (act === 'ann-edit') { var a = find(state.announcements, id); if (a) saveAnn(a); return; }
    if (act === 'ann-toggle') {
      var a2 = find(state.announcements, id); if (!a2) return;
      var aNext = a2.is_active === false;
      run(D.update('system_announcements', idFilter(id), { is_active: aNext }), aNext ? 'Duyuru etkinleştirildi.' : 'Duyuru pasifleştirildi.');
      return;
    }
    if (act === 'ann-del') { confirmDelete('Duyuruyu', function () { return D.remove('system_announcements', idFilter(id)); }, 'Duyuru silindi.'); }
  }
  function wire() {
    var root = document.querySelector('#panelContent .ak-module[data-ak-admin]');
    if (!root) return;
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    applySearch(root);
  }

  /* --------------------------- sözleşme --------------------------- */
  function bind() {
    state.checked = false;
    state.admin = false;
    state.loading = true;
    state.error = '';
    state.tab = 'stats';
    state.ticketStatus = 'all';
    state.search = {};
    state.stats = {};
    paint();
    return D.rpc('is_admin', {}).then(function (res) {
      state.checked = true;
      if (res !== true) {
        state.admin = false;
        state.loading = false;
        paint();
        return false;
      }
      state.admin = true;
      return load(true).then(function () { return true; });
    }).catch(function (e) {
      state.checked = true;
      state.admin = false;
      state.loading = false;
      state.error = (e && e.message) || 'Yetki doğrulanamadı.';
      toast(state.error, 'error');
      paint();
      return false;
    });
  }

  window.AKKPages.admin = { render: render, bind: bind };
})();
