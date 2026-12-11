/* Başarılarım — yalnızca gerçek kanıtlarla rozet verir (AKKPages.achievements).
   Puanlar achievement_definitions tablosundan gelir; elle puan/hediye yok. */
(function () {
  'use strict';
  window.AKKPages = window.AKKPages || {};

  var UI = window.AKKUI;
  var D = window.AKKData;

  var state = {
    defs: [], earned: [], evidence: {}, tab: 'all',
    loading: true, error: '', delegated: false
  };

  function E(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(m, k) { if (UI && UI.toast) UI.toast(m, k); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function member() { return window.MemberData && MemberData.current ? MemberData.current() : null; }
  function cv() { return window.MemberData && MemberData.currentCV ? MemberData.currentCV() : null; }
  /* Üyeye ait gerçek kayıt Supabase members tablosundadır (cihazdan bağımsız);
     buradan okunur, tarayıcıdaki MemberData yedek olarak kullanılır. */
  function loadMemberRow() {
    if (!D || !D.uid()) return Promise.resolve(null);
    return D.list('members', 'user_id=eq.' + encodeURIComponent(D.uid()) + '&select=cv,tests')
      .then(function (r) { state.memberRow = (Array.isArray(r) && r[0]) || null; })
      .catch(function () { state.memberRow = null; });
  }
  function sup(key) { return (state.memberRow && state.memberRow[key]) || null; }
  /* Kural türlerinin görünen adları — ham kod gösterilmez. */
  var TYPE_LABELS = {
    career_test: 'Kariyer testi', cv: 'CV hazırlığı', portfolio: 'Portfolyo',
    course: 'Eğitim', skills: 'Beceri', goal: 'Kariyer hedefi', weekly_tasks: 'Görev'
  };

  /* ---------------- gerçek kanıt kaynakları ---------------- */
  function rowsFrom(table, query) {
    if (!D || !D.uid()) return Promise.resolve([]);
    return D.list(table, D.ownFilter(query)).then(function (r) { return Array.isArray(r) ? r : []; })
      .catch(function () { return []; });
  }
  function tokensFrom(v, seen, out) {
    if (v == null) return;
    if (Array.isArray(v)) { v.forEach(function (x) { tokensFrom(x, seen, out); }); return; }
    if (v && typeof v === 'object') {
      Object.keys(v).forEach(function (k) { tokensFrom(v[k], seen, out); });
      return;
    }
    var s = String(v);
    s.split(/[,\n;|]+/).forEach(function (raw) {
      var x = raw.trim().replace(/^\d+\s*[-.)]?\s*/, '').trim();
      if (!x) return;
      var k = x.toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');
      if (!seen[k]) { seen[k] = 1; out.push(x); }
    });
  }
  function skillEvidence() {
    var seen = {}, out = [], me = member(), c = cv();
    var sc = sup('cv');
    if (sc) tokensFrom(sc.skills, seen, out);
    if (c) tokensFrom(c.skills, seen, out);
    if (me) tokensFrom(me.skills, seen, out);
    try {
      var v = JSON.parse(localStorage.getItem('akk_skills') || 'null');
      if (v) tokensFrom(v, seen, out);
    } catch (e) {}
    try {
      var w = JSON.parse(localStorage.getItem('akk_user_skills') || 'null');
      if (w) tokensFrom(w, seen, out);
    } catch (e) {}
    return { count: out.length, source: 'CV ve beceri sayfasındaki beceriler' };
  }
  function goalEvidence() {
    var sc = sup('cv') || {};
    var g = sc.goal || sc.summary || sc.bio;
    var me = member();
    if (!g) g = me && (me.goal || me.careerGoal || me.target);
    if (!g) { try { var p = JSON.parse(localStorage.getItem('akk_prefs') || '{}'); g = p.goal || p.careerGoal; } catch (e) {} }
    if (!g) { try { g = localStorage.getItem('akk_goal') || localStorage.getItem('akk_career_goal') || ''; } catch (e) {} }
    var s = String(g == null ? '' : g).trim();
    return { count: s ? 1 : 0, source: 'Belirlenen kariyer hedefi' };
  }
  function testEvidence() {
    /* Supabase members kaydı cihazdan bağımsız gerçektir; yerel veri yedektir. */
    var t = sup('tests') || {};
    var nSup = (t && Array.isArray(t.career)) ? t.career.length : 0;
    var me = member();
    var nLocal = (me && me.tests && Array.isArray(me.tests.career)) ? me.tests.career.length : 0;
    return { count: Math.max(nSup, nLocal), source: 'Tamamlanan kariyer testi denemeleri' };
  }
  function cvEvidence() {
    var keys = ['name', 'skills', 'summary', 'edu', 'phone', 'city', 'interest', 'bio'];
    var ok = [sup('cv'), cv()].some(function (c) {
      return !!c && keys.some(function (k) { return String(c[k] == null ? '' : c[k]).trim().length > 0; });
    });
    return { count: ok ? 1 : 0, source: 'Kaydedilmiş CV' };
  }
  function collectEvidence() {
    return Promise.all([
      rowsFrom('portfolios', 'select=*'),
      rowsFrom('user_course_progress', 'select=*&status=eq.completed'),
      rowsFrom('career_tasks', 'select=*&status=eq.done')
    ]).then(function (r) {
      return {
        career_test: testEvidence(),
        cv: cvEvidence(),
        portfolio: { count: r[0].length, source: 'Portfolyo kayıtları' },
        course: { count: r[1].length, source: 'Tamamlanan kurslar' },
        skills: skillEvidence(),
        goal: goalEvidence(),
        weekly_tasks: { count: r[2].length, source: 'Tamamlanan görevler' }
      };
    });
  }

  /* ---------------- kural değerlendirme ---------------- */
  function parseRule(r) {
    if (!r) return null;
    if (typeof r === 'string') { try { return JSON.parse(r); } catch (e) { return null; } }
    return r;
  }
  function evaluate(defs, earnedRows, ev) {
    var owned = {};
    earnedRows.forEach(function (r) { owned[r.code] = r; });
    var out = [];
    defs.forEach(function (def) {
      if (def.is_active === false) return;
      var rule = parseRule(def.rule);
      if (!rule || !rule.type) return;
      var need = num(rule.count), got = ev[rule.type] ? num(ev[rule.type].count) : 0;
      if (need > 0 && got >= need && !owned[def.code]) {
        out.push({ def: def, actual: got, need: need, source: ev[rule.type].source });
      }
    });
    return out;
  }
  function isConflict(err) {
    var m = String((err && err.message) || err || '');
    return /duplicate|23505|already exists|409|benzersiz|zaten/i.test(m);
  }
  function awardAll(list) {
    if (!list.length) return Promise.resolve(0);
    return Promise.all(list.map(function (a) {
      return D.create('user_achievements', D.ownRow({
        code: a.def.code,
        evidence: { count: a.actual, source: a.source },
        earned_at: new Date().toISOString()
      })).then(function () { return 1; }).catch(function (err) {
        if (!isConflict(err) && window.console && console.warn) console.warn('Rozet kaydı yapılamadı:', err);
        return 0;
      });
    })).then(function (ns) {
      return ns.reduce(function (x, y) { return x + y; }, 0);
    });
  }

  /* ---------------- HTML ---------------- */
  function defOf(code) {
    return state.defs.filter(function (d) { return d.code === code; })[0] || null;
  }
  function earnedOf(code) {
    return state.earned.filter(function (r) { return r.code === code; })[0] || null;
  }
  function evidenceOf(code) {
    var r = earnedOf(code), e = r && r.evidence;
    if (!e) return null;
    if (typeof e === 'string') { try { e = JSON.parse(e); } catch (err) { return null; } }
    return e;
  }
  function statsHtml(total, max, pct) {
    function st(label, value, icon) {
      return '<div class="ak-stat"><b>' + E(value) + '</b><span><i data-lucide="' + E(icon) +
        '" style="width:13px;height:13px;vertical-align:-2px"></i> ' + E(label) + '</span></div>';
    }
    return '<div class="ak-stats">' +
      st('Gelişim puanı', total, 'sparkles') +
      st('Kazanılan rozet', state.earned.length, 'award') +
      st('Toplam rozet', state.defs.length, 'trophy') +
      st('Tamamlanma', pct + '%', 'gauge') + '</div>';
  }
  function badgeCard(def) {
    var rule = parseRule(def.rule) || {};
    var e = state.evidence[rule.type] || { count: 0, source: '' };
    var got = num(e.count), need = num(rule.count);
    var owned = earnedOf(def.code), earned = !!owned;
    var pct = earned ? 100 : (need > 0 ? Math.min(100, Math.round(got / need * 100)) : 0);
    var icon = E(def.icon || 'award');
    var tone = earned ? 'background:var(--ak-accent-soft);color:var(--ak-accent-dark)'
                      : 'background:var(--ak-soft);color:var(--ak-muted)';
    var h = '<div class="ak-card hover">';
    h += '<div class="ak-card-head"><div style="' + tone + ';width:42px;height:42px;border-radius:12px;' +
      'display:flex;align-items:center;justify-content:center"><i data-lucide="' + icon + '"></i></div>' +
      UI.badge(earned ? 'Kazanıldı' : 'Kilitli', earned ? 'success' : 'muted') + '</div>';
    h += '<h3>' + E(def.title) + '</h3>';
    if (def.description) h += '<p class="ak-muted" style="font-size:.8rem">' + E(def.description) + '</p>';
    h += '<div class="ak-progress-label"><span>' + (earned ? 'Tamamlandı' : E(TYPE_LABELS[rule.type] || 'İlerleme')) +
      '</span><span>' + (earned ? need + ' / ' + need : Math.min(got, need) + ' / ' + need) + '</span></div>';
    h += UI.bar(pct, earned ? 'success' : (pct >= 60 ? 'warn' : ''));
    h += '<div class="ak-card-foot">' + UI.badge(num(def.points) + ' puan', 'accent');
    h += earned ? '<span class="ak-muted" style="font-size:.72rem">' + E(UI.fmtDateTime(owned.earned_at)) + '</span>'
                : '<span class="ak-muted" style="font-size:.72rem">' + E(e.source || 'Kanıt bekleniyor') + '</span>';
    return h + '</div></div>';
  }
  function badgesHtml() {
    var defs = state.defs.filter(function (d) {
      return state.tab === 'all' ? true : state.tab === 'earned' ? !!earnedOf(d.code) : !earnedOf(d.code);
    });
    if (!defs.length) {
      return '<div class="ak-card">' + UI.empty(state.tab === 'earned' ? 'Henüz rozet kazanmadın' :
        (state.tab === 'locked' ? 'Kilitli rozet yok' : 'Tanımlı rozet yok'),
        'Gerçek bir eylem yaptığında rozetler burada görünür.', 'award') + '</div>';
    }
    return '<div class="ak-grid">' + defs.map(badgeCard).join('') + '</div>';
  }
  function historyHtml() {
    var rows = state.earned.slice().sort(function (a, b) {
      return String(b.earned_at || '').localeCompare(String(a.earned_at || ''));
    });
    var h = '<div class="ak-card"><div class="ak-card-head"><div><h3>Başarı geçmişin</h3>' +
      '<p>Kazanıldığı tarihe göre sıralı rozetler.</p></div>' + UI.badge(rows.length + ' kayıt', 'accent') + '</div>';
    if (!rows.length) return h + UI.empty('Geçmiş henüz boş', 'İlk rozetini kazandığında burada görünecek.', 'history') + '</div>';
    h += '<ul class="ak-timeline">' + rows.map(function (r) {
      var d = defOf(r.code), ev = evidenceOf(r.code);
      var title = d ? d.title : r.code;
      var pts = d ? num(d.points) : 0;
      var detail = ev ? (num(ev.count) + ' kanıt · ' + String(ev.source || '')) : 'Kanıt kaydı';
      return '<li><time>' + E(UI.fmtDateTime(r.earned_at)) + '</time><b>' + E(title) + '</b> ' +
        UI.badge('+' + pts + ' puan', 'success') + '<div class="ak-muted" style="font-size:.76rem;margin-top:3px">' +
        E(detail) + '</div></li>';
    }).join('') + '</ul>';
    return h + '</div>';
  }
  function html() {
    var total = 0, max = 0;
    state.defs.forEach(function (d) {
      max += num(d.points);
      if (earnedOf(d.code)) total += num(d.points);
    });
    var pct = max > 0 ? Math.min(100, Math.round(total / max * 100)) : 0;
    var h = '<div class="ak-module" data-ach-root="1">';
    h += UI.head('Başarılarım', 'Gerçek gelişiminle kazanılan rozetler',
      '<button type="button" class="ak-btn primary" data-ach-refresh><i data-lucide="refresh-cw"></i> Yeniden kontrol et</button>');
    h += statsHtml(total, max, pct);
    h += '<div class="ak-card" style="margin-bottom:18px"><div class="ak-card-head"><div>' +
      '<h3>Gelişim puanın</h3><p>Puanlar yalnızca kazanılan rozetlerden gelir.</p></div>' +
      UI.badge(total + ' / ' + max + ' puan', 'accent') + '</div>' +
      '<div class="ak-progress-label"><span>Toplam rozet puanı</span><span>%' + pct + '</span></div>' +
      UI.bar(pct, 'success') + '</div>';
    h += UI.tabs([['all', 'Tüm rozetler'], ['earned', 'Kazanılanlar'], ['locked', 'Kilitli']], state.tab);
    if (state.error) h += UI.errorBox(state.error) + '<div class="ak-row" style="margin-bottom:16px">' +
      '<button type="button" class="ak-btn" data-ach-refresh><i data-lucide="refresh-cw"></i> Tekrar dene</button></div>';
    else if (state.loading) h += UI.skeleton(4);
    else h += badgesHtml() + '<div style="height:18px"></div>' + historyHtml();
    return h + '</div>';
  }
  function paint() {
    var out = document.getElementById('panelContent');
    if (!out) return;
    out.innerHTML = html();
    var ti = document.getElementById('panelTitle'), su = document.getElementById('panelSubtitle');
    if (ti) ti.textContent = 'Başarılarım';
    if (su) su.textContent = 'Gerçek gelişiminle kazanılan rozetler';
    UI.refreshIcons();
  }

  /* ---------------- yükleme / kontrol ---------------- */
  function load() {
    state.loading = true; state.error = ''; paint();
    var defsP = D.list('achievement_definitions', 'select=*').then(function (r) {
      return Array.isArray(r) ? r : [];
    }).catch(function (e) { state.error = (e && e.message) ? e.message : 'Rozet tanımları yüklenemedi.'; return []; });
    var earnedP = rowsFrom('user_achievements', 'select=*').catch(function (e) {
      state.error = state.error || ((e && e.message) ? e.message : 'Rozetler yüklenemedi.'); return [];
    });
    var memberP = loadMemberRow();
    Promise.all([defsP, earnedP, memberP]).then(function (r) {
      state.defs = r[0].filter(function (d) { return d && d.code; });
      state.earned = r[1];
      return collectEvidence();
    }).then(function (ev) {
      state.evidence = ev || {};
      var pending = evaluate(state.defs, state.earned, state.evidence);
      return awardAll(pending).then(function (created) {
        if (!created) return null;
        return rowsFrom('user_achievements', 'select=*').then(function (rows) {
          if (rows.length >= state.earned.length) state.earned = rows;
          return created;
        });
      });
    }).then(function (created) {
      state.loading = false; paint();
      if (created) toast(created + ' yeni rozet kazandın!', 'success');
    }).catch(function (e) {
      state.error = (e && e.message) ? e.message : 'Rozetler kontrol edilemedi.';
      state.loading = false; paint();
    });
  }
  function onClick(e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-ak-tab],[data-ach-refresh]') : null;
    if (!el) return;
    var v = el.getAttribute('data-ak-tab');
    if (v) { state.tab = v; paint(); return; }
    if (el.hasAttribute('data-ach-refresh')) load();
  }
  function ensureDelegates() {
    if (state.delegated) return;
    var out = document.getElementById('panelContent');
    if (!out) return;
    state.delegated = true;
    out.addEventListener('click', onClick);
  }

  function render() { return html(); }
  function bind() {
    ensureDelegates();
    setTimeout(load, 0);
  }
  window.AKKPages.achievements = { render: render, bind: bind };
})();
