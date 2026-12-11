/* Eğitim Merkezi modülü — window.AKKPages.learning
   Kurs kataloğu, arama/kategori filtresi, detay ve kişisel ilerleme takibi.
   Veri katmanı: AKKData (Supabase) · Arayüz: AKKUI */
(function () {
  'use strict';

  window.AKKPages = window.AKKPages || {};

  var D = window.AKKData;
  var UI = window.AKKUI;

  if (!D || !UI) {
    window.AKKPages.learning = {
      render: function () { return '<div class="ak-module"><p>Veri katmanı yüklenemedi.</p></div>'; },
      bind: function () {}
    };
    return;
  }

  var esc = UI.esc;
  var MOD = 'learning';
  var CATEGORIES = [
    'Tümü', 'Yazılım geliştirme', 'Web tasarımı', 'Grafik tasarım', 'Dijital pazarlama',
    'İşletme', 'Finans', 'İletişim', 'Yabancı dil', 'Kişisel gelişim', 'Teknoloji'
  ];
  var TABS = [
    ['catalog', 'Katalog'], ['ongoing', 'Devam eden'], ['completed', 'Tamamlanan'],
    ['favorites', 'Favoriler'], ['history', 'Geçmiş']
  ];

  var state = {
    tab: 'catalog', category: 'Tümü', q: '',
    courses: [], progress: [], loading: true, error: null, bound: false
  };

  /* ---------- yardımcılar ---------- */
  function norm(s) {
    return String(s == null ? '' : s).toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
      .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
  }
  function arr(v) {
    if (v == null) return [];
    var a = v;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = []; } }
    if (!Array.isArray(a)) return [];
    return a.map(function (x) {
      if (x == null) return '';
      if (typeof x === 'object') return String(x.text || x.title || x.name || x.label || x.value || '');
      return String(x);
    }).filter(function (s) { return s !== ''; });
  }
  function safeUrl(u) {
    u = String(u == null ? '' : u).trim();
    return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : '';
  }
  function courseById(id) {
    for (var i = 0; i < state.courses.length; i++) if (state.courses[i].id === id) return state.courses[i];
    return null;
  }
  function rowFor(courseId) {
    for (var i = 0; i < state.progress.length; i++) if (state.progress[i] && state.progress[i].course_id === courseId) return state.progress[i];
    return null;
  }
  function rowsOf(kind) {
    if (kind === 'ongoing') return state.progress.filter(function (p) {
      return p.status === 'in_progress' || (p.status !== 'completed' && Number(p.progress) > 0);
    });
    if (kind === 'completed') return state.progress.filter(function (p) {
      return p.status === 'completed' || Number(p.progress) >= 100;
    });
    if (kind === 'favorites') return state.progress.filter(function (p) { return !!p.is_favorite; });
    return state.progress.slice();
  }
  function badge(t, tone) { return UI.badge(t, tone); }

  /* ---------- HTML parçaları ---------- */
  function statsHtml() {
    function s(n, label) { return '<div class="ak-stat"><b>' + esc(n) + '</b><span>' + esc(label) + '</span></div>'; }
    return '<div class="ak-stats">' +
      s(state.courses.length, 'Kurs kataloğu') +
      s(rowsOf('ongoing').length, 'Devam eden') +
      s(rowsOf('completed').length, 'Tamamlanan') +
      s(rowsOf('favorites').length, 'Favori') +
      '</div>';
  }
  function toolbarHtml() {
    return '<div class="ak-toolbar">' +
      '<div class="ak-search"><i data-lucide="search"></i>' +
        '<input id="akLearnSearch" type="search" placeholder="Kurs, sağlayıcı veya konu ara…" value="' + esc(state.q) + '" autocomplete="off">' +
      '</div>' +
      '<div class="ak-chips">' + CATEGORIES.map(function (c) {
        return '<button type="button" class="ak-chip' + (state.category === c ? ' active' : '') +
          '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div>' +
      '</div>';
  }
  function catalogCards(list) {
    return '<div class="ak-grid">' + list.map(function (c) {
      var p = rowFor(c.id);
      var pct = p ? (Number(p.progress) || 0) : 0;
      var done = !!(p && (p.status === 'completed' || pct >= 100));
      var fav = !!(p && p.is_favorite);
      var objs = arr(c.objectives);
      var tags = arr(c.tags);
      var desc = String(c.description || '');
      return '<article class="ak-card hover">' +
        '<div class="ak-card-head"><div><h3>' + esc(c.title || 'İsimsiz kurs') + '</h3>' +
          '<p class="ak-muted">' + esc(c.provider || 'Sağlayıcı belirtilmemiş') + '</p></div>' +
          badge(c.level || 'Seviye yok', done ? 'success' : 'accent') + '</div>' +
        '<p>' + esc(desc.slice(0, 150)) + (desc.length > 150 ? '…' : '') + '</p>' +
        '<div class="ak-row">' + (c.duration ? badge(c.duration, 'muted') : '') +
          (c.category ? badge(c.category, 'muted') : '') + '</div>' +
        (objs.length ? '<h4>Öğrenme hedefleri</h4><ul class="ak-list">' +
          objs.slice(0, 3).map(function (o) { return '<li><span class="ak-dot"></span><span>' + esc(o) + '</span></li>'; }).join('') +
          (objs.length > 3 ? '<li><span class="ak-dot"></span><span>+' + (objs.length - 3) + ' hedef daha</span></li>' : '') +
          '</ul>' : '') +
        (tags.length ? '<div style="margin-top:8px">' + tags.slice(0, 5).map(function (t) {
          return '<span class="ak-tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="ak-divider"></div>' +
        '<div class="ak-progress-label"><span>' + (done ? 'Tamamlandı' : (p ? 'İlerleme' : 'Başlamadın')) +
          '</span><span>%' + esc(pct) + '</span></div>' + UI.bar(pct, done ? 'success' : '') +
        '<div class="ak-card-foot">' +
          '<button type="button" class="ak-btn sm" data-act="detail" data-id="' + esc(c.id) + '">Detaylar</button>' +
          '<button type="button" class="ak-btn sm primary" data-act="' + (p ? (done ? 'reopen' : 'progress') : 'start') +
            '" data-id="' + esc(c.id) + '">' + (p ? (done ? 'Tekrar başla' : '%' + pct + ' · Devam et') : 'Öğrenmeye başla') + '</button>' +
          '<button type="button" class="ak-icon-btn' + (fav ? ' danger' : '') + '" data-act="fav" data-id="' + esc(c.id) +
            '" aria-label="Favoriyi değiştir"><i data-lucide="star" style="width:15px;height:15px;' + (fav ? 'fill:currentColor' : '') + '"></i></button>' +
          (p ? '<button type="button" class="ak-icon-btn" data-act="notes" data-id="' + esc(c.id) +
            '" aria-label="Notlarım"><i data-lucide="notebook-pen" style="width:15px;height:15px"></i></button>' : '') +
        '</div></article>';
    }).join('') + '</div>';
  }
  function myCards(rows) {
    return '<div class="ak-grid">' + rows.map(function (p) {
      var c = courseById(p.course_id);
      if (!c) return '';
      var pct = Number(p.progress) || 0;
      var done = p.status === 'completed' || pct >= 100;
      return '<article class="ak-card">' +
        '<div class="ak-card-head"><div><h3>' + esc(c.title || 'İsimsiz kurs') + '</h3>' +
          '<p class="ak-muted">' + esc(c.provider || '') + '</p></div>' +
          badge(done ? 'Tamamlandı' : (p.status === 'in_progress' ? 'Devam ediyor' : 'Bekliyor'), done ? 'success' : 'warn') + '</div>' +
        '<div class="ak-progress-label"><span>İlerleme</span><span>%' + esc(pct) + '</span></div>' + UI.bar(pct, done ? 'success' : '') +
        (p.completed_at ? '<p class="ak-muted" style="font-size:.76rem;margin-top:8px">Tamamlandı: ' + esc(UI.fmtDate(p.completed_at)) + '</p>' : '') +
        (p.notes ? '<p style="margin-top:8px">' + esc(p.notes) + '</p>' : '') +
        '<div class="ak-card-foot">' +
          '<button type="button" class="ak-btn sm" data-act="detail" data-id="' + esc(c.id) + '">Detay</button>' +
          '<button type="button" class="ak-btn sm" data-act="progress" data-id="' + esc(c.id) + '">% güncelle</button>' +
          (done ? '' : '<button type="button" class="ak-btn sm primary" data-act="complete" data-id="' + esc(c.id) + '">Tamamla</button>') +
          '<button type="button" class="ak-icon-btn' + (p.is_favorite ? ' danger' : '') + '" data-act="fav" data-id="' + esc(c.id) +
            '" aria-label="Favori"><i data-lucide="star" style="width:15px;height:15px;' + (p.is_favorite ? 'fill:currentColor' : '') + '"></i></button>' +
          '<button type="button" class="ak-icon-btn" data-act="notes" data-id="' + esc(c.id) +
            '" aria-label="Notlarım"><i data-lucide="notebook-pen" style="width:15px;height:15px"></i></button>' +
          '<button type="button" class="ak-icon-btn danger" data-act="remove" data-id="' + esc(c.id) +
            '" aria-label="Listeden kaldır"><i data-lucide="trash-2" style="width:15px;height:15px"></i></button>' +
        '</div></article>';
    }).join('') + '</div>';
  }
  function bodyHtml() {
    if (state.loading) return UI.skeleton(4);
    if (state.error) return UI.errorBox(state.error);
    if (state.tab === 'catalog') {
      var q = norm(state.q);
      var list = state.courses.filter(function (c) {
        var catOk = state.category === 'Tümü' || c.category === state.category;
        var hay = norm([c.title, c.description, c.provider, c.category, arr(c.tags).join(' ')].join(' '));
        return catOk && (!q || hay.indexOf(q) !== -1);
      });
      return list.length ? catalogCards(list) : UI.empty('Kurs bulunamadı', 'Arama kelimesini veya kategoriyi değiştirmeyi dene.', 'search');
    }
    var rows = rowsOf(state.tab).filter(function (p) { return !!courseById(p.course_id); });
    if (state.q) {
      var nq = norm(state.q);
      rows = rows.filter(function (p) {
        var c = courseById(p.course_id);
        return norm([c.title, c.provider, c.description].join(' ')).indexOf(nq) !== -1;
      });
    }
    var titles = {
      ongoing: ['Devam eden kurs yok', 'Katalogdan bir kursa başladığında burada görünür.'],
      completed: ['Henüz tamamlanan kurs yok', 'Bir kursu %100 tamamladığında burada listelenir.'],
      favorites: ['Favori kursun yok', 'Kurs kartındaki yıldız ikonuyla favorilerine ekle.'],
      history: ['Geçmişin henüz oluşmadı', 'Başladığın ve tamamladığın tüm kurslar burada birikir.']
    };
    var t = titles[state.tab] || ['Kurs bulunamadı', 'Filtrelerini değiştirmeyi dene.'];
    return rows.length ? myCards(rows) : UI.empty(t[0], t[1], 'book-open');
  }
  function shell() {
    return '<div class="ak-module" data-ak-module="' + MOD + '">' +
      UI.head('Eğitim Merkezi', 'Ücretsiz ve güvenilir kaynaklarla öğren; ilerlemeni kendi takip et.',
        '<button type="button" class="ak-btn" data-act="refresh"><i data-lucide="refresh-cw"></i> Yenile</button>') +
      statsHtml() + UI.tabs(TABS, state.tab) + toolbarHtml() +
      '<div id="akLearningBody">' + bodyHtml() + '</div>' +
      '</div>';
  }
  function mountAll() {
    UI.mount(shell());
    var ti = document.getElementById('panelTitle'); if (ti) ti.textContent = 'Eğitim Merkezi';
    var su = document.getElementById('panelSubtitle'); if (su) su.textContent = 'Ücretsiz kaynaklarla öğren, ilerlemeni takip et';
  }
  function ensureMount() {
    var c = document.getElementById('panelContent');
    if (c && !c.querySelector('.ak-module[data-ak-module="' + MOD + '"]')) UI.mount(shell());
  }

  /* ---------- veri ---------- */
  function load() {
    state.loading = true; state.error = null; mountAll();
    return Promise.all([
      D.list('learning_courses', 'select=*'),
      D.list('user_course_progress', D.ownFilter('select=*'))
    ]).then(function (res) {
      state.courses = (res[0] || []).filter(function (c) { return c && c.is_active !== false; });
      state.progress = res[1] || [];
      state.loading = false; mountAll();
    }).catch(function (e) {
      state.loading = false;
      state.error = (e && e.message) || 'Kurslar yüklenemedi.';
      mountAll(); UI.toast(state.error, 'error');
    });
  }
  function ensureRow(courseId) {
    var r = rowFor(courseId);
    if (r) return Promise.resolve(r);
    return D.create('user_course_progress', D.ownRow({
      course_id: courseId, status: 'in_progress', progress: 0, is_favorite: false, notes: ''
    })).then(function (row) { state.progress.push(row || {}); return row || {}; });
  }
  function run(fn, msg) {
    try { D.need(); } catch (e) { UI.toast(e.message || 'Bu işlem için giriş yapmalısın.', 'error'); return; }
    Promise.resolve().then(fn).then(function () {
      if (msg) UI.toast(msg, 'success');
      return load();
    }).catch(function (e) { UI.toast((e && e.message) || 'İşlem gerçekleştirilemedi.', 'error'); });
  }

  /* ---------- modallar ---------- */
  function showDetail(c) {
    if (!c) return;
    var objs = arr(c.objectives), tags = arr(c.tags), url = safeUrl(c.url);
    var wrap = document.createElement('div'); wrap.className = 'ak-modal-wrap';
    wrap.innerHTML = '<div class="ak-modal">' +
      '<div class="ak-modal-head"><h3>' + esc(c.title || 'Kurs detayı') + '</h3>' +
        '<button type="button" class="ak-modal-x" data-close aria-label="Kapat">×</button></div>' +
      '<div class="ak-modal-body">' +
        '<div class="ak-row">' + badge(c.level || 'Seviye belirtilmemiş') + badge(c.duration || 'Süre belirtilmemiş', 'muted') +
          (c.provider ? badge(c.provider, 'muted') : '') + (c.category ? badge(c.category, 'muted') : '') + '</div>' +
        '<div class="ak-divider"></div>' +
        '<h4 class="ak-label">Açıklama</h4><p>' + esc(c.description || 'Bu kurs için açıklama bulunmuyor.') + '</p>' +
        '<h4 class="ak-label">Öğrenme hedefleri</h4>' +
        (objs.length ? '<ul class="ak-list">' + objs.map(function (o) {
          return '<li><span class="ak-dot"></span><span>' + esc(o) + '</span></li>'; }).join('') + '</ul>' :
          '<p class="ak-muted">Bu kurs için hedef listesi paylaşılmamış.</p>') +
        (tags.length ? '<h4 class="ak-label">Etiketler</h4><div>' + tags.map(function (t) {
          return '<span class="ak-tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="ak-divider"></div>' +
        (url ? '<a class="ak-btn primary" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Kaynağa git ↗</a>' :
          '<p class="ak-muted">Bu kurs için harici kaynak bağlantısı bulunmuyor.</p>') +
        '<p class="ak-muted" style="font-size:.74rem;margin-top:10px">Sertifika veya içerik vaadi verilmez; yalnızca kaynak bağlantısı gösterilir.</p>' +
      '</div><div class="ak-modal-foot"><button type="button" class="ak-btn" data-close>Kapat</button></div>' +
      '</div>';
    document.body.appendChild(wrap);
    function close() { wrap.remove(); }
    wrap.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = close; });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    UI.refreshIcons();
  }
  function openProgress(courseId) {
    var r = rowFor(courseId);
    UI.modal({
      title: 'İlerlemeyi güncelle',
      html: '<div class="ak-field"><label for="akPct">İlerleme yüzdesi (0–100)</label>' +
        '<input class="ak-input" type="number" id="akPct" name="progress" min="0" max="100" value="' + esc(r ? (Number(r.progress) || 0) : 0) + '"></div>',
      saveLabel: 'Kaydet', focus: '#akPct'
    }).then(function (data) {
      if (!data) return;
      var pct = parseInt(data.progress, 10); if (!isFinite(pct)) pct = 0;
      pct = Math.max(0, Math.min(100, pct));
      run(function () {
        return ensureRow(courseId).then(function (row) {
          var patch = { progress: pct, status: pct >= 100 ? 'completed' : 'in_progress' };
          patch.completed_at = pct >= 100 ? new Date().toISOString() : null;
          return D.update('user_course_progress', D.ownFilter('id=eq.' + row.id), patch);
        });
      }, 'İlerleme güncellendi.');
    });
  }
  function openNotes(courseId) {
    var r = rowFor(courseId);
    UI.modal({
      title: 'Kurs notlarım',
      html: '<div class="ak-field full"><label for="akNotes">Notlar</label>' +
        '<textarea class="ak-textarea" id="akNotes" name="notes" rows="5" placeholder="Bu kursla ilgili notların…">' + esc(r && r.notes ? r.notes : '') + '</textarea></div>',
      saveLabel: 'Kaydet', focus: '#akNotes'
    }).then(function (data) {
      if (!data) return;
      run(function () {
        return ensureRow(courseId).then(function (row) {
          return D.update('user_course_progress', D.ownFilter('id=eq.' + row.id), { notes: String(data.notes || '') });
        });
      }, 'Notlar kaydedildi.');
    });
  }
  function handle(act, id) {
    if (act === 'detail') { showDetail(courseById(id)); return; }
    if (act === 'refresh') { load(); return; }
    if (act === 'start') {
      run(function () {
        return D.create('user_course_progress', D.ownRow({
          course_id: id, status: 'in_progress', progress: 0, is_favorite: false, notes: ''
        }));
      }, 'Kurs öğrenme listen eklendi.');
      return;
    }
    if (act === 'reopen') {
      run(function () { return ensureRow(id).then(function (r) {
        return D.update('user_course_progress', D.ownFilter('id=eq.' + r.id), { status: 'in_progress', progress: 0, completed_at: null });
      }); }, 'Kurs yeniden başlatıldı.');
      return;
    }
    if (act === 'progress') { openProgress(id); return; }
    if (act === 'complete') {
      run(function () { return ensureRow(id).then(function (r) {
        return D.update('user_course_progress', D.ownFilter('id=eq.' + r.id), {
          status: 'completed', progress: 100, completed_at: new Date().toISOString()
        });
      }); }, 'Kurs tamamlandı. Tebrikler!');
      return;
    }
    if (act === 'fav') {
      run(function () { return ensureRow(id).then(function (r) {
        return D.update('user_course_progress', D.ownFilter('id=eq.' + r.id), { is_favorite: !r.is_favorite });
      }); }, 'Favori durumu güncellendi.');
      return;
    }
    if (act === 'notes') { openNotes(id); return; }
    if (act === 'remove') {
      var r = rowFor(id);
      if (!r) return;
      UI.confirm('Bu kursu öğrenme listen kaldırmak istiyor musun?').then(function (ok) {
        if (!ok) return;
        run(function () { return D.remove('user_course_progress', D.ownFilter('id=eq.' + r.id)); }, 'Kurs listeden kaldırıldı.');
      });
    }
  }

  /* ---------- olay bağlama ---------- */
  function bindEvents() {
    var c = document.getElementById('panelContent');
    if (!c) return;
    c.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'akLearnSearch') {
        state.q = e.target.value || '';
        var b = document.getElementById('akLearningBody');
        if (b) { b.innerHTML = bodyHtml(); UI.refreshIcons(); }
      }
    });
    c.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-ak-tab],[data-cat],[data-act]') : null;
      if (!t || !c.contains(t)) return;
      if (t.hasAttribute('data-ak-tab')) { state.tab = t.getAttribute('data-ak-tab'); mountAll(); return; }
      if (t.hasAttribute('data-cat')) { state.category = t.getAttribute('data-cat'); mountAll(); return; }
      handle(t.getAttribute('data-act'), t.getAttribute('data-id'));
    });
  }
  function bind() {
    if (state.bound) return;
    state.bound = true;
    ensureMount(); bindEvents(); load();
  }
  function boot() {
    if (document.body && document.body.getAttribute('data-dashboard') === MOD) { ensureMount(); bind(); }
  }

  window.AKKPages.learning = { render: shell, bind: bind };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
