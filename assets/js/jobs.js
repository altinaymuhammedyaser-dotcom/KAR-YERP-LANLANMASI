/* İş ve Staj Fırsatları modülü — window.AKKPages.jobs
   Gerçek ilan listeleri, filtreler, kaydetme ve harici kaynak bağlantıları.
   Veri katmanı: AKKData (Supabase) · Arayüz: AKKUI. Sahte ilan üretilmez. */
(function () {
  'use strict';

  window.AKKPages = window.AKKPages || {};

  var D = window.AKKData;
  var UI = window.AKKUI;

  if (!D || !UI) {
    window.AKKPages.jobs = {
      render: function () { return '<div class="ak-module"><p>Veri katmanı yüklenemedi.</p></div>'; },
      bind: function () {}
    };
    return;
  }

  var esc = UI.esc;
  var MOD = 'jobs';
  var TABS = [
    ['all', 'Tüm ilanlar'], ['employer', 'İş yeri ilanları'], ['internship', 'Staj'], ['new_grad', 'Yeni mezun'],
    ['remote', 'Uzaktan'], ['saved', 'Kaydedilenlerim']
  ];
  var EMPLOYMENT = {
    full_time: ['Tam zamanlı', 'accent'], part_time: ['Yarım zamanlı', 'muted'],
    internship: ['Staj', 'warn'], remote: ['Uzaktan', 'success'], new_grad: ['Yeni mezun', 'accent']
  };
  var EXPERIENCE = { entry: 'Giriş seviyesi', junior: 'Junior', mid: 'Orta seviye', senior: 'Kıdemli' };

  var state = {
    tab: 'all', q: '', city: '', category: '', experience: '', employment: '',
    jobs: [], saved: [], accountType: 'job_seeker', loading: true, error: null, bound: false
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
  function badge(t, tone) { return UI.badge(t, tone); }
  function hasFilter() {
    return !!(state.q || state.city || state.category || state.experience || state.employment);
  }
  function isSaved(id) {
    for (var i = 0; i < state.saved.length; i++) if (state.saved[i] && state.saved[i].job_id === id) return true;
    return false;
  }
  function distinct(key) {
    var a = [];
    state.jobs.forEach(function (j) { if (j && j[key] && a.indexOf(j[key]) < 0) a.push(j[key]); });
    return a.sort(function (x, y) { return String(x).localeCompare(String(y), 'tr-TR'); });
  }
  function visibleJobs() {
    var list = state.jobs.filter(function (j) { return j && j.is_active !== false; });
    if (state.tab === 'saved') list = list.filter(function (j) { return isSaved(j.id); });
    else if (state.tab === 'employer') list = list.filter(function (j) { return j.source === 'İş yeri ilanı'; });
    else if (state.tab === 'internship') list = list.filter(function (j) { return j.employment_type === 'internship'; });
    else if (state.tab === 'new_grad') list = list.filter(function (j) { return j.employment_type === 'new_grad'; });
    else if (state.tab === 'remote') list = list.filter(function (j) { return j.employment_type === 'remote'; });

    var q = norm(state.q);
    if (q) list = list.filter(function (j) {
      return norm([j.title, j.company, j.description, arr(j.tags).join(' ')].join(' ')).indexOf(q) !== -1;
    });
    if (state.city) list = list.filter(function (j) { return j.city === state.city; });
    if (state.category) list = list.filter(function (j) { return j.category === state.category; });
    if (state.experience) list = list.filter(function (j) { return j.experience_level === state.experience; });
    if (state.employment) list = list.filter(function (j) { return j.employment_type === state.employment; });
    return list;
  }

  /* ---------- HTML parçaları ---------- */
  function option(value, label, selected) {
    return '<option value="' + esc(value) + '"' + (selected ? ' selected' : '') + '>' + esc(label) + '</option>';
  }
  function selectBox(label, key, values, labels) {
    var opts = option('', 'Tümü', !state[key]);
    values.forEach(function (v) { opts += option(v, (labels && labels[v]) || v, state[key] === v); });
    return '<div class="ak-field" style="max-width:190px"><label>' + esc(label) + '</label>' +
      '<select class="ak-select" data-filter="' + key + '">' + opts + '</select></div>';
  }
  function toolbarHtml() {
    var employmentValues = ['full_time', 'part_time', 'internship', 'remote', 'new_grad'];
    var employmentLabels = {};
    Object.keys(EMPLOYMENT).forEach(function (k) { employmentLabels[k] = EMPLOYMENT[k][0]; });
    return '<div class="ak-toolbar">' +
      '<div class="ak-search"><i data-lucide="search"></i>' +
        '<input id="akJobsSearch" type="search" placeholder="İş unvanı, şirket veya açıklama ara…" value="' + esc(state.q) + '" autocomplete="off">' +
      '</div>' +
      selectBox('Şehir', 'city', distinct('city'), null) +
      selectBox('Sektör', 'category', distinct('category'), null) +
      selectBox('Deneyim', 'experience', ['entry', 'junior', 'mid', 'senior'], EXPERIENCE) +
      selectBox('Çalışma türü', 'employment', employmentValues, employmentLabels) +
      '</div>';
  }
  function statsHtml() {
    var active = state.jobs.filter(function (j) { return j && j.is_active !== false; }).length;
    var employer = state.jobs.filter(function (j) { return j && j.is_active !== false && j.source === 'İş yeri ilanı'; }).length;
    function s(n, label) { return '<div class="ak-stat"><b>' + esc(n) + '</b><span>' + esc(label) + '</span></div>'; }
    return '<div class="ak-stats">' +
      s(active, 'Aktif ilan') + s(visibleJobs().length, 'Listelenen') +
      s(state.saved.length, 'Kaydedilen') + s(employer, 'İş yeri ilanı') + s(distinct('city').length, 'Şehir') + '</div>';
  }
  function jobCard(j) {
    var saved = isSaved(j.id), url = safeUrl(j.source_url), tags = arr(j.tags);
    var et = EMPLOYMENT[j.employment_type] || null;
    var desc = String(j.description || '');
    return '<article class="ak-card hover">' +
      '<div class="ak-card-head"><div><h3>' + esc(j.title || 'İsimsiz ilan') + '</h3>' +
        '<p class="ak-muted">' + esc(j.company || 'Şirket belirtilmemiş') + '</p></div>' +
        (et ? badge(et[0], et[1]) : '') + '</div>' +
      '<div class="ak-row">' + (j.source === 'İş yeri ilanı' ? badge('İş yeri ilanı', 'success') : '') +
        (j.city ? badge(j.city, 'muted') : '') +
        (j.category ? badge(j.category, 'muted') : '') +
        (j.experience_level ? badge(EXPERIENCE[j.experience_level] || j.experience_level, 'muted') : '') + '</div>' +
      '<p>' + esc(desc.slice(0, 140)) + (desc.length > 140 ? '…' : '') + '</p>' +
      (j.deadline ? '<p class="ak-muted" style="font-size:.76rem;margin-top:4px">Son başvuru: ' + esc(UI.fmtDate(j.deadline)) + '</p>' : '') +
      (tags.length ? '<div style="margin-top:8px">' + tags.slice(0, 5).map(function (t) {
        return '<span class="ak-tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="ak-card-foot">' +
        '<button type="button" class="ak-btn sm" data-act="detail" data-id="' + esc(j.id) + '">Detaylar</button>' +
        '<button type="button" class="ak-btn sm' + (saved ? ' danger' : ' primary') + '" data-act="save" data-id="' + esc(j.id) + '">' +
          (saved ? 'Kaydedildi ✓' : 'Kaydet') + '</button>' +
        (url ? '<a class="ak-btn sm" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Kaynağa git ↗</a>' : '') +
      '</div></article>';
  }
  function realLinksHtml() {
    return '<div class="ak-card" style="margin-top:16px">' +
      '<h4>Gerçek ilanları şu an nerede bulabilirsin?</h4>' +
      '<p class="ak-muted" style="font-size:.84rem">Platform henüz ilan içermiyor. Aşağıdaki sitelerde güncel ve gerçek ilanlara doğrudan göz atabilirsin.</p>' +
      '<div class="ak-row" style="margin-top:10px">' +
        '<a class="ak-btn" href="https://www.kariyer.net/" target="_blank" rel="noopener noreferrer">Kariyer.net ↗</a>' +
        '<a class="ak-btn" href="https://www.linkedin.com/jobs/" target="_blank" rel="noopener noreferrer">LinkedIn Jobs ↗</a>' +
        '<a class="ak-btn" href="https://tr.indeed.com/" target="_blank" rel="noopener noreferrer">Indeed ↗</a>' +
      '</div>' +
      '<p class="ak-muted" style="font-size:.78rem;margin-top:12px">İlanlar iş yeri sahipleri veya yöneticiler tarafından eklenir; sahte ilan üretilmez.</p>' +
      '<button type="button" class="ak-btn primary" data-act="refresh" style="margin-top:12px"><i data-lucide="refresh-cw"></i> Yenile</button>' +
      '</div>';
  }
  function bodyHtml() {
    if (state.loading) return UI.skeleton(4);
    if (state.error) return UI.errorBox(state.error);
    var list = visibleJobs();
    var clear = hasFilter() ? '<button type="button" class="ak-btn sm" data-act="clear" style="margin-top:14px">Filtreleri temizle</button>' : '';
    if (!list.length) {
      if (state.tab === 'saved') {
        return UI.empty('Kaydedilen ilan yok', 'İlan kartındaki "Kaydet" düğmesiyle burada biriktirebilirsin.', 'bookmark') + realLinksHtml();
      }
      if (hasFilter()) {
        return UI.empty('Eşleşen ilan yok', 'Filtreleri kaldırıp tekrar deneyebilirsin.', 'filter') + clear + realLinksHtml();
      }
      return UI.empty('Henüz ilan yok', 'İş yeri sahipleri ilan paylaştığında ya da yönetici ilan eklediğinde burada görünecek. Şimdilik gerçek iş sitelerini kullanabilirsin.', 'briefcase') + realLinksHtml();
    }
    return '<div class="ak-grid">' + list.map(jobCard).join('') + '</div>';
  }
  function employerCtaHtml() {
    var employer = state.accountType === 'employer';
    if (!employer) {
      return '<div class="ak-card" style="margin-bottom:16px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between">' +
        '<div style="display:flex;gap:14px;align-items:center;min-width:220px;flex:1">' +
          '<div style="width:44px;height:44px;border-radius:13px;flex:none;display:flex;align-items:center;justify-content:center;' +
            'background:var(--ak-accent-soft);color:var(--ak-accent-dark)"><i data-lucide="store"></i></div>' +
          '<div><h3 style="margin:0 0 3px;font-size:.98rem">İş yeri sahibi misin?</h3>' +
          '<p class="ak-muted" style="margin:0;font-size:.82rem">İşçi veya stajyer arıyorsan hesabını iş yeri olarak ayarla; ilan paylaşabilirsin.</p></div>' +
        '</div>' +
        '<button type="button" class="ak-btn" data-act="employer-mode"><i data-lucide="arrow-right-left"></i> İş yeri hesabına geç</button>' +
      '</div>';
    }
    return '<div class="ak-card" style="margin-bottom:16px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between">' +
      '<div style="display:flex;gap:14px;align-items:center;min-width:220px;flex:1">' +
        '<div style="width:44px;height:44px;border-radius:13px;flex:none;display:flex;align-items:center;justify-content:center;' +
          'background:var(--ak-accent-soft);color:var(--ak-accent-dark)"><i data-lucide="briefcase-business"></i></div>' +
        '<div><h3 style="margin:0 0 3px;font-size:.98rem">İş yeri sahibi olarak ilan paylaş</h3>' +
        '<p class="ak-muted" style="margin:0;font-size:.82rem">İşçi veya stajyer arıyorsan ilanını paylaş; tüm üyeler görsün.</p></div>' +
      '</div>' +
      '<button type="button" class="ak-btn primary" data-act="post"><i data-lucide="plus"></i> İlan Paylaş</button>' +
    '</div>';
  }
  function shell() {
    var employer = state.accountType === 'employer';
    return '<div class="ak-module" data-ak-module="' + MOD + '">' +
      UI.head('İş ve Staj Fırsatları', 'Gerçek kaynak bağlantılarıyla iş, staj ve yeni mezun fırsatlarını keşfet.',
        '<button type="button" class="ak-btn" data-act="refresh"><i data-lucide="refresh-cw"></i> Yenile</button>' +
        (employer ? '<button type="button" class="ak-btn primary" data-act="post"><i data-lucide="plus"></i> İlan Paylaş</button>' : '')) +
      statsHtml() + UI.tabs(TABS, state.tab) + toolbarHtml() + employerCtaHtml() +
      '<div id="akJobsBody">' + bodyHtml() + '</div>' +
      '</div>';
  }
  function mountAll() {
    UI.mount(shell());
    var ti = document.getElementById('panelTitle'); if (ti) ti.textContent = 'İş ve Staj Fırsatları';
    var su = document.getElementById('panelSubtitle'); if (su) su.textContent = 'Gerçek kaynaklarla fırsatları keşfet';
  }
  function ensureMount() {
    var c = document.getElementById('panelContent');
    if (c && !c.querySelector('.ak-module[data-ak-module="' + MOD + '"]')) UI.mount(shell());
  }

  /* ---------- veri ---------- */
  function load() {
    state.loading = true; state.error = null; mountAll();
    var memberP = D.uid()
      ? D.list('members', 'user_id=eq.' + encodeURIComponent(D.uid()) + '&select=account_type')
          .then(function (r) { state.accountType = (r && r[0] && r[0].account_type) || 'job_seeker'; })
          .catch(function () {})
      : Promise.resolve();
    return Promise.all([
      D.list('job_listings', 'select=*'),
      D.list('saved_jobs', D.ownFilter('select=*')),
      memberP
    ]).then(function (res) {
      state.jobs = res[0] || [];
      state.saved = res[1] || [];
      state.loading = false; mountAll();
    }).catch(function (e) {
      state.loading = false;
      state.error = (e && e.message) || 'İlanlar yüklenemedi.';
      mountAll(); UI.toast(state.error, 'error');
    });
  }
  function run(fn, msg) {
    try { D.need(); } catch (e) { UI.toast(e.message || 'Bu işlem için giriş yapmalısın.', 'error'); return; }
    Promise.resolve().then(fn).then(function () {
      if (msg) UI.toast(msg, 'success');
      return load();
    }).catch(function (e) { UI.toast((e && e.message) || 'İşlem gerçekleştirilemedi.', 'error'); });
  }

  /* ---------- detay modalı ---------- */
  function showDetail(j) {
    if (!j) return;
    var url = safeUrl(j.source_url), tags = arr(j.tags);
    var et = EMPLOYMENT[j.employment_type];
    function row(label, value) {
      return '<div class="ak-spread" style="padding:5px 0;border-bottom:1px solid var(--ak-border)">' +
        '<span class="ak-muted">' + esc(label) + '</span><b>' + esc(value || '—') + '</b></div>';
    }
    var wrap = document.createElement('div'); wrap.className = 'ak-modal-wrap';
    wrap.innerHTML = '<div class="ak-modal">' +
      '<div class="ak-modal-head"><h3>' + esc(j.title || 'İlan detayı') + '</h3>' +
        '<button type="button" class="ak-modal-x" data-close aria-label="Kapat">×</button></div>' +
      '<div class="ak-modal-body">' +
        '<div class="ak-row" style="margin-bottom:12px">' + (et ? badge(et[0], et[1]) : '') +
          (j.city ? badge(j.city, 'muted') : '') + (j.category ? badge(j.category, 'muted') : '') + '</div>' +
        row('Şirket', j.company) + row('Şehir', j.city) + row('Sektör', j.category) +
        row('Çalışma türü', et ? et[0] : j.employment_type) +
        row('Deneyim seviyesi', EXPERIENCE[j.experience_level] || j.experience_level) +
        row('Son başvuru', j.deadline ? UI.fmtDate(j.deadline) : '—') +
        (j.contact ? row('İletişim', j.contact) : '') +
        '<h4 class="ak-label" style="margin-top:16px">Açıklama</h4><p>' + esc(j.description || 'Bu ilan için açıklama bulunmuyor.') + '</p>' +
        (tags.length ? '<h4 class="ak-label">Etiketler</h4><div>' + tags.map(function (t) {
          return '<span class="ak-tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="ak-divider"></div>' +
        (url ? '<a class="ak-btn primary" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Harici başvuru / kaynağa git ↗</a>' +
          '<p class="ak-muted" style="font-size:.74rem;margin-top:8px">Başvuru işlemi bu bağlantıdaki harici sitede yapılır. Platform ilanı doğrulamaz.</p>' :
          '<p class="ak-muted">Bu ilan için kaynak bağlantısı bulunmuyor; doğrulanmış bir başvuru adresi yok.</p>') +
      '</div><div class="ak-modal-foot">' +
        '<button type="button" class="ak-btn" data-close>Kapat</button>' +
        (j.created_by && j.created_by === D.uid() ? '<button type="button" class="ak-btn danger" data-del="' + esc(j.id) + '">İlanı kaldır</button>' : '') +
        ((!j.created_by || j.created_by !== D.uid()) && j.is_active !== false
          ? '<button type="button" class="ak-btn primary" data-apply="' + esc(j.id) + '">İlana başvur</button>' : '') +
        '<button type="button" class="ak-btn primary" data-save="' + esc(j.id) + '">' + (isSaved(j.id) ? 'Kaydedildi ✓' : 'Kaydet') + '</button>' +
      '</div></div>';
    document.body.appendChild(wrap);
    function close() { wrap.remove(); }
    wrap.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = close; });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    var sb = wrap.querySelector('[data-save]');
    if (sb) sb.onclick = function () { toggleSave(j.id); close(); };
    var db = wrap.querySelector('[data-del]');
    if (db) db.onclick = function () {
      UI.confirm('İlanın kalıcı olarak silinecek. Devam edilsin mi?').then(function (ok) {
        if (!ok) return;
        close();
        run(function () { return D.remove('job_listings', 'id=eq.' + encodeURIComponent(j.id)); }, 'İlan kaldırıldı.');
      });
    };
    var ab = wrap.querySelector('[data-apply]');
    if (ab) ab.onclick = function () { close(); openApply(j); };
    UI.refreshIcons();
  }

  /* ---------- üye: ilana başvur ---------- */
  function openApply(j) {
    if (!D.uid()) { UI.toast('Başvuru için giriş yapmalısın.', 'error'); return; }
    UI.modal({
      title: 'İlana başvur',
      html: '<p class="ak-muted" style="margin-top:0">' + esc(j.title || '') + (j.company ? ' · ' + esc(j.company) : '') + '</p>' +
        '<div class="ak-form">' +
          '<div class="ak-field full"><label for="akApplyMsg">Kısa mesajın</label>' +
            '<textarea class="ak-textarea" id="akApplyMsg" name="message" rows="3" maxlength="1000" placeholder="Neden uygun olduğunu kısaca anlat…"></textarea></div>' +
          '<div class="ak-field full"><label for="akApplyContact">İletişim (e-posta / telefon)</label>' +
            '<input class="ak-input" id="akApplyContact" name="contact" maxlength="140" placeholder="Örn. ad@ornek.com"></div>' +
        '</div>',
      saveLabel: 'Başvuruyu gönder',
      focus: '#akApplyMsg',
      validate: function (d) {
        if (!String(d.message || '').trim()) { UI.toast('Kısa bir mesaj yazmalısın.', 'error'); return false; }
        return true;
      }
    }).then(function (d) {
      if (!d) return;
      var own = 'applicant_id=eq.' + encodeURIComponent(D.uid()) + '&site=eq.' + D.site();
      D.list('job_applications', own + '&job_id=eq.' + encodeURIComponent(j.id) + '&select=id').then(function (r) {
        if (r && r.length) { UI.toast('Bu ilana zaten başvurdun.', 'error'); return; }
        return D.create('job_applications', {
          job_id: j.id, applicant_id: D.uid(), site: D.site(),
          message: String(d.message || '').trim(), contact: String(d.contact || '').trim()
        }).then(function () { UI.toast('Başvurun iletildi; iş yeri sahibi görecek.', 'success'); })
          .catch(function (e) { UI.toast('Başvuru gönderilemedi: ' + ((e && e.message) || e), 'error'); });
      }).catch(function (e) { UI.toast('Başvuru kontrol edilemedi: ' + ((e && e.message) || e), 'error'); });
    });
  }

  /* ---------- iş yeri sahibi: ilan paylaş ---------- */
  function field(label, control, full) {
    return '<div class="ak-field' + (full ? ' full' : '') + '"><label>' + esc(label) + '</label>' + control + '</div>';
  }
  function openPostForm() {
    UI.modal({
      title: 'İş ilanı paylaş',
      html: '<div class="ak-form">' +
        field('İş yeri / şirket adı', '<input class="ak-input" name="company" maxlength="120" required placeholder="Örn. Yılmaz Teknoloji">') +
        field('İlan başlığı', '<input class="ak-input" name="title" maxlength="140" required placeholder="Örn. Frontend geliştirici">') +
        field('Aradığın kişi', '<select class="ak-select" name="hire_type">' +
          '<option value="worker">İşçi (çalışan)</option><option value="intern">Stajyer</option></select>') +
        field('Şehir', '<input class="ak-input" name="city" maxlength="80" placeholder="Örn. İstanbul">') +
        field('Açıklama', '<textarea class="ak-textarea" name="description" rows="4" required placeholder="Pozisyon, aranan özellikler, çalışma koşulları…"></textarea>', true) +
        '<details class="ak-details" style="grid-column:1/-1"><summary>Ek bilgiler (opsiyonel)</summary>' +
          '<div class="ak-form" style="margin-top:12px">' +
            field('Çalışma şekli', '<select class="ak-select" name="employment_type">' +
              '<option value="full_time">Tam zamanlı</option><option value="part_time">Yarım zamanlı</option>' +
              '<option value="remote">Uzaktan</option><option value="new_grad">Yeni mezun</option></select>') +
            field('Sektör', '<input class="ak-input" name="category" maxlength="80" placeholder="Örn. Yazılım">') +
            field('Deneyim', '<select class="ak-select" name="experience_level">' +
              '<option value="entry">Giriş seviyesi</option><option value="junior">Junior</option>' +
              '<option value="mid">Orta seviye</option><option value="senior">Kıdemli</option></select>') +
            field('İletişim (e-posta / telefon)', '<input class="ak-input" name="contact" maxlength="140" placeholder="Örn. is@firma.com">') +
            field('Başvuru bağlantısı', '<input class="ak-input" name="source_url" placeholder="https://…">') +
            field('Son başvuru tarihi', '<input class="ak-input" type="date" name="deadline">') +
          '</div></details>' +
      '</div>',
      saveLabel: 'İlanı yayınla',
      focus: '[name=company]',
      validate: function (d) {
        if (!String(d.company || '').trim() || !String(d.title || '').trim()) { UI.toast('İş yeri adı ve ilan başlığı zorunlu.', 'error'); return false; }
        if (String(d.description || '').trim().length < 10) { UI.toast('Açıklama en az 10 karakter olmalı.', 'error'); return false; }
        if (String(d.source_url || '').trim() && !safeUrl(d.source_url)) { UI.toast('Bağlantı http(s):// ile başlamalı.', 'error'); return false; }
        return true;
      }
    }).then(function (d) {
      if (!d) return;
      var et = d.hire_type === 'intern' ? 'internship' : (d.employment_type || 'full_time');
      run(function () {
        return D.create('job_listings', {
          source: 'İş yeri ilanı', source_url: String(d.source_url || '').trim(),
          title: String(d.title).trim(), company: String(d.company).trim(),
          city: String(d.city || '').trim(), category: String(d.category || '').trim(),
          employment_type: et, experience_level: d.experience_level || 'entry',
          description: String(d.description).trim(), contact: String(d.contact || '').trim(),
          deadline: String(d.deadline || '') || null, tags: [], is_active: true,
          created_by: D.uid()
        });
      }, 'İlanın yayınlandı; üyeler görebilir.');
    });
  }

  /* ---------- işlemler ---------- */
  function toggleSave(id) {
    if (isSaved(id)) {
      run(function () { return D.remove('saved_jobs', D.ownFilter('job_id=eq.' + id)); }, 'İlan kaydından çıkarıldı.');
    } else {
      run(function () { return D.create('saved_jobs', D.ownRow({ job_id: id })); }, 'İlan kaydedildi.');
    }
  }
  function becomeEmployer() {
    UI.confirm('Hesabın "iş yeri sahibi" olarak işaretlenecek; ilan paylaşabilirsin. Devam edilsin mi?').then(function (ok) {
      if (!ok) return;
      run(function () {
        return D.update('members', 'user_id=eq.' + encodeURIComponent(D.uid()), { account_type: 'employer' });
      }, 'İş yeri hesabına geçtin.');
    });
  }
  function handle(act, id) {
    if (act === 'detail') { showDetail(jobById(id)); return; }
    if (act === 'post') {
      if (state.accountType !== 'employer') { UI.toast('İlan paylaşmak için iş yeri hesabına geç.', 'error'); return; }
      openPostForm(); return;
    }
    if (act === 'employer-mode') { becomeEmployer(); return; }
    if (act === 'refresh') { load(); return; }
    if (act === 'save') { toggleSave(id); return; }
    if (act === 'clear') {
      state.q = ''; state.city = ''; state.category = ''; state.experience = ''; state.employment = '';
      mountAll(); return;
    }
  }
  function jobById(id) {
    for (var i = 0; i < state.jobs.length; i++) if (state.jobs[i].id === id) return state.jobs[i];
    return null;
  }

  /* ---------- olay bağlama ---------- */
  function bindEvents() {
    var c = document.getElementById('panelContent');
    if (!c) return;
    c.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'akJobsSearch') {
        state.q = e.target.value || '';
        var b = document.getElementById('akJobsBody');
        if (b) { b.innerHTML = bodyHtml(); UI.refreshIcons(); }
      }
    });
    c.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.hasAttribute && t.hasAttribute('data-filter')) {
        var key = t.getAttribute('data-filter');
        if (['city', 'category', 'experience', 'employment'].indexOf(key) !== -1) {
          state[key] = t.value || ''; mountAll();
        }
      }
    });
    c.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-ak-tab],[data-act]') : null;
      if (!t || !c.contains(t)) return;
      if (t.hasAttribute('data-ak-tab')) { state.tab = t.getAttribute('data-ak-tab'); mountAll(); return; }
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

  window.AKKPages.jobs = { render: shell, bind: bind };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
