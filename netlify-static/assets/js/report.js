/* Gelişim Raporu — yalnızca gerçek Supabase kayıtları ve MemberData CV/test verilerinden üretilir.
   Haftalık / aylık grafikler gerçek tamamlanma tarihlerinden hesaplanır. */
window.AKKPages = window.AKKPages || {};
(function () {
  'use strict';
  var D = window.AKKData, U = window.AKKUI;

  function E(v) {
    if (U && U.esc) return U.esc(v);
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function apiError(err) {
    if (err && err.message) return String(err.message);
    if (typeof err === 'string') return err;
    return 'Bilinmeyen hata';
  }
  function ready() {
    return new Promise(function (resolve) {
      var n = 0;
      (function step() {
        if (D && D.uid()) return resolve(true);
        if (++n < 12) { setTimeout(step, 120); return; }
        resolve(false);
      })();
    });
  }
  function statusDone(r, words) {
    var s = String((r && r.status) || '').toLocaleLowerCase('tr-TR');
    if (s === 'completed' || s === 'done' || s === 'tamamlandi' || s === 'tamamlandı') return true;
    for (var i = 0; i < words.length; i++) if (s === words[i]) return true;
    return false;
  }
  function titleOf(r) {
    return String((r && (r.title || r.name || r.subject || r.course_title || r.course_name)) || 'Kayıt').slice(0, 90);
  }
  function dateOf(r) {
    if (!r) return null;
    var v = r.completed_at || r.earned_at || r.achieved_at || r.finished_at || r.created_at || r.date || r.updated_at || r.due_date;
    if (!v) return null;
    var d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }
  function countRange(events, start, end) {
    return events.filter(function (e) { return e.d && e.d >= start && e.d < end; }).length;
  }

  function weeklySeries(events) {
    var out = [], names = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    var today = new Date(); today.setHours(0, 0, 0, 0);
    for (var i = 6; i >= 0; i--) {
      var d = new Date(today); d.setDate(today.getDate() - i);
      var end = new Date(d); end.setDate(d.getDate() + 1);
      out.push({ label: names[d.getDay()], count: countRange(events, d, end) });
    }
    return out;
  }
  function monthlySeries(events) {
    var out = [], today = new Date(); today.setHours(0, 0, 0, 0);
    for (var w = 3; w >= 0; w--) {
      var start = new Date(today); start.setDate(today.getDate() - w * 7 - 6);
      var end = new Date(start); end.setDate(start.getDate() + 7);
      out.push({ label: 'H' + (4 - w), count: countRange(events, start, end), title: U.fmtDate(start) });
    }
    return out;
  }

  var state = {
    period: 'weekly', raw: { courses: [], tasks: [], achievements: [], portfolios: [], projects: [] },
    past: [], errors: [], loading: true, active: null
  };

  /* ---------------- Gerçek veriden anlık görüntü ---------------- */

  function buildSnapshot() {
    var courses = (state.raw.courses || []).filter(function (r) { return statusDone(r, ['tamamlanan']); });
    var tasks = (state.raw.tasks || []).filter(function (r) { return statusDone(r, ['bitti', 'tamamlanan']); });
    var ach = state.raw.achievements || [], projects = state.raw.projects || [];
    var MD = window.MemberData || {};
    var cv = (MD.currentCV ? MD.currentCV() : null) || {};
    var m = MD.current ? MD.current() : null, tests = (m && m.tests) || {};
    var skills = String(cv.skills || '').split(',').map(function (s) { return String(s).trim(); }).filter(Boolean).slice(0, 20);
    var testScores = Object.keys(tests).slice(0, 8).map(function (k) {
      var a = tests[k], last = a && a[a.length - 1];
      return { test: k, score: last && typeof last.score === 'number' ? last.score : null, date: (last && last.date) || '' };
    });
    var scores = testScores.filter(function (t) { return typeof t.score === 'number'; }).map(function (t) { return t.score; });
    var events = [];
    courses.forEach(function (r) { events.push({ d: dateOf(r), type: 'course', name: titleOf(r) }); });
    tasks.forEach(function (r) { events.push({ d: dateOf(r), type: 'task', name: titleOf(r) }); });
    ach.forEach(function (r) { events.push({ d: dateOf(r), type: 'badge', name: titleOf(r) }); });
    var series = state.period === 'weekly' ? weeklySeries(events) : monthlySeries(events);
    var recent = events.filter(function (e) { return e.d; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 8).map(function (e) {
      return { name: e.name, type: e.type, date: e.d.toISOString() };
    });
    return {
      period: state.period,
      generated_at: new Date().toISOString(),
      range: state.period === 'weekly' ? 'Son 7 gün' : 'Son 4 hafta',
      summary: {
        courses: courses.length, tasks: tasks.length, badges: ach.length, projects: projects.length,
        portfolios: (state.raw.portfolios || []).length, skills: skills.length, tests: testScores.length,
        courseTotal: (state.raw.courses || []).length, taskTotal: (state.raw.tasks || []).length,
        avgTest: scores.length ? Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length) : null
      },
      series: series, skills: skills, testScores: testScores, recent: recent
    };
  }

  /* ---------------- Görünüm parçaları ---------------- */

  function chartHtml(series) {
    var counts = (series || []).map(function (s) { return s.count || 0; });
    var max = Math.max.apply(null, counts.concat([1]));
    return '<div class="ak-chart">' + (series || []).map(function (s) {
      var h = Math.max(3, Math.round((s.count || 0) / max * 100));
      return '<div class="ak-chart-col" title="' + E((s.title || s.label) + ': ' + (s.count || 0) + ' kayıt') + '">' +
        '<span class="ak-chart-val">' + (s.count || 0) + '</span>' +
        '<i class="ak-chart-bar" style="height:' + h + '%"></i>' +
        '<small>' + E(s.label) + '</small></div>';
    }).join('') + '</div>';
  }

  function reportBody(snap) {
    var s = snap.summary || {};
    var stats = [
      [s.courses, 'Tamamlanan kurs'], [s.tasks, 'Tamamlanan görev'], [s.badges, 'Kazanılan rozet'],
      [s.projects, 'Portfolyo projesi'], [s.skills, 'Beceri'], [s.avgTest == null ? '—' : '%' + s.avgTest, 'Ort. test skoru']
    ];
    var statsHtml = '<div class="ak-stats">' + stats.map(function (x) {
      return '<div class="ak-stat"><b>' + E(x[0]) + '</b><span>' + E(x[1]) + '</span></div>';
    }).join('') + '</div>';

    var cp = s.courseTotal ? Math.round(s.courses / s.courseTotal * 100) : 0;
    var tp = s.taskTotal ? Math.round(s.tasks / s.taskTotal * 100) : 0;
    var progress = '<div class="ak-card"><div class="ak-card-head"><div><h3>İlerleme</h3><p>Kayıtlı kurs ve görevlere göre.</p></div>' +
      U.badge(cp + '% / ' + tp + '%', 'accent') + '</div>' +
      '<div class="ak-progress-label"><span>Kurslar (' + s.courses + '/' + s.courseTotal + ')</span><span>%' + cp + '</span></div>' + U.bar(cp, 'success') +
      '<div style="height:12px"></div>' +
      '<div class="ak-progress-label"><span>Görevler (' + s.tasks + '/' + s.taskTotal + ')</span><span>%' + tp + '</span></div>' + U.bar(tp) + '</div>';

    var chart = '<div class="ak-card"><div class="ak-card-head"><div><h3>' + E(snap.range || (snap.period === 'weekly' ? 'Son 7 gün' : 'Son 4 hafta')) + '</h3>' +
      '<p>Gerçek tamamlanma tarihlerinden hesaplandı.</p></div>' + U.badge(snap.period === 'weekly' ? 'Haftalık' : 'Aylık') + '</div>' +
      chartHtml(snap.series) + '</div>';

    var skills = (snap.skills || []).length
      ? '<div class="ak-card"><h4>Becerilerim</h4><div>' + snap.skills.map(function (k) { return '<span class="ak-tag">' + E(k) + '</span>'; }).join('') + '</div></div>'
      : '<div class="ak-card"><h4>Becerilerim</h4><p class="ak-muted">CV’nde henüz beceri kaydı yok.</p></div>';

    var tests = (snap.testScores || []).length
      ? '<div class="ak-card"><h4>Kariyer testleri</h4><ul class="ak-timeline">' + snap.testScores.map(function (t) {
          return '<li><time>' + E(U.fmtDate(t.date)) + '</time><b>' + E(t.test) + '</b> · ' +
            (typeof t.score === 'number' ? '%' + E(t.score) : 'Skor yok') + '</li>';
        }).join('') + '</ul></div>'
      : '<div class="ak-card"><h4>Kariyer testleri</h4><p class="ak-muted">Henüz test sonucu kaydı yok.</p></div>';

    var recent = (snap.recent || []).length
      ? '<div class="ak-card"><h4>Son hareketler</h4><ul class="ak-timeline">' + snap.recent.map(function (r) {
          var label = { course: 'Kurs', task: 'Görev', badge: 'Rozet' }[r.type] || 'Kayıt';
          return '<li><time>' + E(U.fmtDate(r.date)) + ' · ' + E(label) + '</time><b>' + E(r.name) + '</b></li>';
        }).join('') + '</ul></div>'
      : '';

    return statsHtml + '<div class="ak-grid two">' + progress + chart + '</div>' +
      '<div class="ak-grid two">' + skills + tests + '</div>' + (recent ? '<div class="ak-grid">' + recent + '</div>' : '');
  }

  function pastHtml() {
    var head = '<div class="ak-card-head"><div><h3>Kayıtlı raporlar</h3><p>Kaydettiğin raporları görüntüleyebilirsin.</p></div>' +
      U.badge(state.past.length + ' rapor', 'muted') + '</div>';
    if (!state.past.length) return '<div class="ak-card">' + head + U.empty('Henüz kayıtlı rapor yok', '“Raporu kaydet” ile ilk raporunu oluştur.', 'file-bar-chart') + '</div>';
    return '<div class="ak-card">' + head + '<div class="ak-list">' + state.past.map(function (r) {
      var d = r.data || {}, s = d.summary || {};
      return '<li><span class="ak-dot"></span><div style="flex:1;min-width:0">' +
        '<div class="ak-spread"><b class="ak-list-title">' + E(U.fmtDateTime(r.generated_at)) + '</b>' +
        U.badge(r.period === 'monthly' ? 'Aylık' : 'Haftalık', r.period === 'monthly' ? 'accent' : 'muted') + '</div>' +
        '<small class="ak-muted">' + E((s.courses || 0) + ' kurs · ' + (s.tasks || 0) + ' görev · ' + (s.badges || 0) + ' rozet · ' + (s.projects || 0) + ' proje') + '</small></div>' +
        '<button type="button" class="ak-btn sm" data-ak-load="' + E(r.id) + '">Görüntüle</button></li>';
    }).join('') + '</div></div>';
  }

  function render() {
    return '<div class="ak-module">' + U.head('Gelişim Raporu', 'Gerçek verilerden haftalık ve aylık ilerleme analizi.', '<span class="ak-badge">Yükleniyor</span>') + U.skeleton(4) + '</div>';
  }

  function viewHtml() {
    var active = state.active;
    var snap = active ? (active.data || buildSnapshot()) : buildSnapshot();
    var banner = active
      ? '<div class="ak-row" style="margin-bottom:14px"><span class="ak-badge ak-badge-accent">Kayıtlı rapor: ' + E(U.fmtDateTime(active.generated_at)) + '</span>' +
        '<button type="button" class="ak-btn sm" data-ak-back>Güncel rapora dön</button></div>'
      : '';
    var errs = state.errors.length
      ? U.errorBox('Bazı kaynaklar okunamadı: ' + state.errors.join(' | ') + ' · eksik kaynaklar boş sayıldı.') +
        '<div class="ak-row" style="margin-bottom:14px"><button type="button" class="ak-btn sm" data-ak-retry>Tekrar dene</button></div>'
      : '';
    var s = snap.summary || {};
    var noData = !s.courses && !s.tasks && !s.badges && !s.projects && !s.skills && !s.tests;
    var empty = noData ? U.empty('Henüz rapor verisi yok', 'Kursları tamamladıkça, görevleri bitirdikçe ve CV/testlerini doldurdukça raporun oluşur.', 'chart-column') : '';

    return '<div class="ak-module">' +
      U.head('Gelişim Raporu', 'Gerçek verilerden haftalık ve aylık ilerleme analizi.',
        '<button type="button" class="ak-btn primary" data-ak-save>Raporu kaydet</button>' +
        '<button type="button" class="ak-btn" data-ak-print>PDF indir</button>') +
      U.tabs([['weekly', 'Haftalık'], ['monthly', 'Aylık']], snap.period || state.period) +
      banner + errs + empty +
      '<div class="ak-stack">' + reportBody(snap) + pastHtml() + '</div></div>';
  }

  /* ---------------- Olaylar ---------------- */

  function saveReport() {
    var snap = buildSnapshot();
    var b = document.querySelector('[data-ak-save]'); if (b) b.disabled = true;
    D.create('career_reports', D.ownRow({ period: state.period, data: snap, generated_at: new Date().toISOString() }))
      .then(function () {
        U.toast('Rapor kaydedildi', 'success');
        return D.list('career_reports', D.ownFilter('select=*&order=generated_at.desc&limit=20'));
      }).then(function (rows) {
        state.past = Array.isArray(rows) ? rows : [];
        draw();
      }).catch(function (err) {
        U.toast('Rapor kaydedilemedi: ' + apiError(err), 'error');
        var btn = document.querySelector('[data-ak-save]'); if (btn) btn.disabled = false;
      });
  }

  function bindView() {
    var root = document.getElementById('panelContent');
    if (!root) return;
    root.querySelectorAll('[data-ak-tab]').forEach(function (b) {
      b.onclick = function () {
        var p = b.getAttribute('data-ak-tab');
        if (p !== 'weekly' && p !== 'monthly') return;
        state.period = p; state.active = null; draw();
      };
    });
    var save = root.querySelector('[data-ak-save]');
    if (save) save.onclick = saveReport;
    var print = root.querySelector('[data-ak-print]');
    if (print) print.onclick = function () { window.print(); };
    var back = root.querySelector('[data-ak-back]');
    if (back) back.onclick = function () { state.active = null; draw(); };
    var retry = root.querySelector('[data-ak-retry]');
    if (retry) retry.onclick = function () { load(); };
    root.querySelectorAll('[data-ak-load]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-ak-load');
        state.active = state.past.filter(function (r) { return String(r.id) === String(id); })[0] || null;
        draw();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    });
  }

  function draw() {
    U.mount(viewHtml());
    bindView();
  }

  function safeList(table, query) {
    return D.list(table, query).then(function (rows) {
      return { rows: Array.isArray(rows) ? rows : [], error: '' };
    }).catch(function (err) {
      return { rows: [], error: table + ': ' + apiError(err) };
    });
  }

  function own(extra) { return D.ownFilter('select=*' + (extra ? '&' + extra : '')); }

  function load() {
    state.loading = true; state.errors = []; state.active = null;
    U.mount(render());
    var specs = [
      ['user_course_progress', own()], ['career_tasks', own()], ['user_achievements', own()],
      ['portfolios', own()], ['portfolio_projects', own()],
      ['career_reports', D.ownFilter('select=*&order=generated_at.desc&limit=20')]
    ];
    return Promise.all(specs.map(function (s) { return safeList(s[0], s[1]); })).then(function (res) {
      state.raw = { courses: res[0].rows, tasks: res[1].rows, achievements: res[2].rows, portfolios: res[3].rows, projects: res[4].rows };
      state.past = res[5].rows;
      state.errors = res.filter(function (r) { return r.error; }).map(function (r) { return r.error; });
      state.loading = false; state.active = null; draw();
    });
  }

  function bind() {
    return ready().then(function (ok) {
      if (!ok) throw new Error('Bu işlem için giriş yapmalısın.');
      return load();
    }).catch(function (err) {
      U.mount('<div class="ak-module">' + U.head('Gelişim Raporu', 'Gerçek verilerden haftalık ve aylık ilerleme analizi.') +
        U.errorBox(apiError(err)) + '<div class="ak-row"><button type="button" class="ak-btn sm" data-ak-bind-retry>Tekrar dene</button></div></div>');
      var b = document.querySelector('[data-ak-bind-retry]');
      if (b) b.onclick = function () { bind(); };
    });
  }

  window.AKKPages.report = { render: render, bind: bind };
})();
