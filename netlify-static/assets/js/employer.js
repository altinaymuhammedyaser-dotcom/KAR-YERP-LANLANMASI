/* İş yeri paneli modülleri: İşletme Profilim · İlanlarım · Başvurular
   Tüm veri işlemleri AKKData (Supabase, RLS: sahip + site) üzerinden yapılır. */
window.AKKPages = window.AKKPages || {};
(function () {
  'use strict';
  var D = window.AKKData, U = window.AKKUI;
  var KEYS = ['company-profile', 'my-listings', 'applications'];
  if (!D || !U) {
    KEYS.forEach(function (k) {
      window.AKKPages[k] = { render: function () { return '<div class="ak-module"><p>Veri katmanı yüklenemedi.</p></div>'; }, bind: function () {} };
    });
    return;
  }
  function E(v) { return U.esc(v); }
  function apiError(err) {
    if (err && err.message) return String(err.message);
    if (typeof err === 'string') return err;
    return 'Bilinmeyen hata';
  }
  function ready() {
    return new Promise(function (resolve) {
      var n = 0;
      (function step() {
        if (D.uid()) return resolve(true);
        if (++n < 12) { setTimeout(step, 120); return; }
        resolve(false);
      })();
    });
  }
  function toast(m, k) { U.toast(m, k); }
  function typeOf() {
    return D.list('members', 'user_id=eq.' + encodeURIComponent(D.uid()) + '&select=account_type')
      .then(function (r) { return (r && r[0] && r[0].account_type) || 'job_seeker'; })
      .catch(function () { return 'job_seeker'; });
  }
  function becomeEmployer(done) {
    U.confirm('Hesabın "iş yeri sahibi" olarak işaretlenecek; ilan paylaşabilirsin. Devam edilsin mi?').then(function (ok) {
      if (!ok) return;
      D.update('members', 'user_id=eq.' + encodeURIComponent(D.uid()), { account_type: 'employer' })
        .then(function () { toast('İş yeri hesabına geçtin.', 'success'); done(); })
        .catch(function (e) { toast(apiError(e), 'error'); });
    });
  }
  function gate(title, msg, done) {
    return typeOf().then(function (t) {
      if (t === 'employer') return true;
      U.mount('<div class="ak-module">' + U.head(title, 'İş yeri hesapları için özel bölüm.') +
        '<div class="ak-card" style="text-align:center;padding:40px 22px">' +
        '<div class="ak-empty-icon" style="margin:0 auto 14px"><i data-lucide="store"></i></div>' +
        '<h3>İş yeri hesabı gerekiyor</h3><p class="ak-muted" style="max-width:46ch;margin:0 auto">' + E(msg) + '</p>' +
        '<div class="ak-row" style="justify-content:center;margin-top:16px">' +
        '<button type="button" class="ak-btn primary" data-gate-employer>İş yeri hesabına geç</button></div></div></div>');
      U.refreshIcons();
      var b = document.querySelector('[data-gate-employer]');
      if (b) b.onclick = function () { becomeEmployer(done); };
      return false;
    });
  }
  function field(label, name, control, full) {
    return '<div class="ak-field' + (full ? ' full' : '') + '"><label for="ak-' + E(name) + '">' + E(label) + '</label>' + control + '</div>';
  }
  function input(name, value, ph, type, max) {
    return '<input class="ak-input" id="ak-' + E(name) + '" name="' + E(name) + '" type="' + E(type || 'text') + '"' +
      (max ? ' maxlength="' + max + '"' : '') + ' value="' + E(value || '') + '" placeholder="' + E(ph || '') + '">';
  }
  function textarea(name, value, ph, max) {
    return '<textarea class="ak-textarea" id="ak-' + E(name) + '" name="' + E(name) + '" rows="4"' +
      (max ? ' maxlength="' + max + '"' : '') + ' placeholder="' + E(ph || '') + '">' + E(value || '') + '</textarea>';
  }
  function val(name) {
    var el = document.querySelector('#panelContent [name="' + name + '"]');
    return el ? String(el.value || '').trim() : '';
  }
  var EMPLOY = { full_time: 'Tam zamanlı', part_time: 'Yarım zamanlı', internship: 'Staj', remote: 'Uzaktan', new_grad: 'Yeni mezun' };
  var APP_ST = {
    applied: ['Yeni başvuru', 'warn'], reviewed: ['İncelendi', 'accent'],
    accepted: ['Kabul edildi', 'success'], rejected: ['Reddedildi', 'danger']
  };

  /* =====================================================================
     1) İŞLETME PROFİLİM
     ===================================================================== */
  var company = { profile: null };
  function companyDraw(profile) {
    company.profile = profile || null;
    var p = company.profile || {};
    var has = !!(p && p.user_id);
    var html = '<div class="ak-module" data-ak-employer="company-profile">' +
      U.head('İşletme Profilim', 'İş yeri bilgilerin; ilanlarında ve başvuru ekranlarında görünür.',
        '<button type="button" class="ak-btn" data-cmp-refresh><i data-lucide="refresh-cw"></i> Yenile</button>') +
      (has ? '<div class="ak-stats"><div class="ak-stat"><b>' + E(p.company_name || '—') + '</b><span>İş Yeri</span></div>' +
        '<div class="ak-stat"><b>' + E(p.city || '—') + '</b><span>Şehir</span></div>' +
        '<div class="ak-stat"><b>' + E(p.sector || '—') + '</b><span>Sektör</span></div></div>' : '') +
      '<div class="ak-card"><div class="ak-card-head"><div><h3>İşletme bilgileri</h3>' +
      '<p class="ak-muted">Bu bilgiler ilanlarında ve başvuru ekranlarında görünür.</p></div>' +
      U.badge(has ? 'Kayıtlı' : 'Yeni', 'accent') + '</div>' +
      '<div class="ak-form">' +
      field('İş yeri adı', 'company_name', input('company_name', p.company_name, 'Örn. Yılmaz Teknoloji A.Ş.', 'text', 120)) +
      field('Sektör', 'sector', input('sector', p.sector, 'Örn. Yazılım', 'text', 80)) +
      field('Şehir', 'city', input('city', p.city, 'Örn. İstanbul', 'text', 80)) +
      field('Web sitesi', 'website', input('website', p.website, 'https://firma.com', 'url', 160)) +
      field('İletişim e-postası', 'contact_email', input('contact_email', p.contact_email, 'is@firma.com', 'email', 140)) +
      field('Telefon', 'contact_phone', input('contact_phone', p.contact_phone, '+90 5xx xxx xx xx', 'tel', 40)) +
      field('Hakkında', 'about', textarea('about', p.about, 'İş yerini kısaca tanıt…', 1500), true) +
      '</div><div class="ak-row" style="margin-top:16px;justify-content:flex-end">' +
      '<button type="button" class="ak-btn primary" data-cmp-save><i data-lucide="save"></i> Bilgileri kaydet</button></div></div></div>';
    U.mount(html);
    var save = document.querySelector('[data-cmp-save]');
    if (save) save.onclick = saveCompany;
    var ref = document.querySelector('[data-cmp-refresh]');
    if (ref) ref.onclick = function () { bindCompany(); };
  }
  function saveCompany() {
    var data = {
      company_name: val('company_name'), sector: val('sector'), city: val('city'),
      website: val('website'), contact_email: val('contact_email'),
      contact_phone: val('contact_phone'), about: val('about')
    };
    if (!data.company_name) { toast('İş yeri adı zorunlu.', 'error'); return; }
    var p = company.profile;
    var req = (p && p.user_id) ? D.update('employer_profiles', D.ownFilter(), data)
      : D.create('employer_profiles', D.ownRow(data));
    req.then(function (r) {
      toast('İşletme bilgileri kaydedildi.', 'success');
      companyDraw(Array.isArray(r) ? r[0] : (r || Object.assign({ user_id: D.uid() }, p || {}, data)));
    }).catch(function (e) { toast('Kaydedilemedi: ' + apiError(e), 'error'); });
  }
  function bindCompany() {
    return ready().then(function (ok) { if (!ok) throw new Error('Bu işlem için giriş yapmalısın.'); return gate('İşletme profili', 'İşletme profilini oluşturmak için hesabını iş yeri olarak işaretle.', bindCompany); })
      .then(function (isEmployer) {
        if (!isEmployer) return null;
        U.mount('<div class="ak-module">' + U.head('İşletme Profilim', 'İş yeri bilgilerin; ilanlarında ve başvuru ekranlarında görünür.') + U.skeleton(3) + '</div>');
        return D.list('employer_profiles', D.ownFilter('select=*')).then(function (r) { companyDraw((r && r[0]) || null); });
      }).catch(function (e) {
        U.mount('<div class="ak-module">' + U.head('İşletme Profilim', 'İş yeri bilgilerin.') + U.errorBox(apiError(e)) + '</div>');
      });
  }

  /* =====================================================================
     2) İLANLARIM
     ===================================================================== */
  var listings = { rows: [], counts: {}, profile: null };
  function listingForm(row) {
    row = row || {};
    var companyName = (listings.profile && listings.profile.company_name) || '';
    U.modal({
      title: row.id ? 'İlanı düzenle' : 'Yeni iş ilanı',
      html: '<div class="ak-form">' +
        field('İş yeri / şirket adı', 'company', input('company', row.company || companyName, 'Örn. Yılmaz Teknoloji', 'text', 120)) +
        field('İlan başlığı', 'title', input('title', row.title, 'Örn. Frontend geliştirici', 'text', 140)) +
        field('Aradığın kişi', 'hire_type', '<select class="ak-select" id="ak-hire_type" name="hire_type">' +
          '<option value="worker"' + (row.employment_type === 'internship' ? '' : ' selected') + '>İşçi (çalışan)</option>' +
          '<option value="intern"' + (row.employment_type === 'internship' ? ' selected' : '') + '>Stajyer</option></select>') +
        field('Şehir', 'city', input('city', row.city, 'Örn. İstanbul', 'text', 80)) +
        field('Açıklama', 'description', textarea('description', row.description, 'Pozisyon, aranan özellikler, çalışma koşulları…', 2000), true) +
        '<details class="ak-details" style="grid-column:1/-1"><summary>Ek bilgiler (opsiyonel)</summary><div class="ak-form" style="margin-top:12px">' +
        field('Çalışma şekli', 'employment_type', '<select class="ak-select" id="ak-employment_type" name="employment_type">' +
          Object.keys(EMPLOY).filter(function (k) { return k !== 'internship'; }).map(function (k) {
            return '<option value="' + k + '"' + (row.employment_type === k ? ' selected' : '') + '>' + EMPLOY[k] + '</option>';
          }).join('') + '</select>') +
        field('Deneyim', 'experience_level', '<select class="ak-select" id="ak-experience_level" name="experience_level">' +
          '<option value="entry">Giriş seviyesi</option><option value="junior">Junior</option>' +
          '<option value="mid">Orta seviye</option><option value="senior">Kıdemli</option></select>') +
        field('İletişim', 'contact', input('contact', row.contact, 'E-posta / telefon', 'text', 140)) +
        field('Başvuru bağlantısı', 'source_url', input('source_url', row.source_url, 'https://…', 'url', 200)) +
        '</div></details></div>',
      saveLabel: row.id ? 'Değişiklikleri kaydet' : 'İlanı yayınla',
      focus: '[name=title]',
      validate: function (d) {
        if (!String(d.company || '').trim() || !String(d.title || '').trim()) { toast('Şirket adı ve ilan başlığı zorunlu.', 'error'); return false; }
        if (String(d.description || '').trim().length < 10) { toast('Açıklama en az 10 karakter olmalı.', 'error'); return false; }
        return true;
      }
    }).then(function (d) {
      if (!d) return;
      var et = d.hire_type === 'intern' ? 'internship' : (d.employment_type || 'full_time');
      var data = {
        source: 'İş yeri ilanı', source_url: String(d.source_url || '').trim(),
        title: String(d.title).trim(), company: String(d.company).trim(),
        city: String(d.city || '').trim(), employment_type: et,
        experience_level: d.experience_level || 'entry',
        description: String(d.description).trim(), contact: String(d.contact || '').trim()
      };
      var req = row.id ? D.update('job_listings', 'id=eq.' + encodeURIComponent(row.id), data)
        : D.create('job_listings', Object.assign({ tags: [], is_active: true, created_by: D.uid() }, data));
      req.then(function () { toast(row.id ? 'İlan güncellendi.' : 'İlan yayınlandı.', 'success'); loadListings(); })
        .catch(function (e) { toast(apiError(e), 'error'); });
    });
  }
  function listingCard(j) {
    var n = listings.counts[j.id] || 0;
    var active = j.is_active !== false;
    return '<div class="ak-card hover"><div class="ak-card-head"><div><h3>' + E(j.title) + '</h3>' +
      '<p class="ak-muted">' + E(j.company) + (j.city ? ' · ' + E(j.city) : '') + '</p></div>' +
      U.badge(active ? 'Yayında' : 'Pasif', active ? 'success' : 'muted') + '</div>' +
      '<div class="ak-row">' + U.badge(EMPLOY[j.employment_type] || j.employment_type, 'accent') +
      U.badge(n + ' başvuru', n ? 'warn' : 'muted') + '</div>' +
      '<p style="margin-top:10px">' + E(String(j.description || '').slice(0, 120)) + (String(j.description || '').length > 120 ? '…' : '') + '</p>' +
      '<div class="ak-card-foot">' +
      '<button type="button" class="ak-btn sm" data-lst-edit="' + E(j.id) + '">Düzenle</button>' +
      '<button type="button" class="ak-btn sm" data-lst-toggle="' + E(j.id) + '">' + (active ? 'Pasifleştir' : 'Yayınla') + '</button>' +
      '<button type="button" class="ak-btn sm danger" data-lst-del="' + E(j.id) + '">Sil</button>' +
      '</div></div>';
  }
  function listingsDraw() {
    var rows = listings.rows, counts = listings.counts;
    var active = rows.filter(function (j) { return j.is_active !== false; }).length;
    var apps = 0; Object.keys(counts).forEach(function (k) { apps += counts[k]; });
    var html = '<div class="ak-module" data-ak-employer="my-listings">' +
      U.head('İlanlarım', 'Yayınladığın ilanları yönet; başvuruları tek yerden izle.',
        '<button type="button" class="ak-btn" data-lst-refresh><i data-lucide="refresh-cw"></i> Yenile</button>' +
        '<button type="button" class="ak-btn primary" data-lst-new><i data-lucide="plus"></i> Yeni ilan</button>') +
      '<div class="ak-stats"><div class="ak-stat"><b>' + rows.length + '</b><span>Toplam İlan</span></div>' +
      '<div class="ak-stat"><b>' + active + '</b><span>Yayında</span></div>' +
      '<div class="ak-stat"><b>' + apps + '</b><span>Toplam Başvuru</span></div>' +
      '<div class="ak-stat"><b>' + (rows.length - active) + '</b><span>Pasif</span></div></div>' +
      (rows.length ? '<div class="ak-grid">' + rows.map(listingCard).join('') + '</div>'
        : U.empty('Henüz ilanın yok', 'İlk işçi veya stajyer ilanını paylaş; üyeler başvurabilsin.', 'megaphone'));
    U.mount(html + '</div>');
    var nw = document.querySelector('[data-lst-new]'); if (nw) nw.onclick = function () { listingForm(null); };
    var rf = document.querySelector('[data-lst-refresh]'); if (rf) rf.onclick = loadListings;
    document.querySelectorAll('[data-lst-edit]').forEach(function (b) {
      b.onclick = function () { var j = byId(b.getAttribute('data-lst-edit')); if (j) listingForm(j); };
    });
    document.querySelectorAll('[data-lst-toggle]').forEach(function (b) {
      b.onclick = function () {
        var j = byId(b.getAttribute('data-lst-toggle')); if (!j) return;
        D.update('job_listings', 'id=eq.' + encodeURIComponent(j.id), { is_active: j.is_active === false })
          .then(function () { toast(j.is_active === false ? 'İlan yayınlandı.' : 'İlan pasifleştirildi.', 'success'); loadListings(); })
          .catch(function (e) { toast(apiError(e), 'error'); });
      };
    });
    document.querySelectorAll('[data-lst-del]').forEach(function (b) {
      b.onclick = function () {
        U.confirm('İlan kalıcı olarak silinecek. Devam edilsin mi?').then(function (ok) {
          if (!ok) return;
          D.remove('job_listings', 'id=eq.' + encodeURIComponent(b.getAttribute('data-lst-del')))
            .then(function () { toast('İlan silindi.', 'success'); loadListings(); })
            .catch(function (e) { toast(apiError(e), 'error'); });
        });
      };
    });
    U.refreshIcons();
  }
  function byId(id) { return listings.rows.filter(function (j) { return j.id === id; })[0] || null; }
  function loadListings() {
    U.mount('<div class="ak-module">' + U.head('İlanlarım', 'Yayınladığın ilanları yönet.') + U.skeleton(4) + '</div>');
    return Promise.all([
      D.list('job_listings', 'created_by=eq.' + encodeURIComponent(D.uid()) + '&select=*&order=created_at.desc'),
      D.list('job_applications', 'select=job_id'),
      D.list('employer_profiles', D.ownFilter('select=*'))
    ]).then(function (r) {
      listings.rows = r[0] || [];
      listings.profile = (r[2] && r[2][0]) || null;
      var counts = {};
      (r[1] || []).forEach(function (a) { counts[a.job_id] = (counts[a.job_id] || 0) + 1; });
      listings.counts = counts;
      listingsDraw();
    }).catch(function (e) {
      U.mount('<div class="ak-module">' + U.head('İlanlarım', 'Yayınladığın ilanları yönet.') + U.errorBox(apiError(e)) + '</div>');
    });
  }
  function bindListings() {
    return ready().then(function (ok) { if (!ok) throw new Error('Bu işlem için giriş yapmalısın.'); return gate('İlanlarım', 'İlan paylaşmak için hesabını iş yeri olarak işaretle.', bindListings); })
      .then(function (isEmployer) { if (isEmployer) return loadListings(); })
      .catch(function (e) { U.mount('<div class="ak-module">' + U.head('İlanlarım', 'Yayınladığın ilanları yönet.') + U.errorBox(apiError(e)) + '</div>'); });
  }

  /* =====================================================================
     3) BAŞVURULAR
     ===================================================================== */
  var apps = { tab: 'incoming', incoming: [], mine: [], jobs: {}, loading: true };
  function jobTitle(id) { var j = apps.jobs[id]; return j ? (j.title + (j.company ? ' · ' + j.company : '')) : 'İlan'; }
  function appStatusBadge(s) { var m = APP_ST[s] || [s || '—', 'muted']; return U.badge(m[0], m[1]); }
  function incomingCard(a) {
    return '<div class="ak-card"><div class="ak-card-head"><div><h3>' + E(a.applicant_name || a.applicant_email || 'Aday') + '</h3>' +
      '<p class="ak-muted">' + E(a.applicant_email || '') + '</p></div>' + appStatusBadge(a.status) + '</div>' +
      '<p class="ak-muted" style="font-size:.8rem">İlan: <b>' + E(jobTitle(a.job_id)) + '</b> · ' + E(U.fmtDateTime(a.created_at)) + '</p>' +
      (a.message ? '<div class="ak-ai-msg assistant" style="margin-top:10px">' + E(a.message) + '</div>' : '') +
      (a.contact ? '<p style="margin-top:8px;font-size:.8rem">İletişim: <b>' + E(a.contact) + '</b></p>' : '') +
      '<div class="ak-card-foot"><select class="ak-select" style="max-width:180px" data-app-status="' + E(a.id) + '">' +
      Object.keys(APP_ST).map(function (k) { return '<option value="' + k + '"' + (a.status === k ? ' selected' : '') + '>' + APP_ST[k][0] + '</option>'; }).join('') +
      '</select></div></div>';
  }
  function mineCard(a) {
    return '<div class="ak-card"><div class="ak-card-head"><div><h3>' + E(jobTitle(a.job_id)) + '</h3>' +
      '<p class="ak-muted">' + E(U.fmtDateTime(a.created_at)) + '</p></div>' + appStatusBadge(a.status) + '</div>' +
      (a.message ? '<p class="ak-muted" style="font-size:.82rem">Mesajın: ' + E(a.message) + '</p>' : '') + '</div>';
  }
  function appsDraw() {
    var html = '<div class="ak-module" data-ak-employer="applications">' +
      U.head('Başvurular', 'İlanlarına gelen başvuruları değerlendir; kendi başvurularını izle.',
        '<button type="button" class="ak-btn" data-app-refresh><i data-lucide="refresh-cw"></i> Yenile</button>') +
      U.tabs([['incoming', 'Bana gelen (' + apps.incoming.length + ')'], ['mine', 'Başvurularım (' + apps.mine.length + ')']], apps.tab);
    if (apps.loading) html += U.skeleton(4);
    else if (apps.tab === 'incoming') {
      html += apps.incoming.length ? '<div class="ak-grid">' + apps.incoming.map(incomingCard).join('') + '</div>'
        : U.empty('Henüz başvuru yok', 'İlanların yayınlandığında üyeler buradan başvurur.', 'inbox');
    } else {
      html += apps.mine.length ? '<div class="ak-grid">' + apps.mine.map(mineCard).join('') + '</div>'
        : U.empty('Henüz başvurun yok', 'İş Fırsatları sayfasından bir ilana başvurabilirsin.', 'send');
    }
    U.mount(html + '</div>');
    document.querySelectorAll('[data-ak-tab]').forEach(function (b) {
      b.onclick = function () { apps.tab = b.getAttribute('data-ak-tab'); appsDraw(); };
    });
    var rf = document.querySelector('[data-app-refresh]'); if (rf) rf.onclick = loadApps;
    document.querySelectorAll('[data-app-status]').forEach(function (s) {
      s.onchange = function () {
        D.update('job_applications', 'id=eq.' + encodeURIComponent(s.getAttribute('data-app-status')), { status: s.value })
          .then(function () { toast('Başvuru durumu güncellendi.', 'success'); loadApps(); })
          .catch(function (e) { toast(apiError(e), 'error'); });
      };
    });
    U.refreshIcons();
  }
  function loadApps() {
    apps.loading = true; appsDraw();
    return Promise.all([
      D.list('job_applications', 'select=*&order=created_at.desc'),
      D.list('job_applications', 'applicant_id=eq.' + encodeURIComponent(D.uid()) + '&site=eq.' + D.site() + '&select=*&order=created_at.desc'),
      D.list('job_listings', 'select=id,title,company&order=created_at.desc')
    ]).then(function (r) {
      var map = {};
      (r[2] || []).forEach(function (j) { map[j.id] = j; });
      apps.jobs = map;
      apps.incoming = (r[0] || []).filter(function (a) { return a.applicant_id !== D.uid(); });
      apps.mine = r[1] || [];
      apps.loading = false;
      appsDraw();
    }).catch(function (e) {
      apps.loading = false;
      U.mount('<div class="ak-module">' + U.head('Başvurular', 'Başvuruları değerlendir.') + U.errorBox(apiError(e)) + '</div>');
    });
  }
  function bindApps() {
    return ready().then(function (ok) { if (!ok) throw new Error('Bu işlem için giriş yapmalısın.'); return loadApps(); })
      .catch(function (e) { U.mount('<div class="ak-module">' + U.head('Başvurular', 'Başvuruları değerlendir.') + U.errorBox(apiError(e)) + '</div>'); });
  }

  function shell(title, sub) { return '<div class="ak-module">' + U.head(title, sub) + U.skeleton(3) + '</div>'; }
  window.AKKPages['company-profile'] = {
    render: function () { return shell('İşletme Profilim', 'İş yeri bilgilerini yönet.'); },
    bind: bindCompany
  };
  window.AKKPages['my-listings'] = {
    render: function () { return shell('İlanlarım', 'Yayınladığın ilanları yönet.'); },
    bind: bindListings
  };
  window.AKKPages.applications = {
    render: function () { return shell('Başvurular', 'Başvuruları değerlendir.'); },
    bind: bindApps
  };
})();
