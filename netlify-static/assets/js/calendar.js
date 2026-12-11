/* Kariyer Takvimim — bağımsız modül (AKKPages.calendar)
   Tüm veri işlemleri AKKData (RLS: user_id + site) üzerinden yapılır. */
(function () {
  'use strict';
  window.AKKPages = window.AKKPages || {};

  var UI = window.AKKUI;
  var D = window.AKKData;

  var MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var DAYS = [['Pzt', 'Pazartesi'], ['Sal', 'Salı'], ['Çar', 'Çarşamba'],
    ['Per', 'Perşembe'], ['Cum', 'Cuma'], ['Cmt', 'Cumartesi'], ['Paz', 'Pazar']];
  var PRIO = { low: 'Düşük', medium: 'Orta', high: 'Yüksek' };
  var PRIO_TONE = { low: 'success', medium: 'warn', high: 'danger' };
  var PRIO_STYLE = {
    low: 'background:rgba(30,158,106,.13);color:var(--ak-success)',
    medium: 'background:rgba(217,146,43,.15);color:var(--ak-warn)',
    high: 'background:rgba(217,79,69,.13);color:var(--ak-danger)'
  };
  var FREQ = { once: 'Tek sefer', daily: 'Günlük', weekly: 'Haftalık' };

  var state = {
    tasks: [], view: 'month', y: 0, m: 0,
    loading: true, error: '', delegated: false
  };
  var dayWrap = null;

  /* ---------------- küçük yardımcılar ---------------- */
  function E(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(m, k) { if (UI && UI.toast) UI.toast(m, k); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseKey(k) {
    var p = String(k || '').slice(0, 10).split('-');
    if (p.length < 3) return null;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d.getTime()) ? null : d;
  }
  function dayKey(v) { var d = parseKey(v); return d ? key(d) : ''; }
  function todayKey() { return key(new Date()); }
  function weekday(k) { var d = parseKey(k); return d ? d.getDay() : -1; }
  function longDate(k) {
    var d = parseKey(k);
    return d ? d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : String(k || '');
  }
  function shortDate(v) { var k = dayKey(v); return k ? k.split('-').reverse().join('.') : '—'; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function find(id) { return state.tasks.filter(function (t) { return String(t.id) === String(id); })[0] || null; }
  function dueOf(t) { return dayKey(t.due_date) || '9999-12-31'; }
  function byDue(a, b) { var x = dueOf(a), y = dueOf(b); return x < y ? -1 : x > y ? 1 : 0; }

  /* Bir görevin belirli bir günde görünüp görünmeyeceği.
     Tekrarlayan görevler başlangıç–bitiş aralığında yinelenir. */
  function occursOn(t, k) {
    var s = dayKey(t.start_date);
    var e = dayKey(t.due_date) || s;
    if (!s || !k || k < s || (e && k > e)) return false;
    if (t.frequency === 'daily') return true;
    if (t.frequency === 'weekly') return weekday(k) === weekday(s);
    return true;
  }

  /* ---------------- HTML parçaları ---------------- */
  function stat(label, value, icon) {
    return '<div class="ak-stat"><b>' + E(value) + '</b><span><i data-lucide="' + E(icon) + '" style="width:13px;height:13px;vertical-align:-2px"></i> ' + E(label) + '</span></div>';
  }
  function statsHtml() {
    var tk = todayKey(), pending = 0, done = 0, soon = 0;
    state.tasks.forEach(function (t) {
      if (t.status === 'done') { done++; return; }
      pending++;
      var d = dueOf(t);
      if (d <= tk) soon++;
      else {
        var diff = (new Date(d + 'T00:00:00').getTime() - new Date(tk + 'T00:00:00').getTime()) / 86400000;
        if (diff <= 7) soon++;
      }
    });
    return '<div class="ak-stats">' +
      stat('Toplam görev', state.tasks.length, 'list-checks') +
      stat('Bekleyen', pending, 'clock-3') +
      stat('Tamamlanan', done, 'check-circle-2') +
      stat('Yaklaşan (7 gün)', soon, 'calendar-days') + '</div>';
  }

  function chipHtml(t) {
    var p = PRIO_STYLE[t.priority] || PRIO_STYLE.medium;
    return '<span class="ak-cal-task" data-cal-task="' + E(t.id) + '" role="button" tabindex="0" ' +
      'title="' + E(t.title) + '" style="' + p + '">' + E(t.title) + '</span>';
  }
  function monthHtml() {
    var first = new Date(state.y, state.m, 1);
    var offset = (first.getDay() + 6) % 7;
    var dim = new Date(state.y, state.m + 1, 0).getDate();
    var cells = Math.max(35, Math.ceil((offset + dim) / 7) * 7);
    var tk = todayKey(), i, d, k, dayTasks;

    var h = '<div class="ak-card">';
    h += '<div class="ak-spread" style="margin-bottom:12px">' +
      '<div class="ak-row">' +
        '<button type="button" class="ak-icon-btn" data-cal-prev aria-label="Önceki ay"><i data-lucide="chevron-left"></i></button>' +
        '<strong>' + E(MONTHS[state.m]) + ' ' + state.y + '</strong>' +
        '<button type="button" class="ak-icon-btn" data-cal-next aria-label="Sonraki ay"><i data-lucide="chevron-right"></i></button>' +
      '</div>' +
      '<div class="ak-row">' +
        '<button type="button" class="ak-btn sm" data-cal-today><i data-lucide="calendar-check-2"></i> Bugün</button>' +
        '<button type="button" class="ak-btn sm primary" data-cal-add><i data-lucide="plus"></i> Görev ekle</button>' +
      '</div></div>';
    h += '<div class="ak-cal-head">' + DAYS.map(function (x) {
      return '<span title="' + E(x[1]) + '">' + E(x[0]) + '</span>';
    }).join('') + '</div>';
    h += '<div class="ak-calendar">';
    for (i = 0; i < cells; i++) {
      d = new Date(state.y, state.m, 1 - offset + i);
      k = key(d);
      dayTasks = state.tasks.filter(function (t) { return occursOn(t, k); }).sort(byDue);
      h += '<div class="ak-cal-day' + (d.getMonth() !== state.m ? ' other' : '') + (k === tk ? ' today' : '') +
        '" data-cal-day="' + k + '" role="button" tabindex="0" aria-label="' + E(longDate(k)) + '">';
      h += '<b>' + d.getDate() + '</b>';
      h += dayTasks.slice(0, 3).map(chipHtml).join('');
      if (dayTasks.length > 3) h += '<span class="ak-muted" style="font-size:.6rem">+' + (dayTasks.length - 3) + ' daha</span>';
      h += '</div>';
    }
    h += '</div></div>';
    return h;
  }

  function actionsHtml(t) {
    var id = E(t.id);
    return '<button type="button" class="ak-btn sm" data-cal-toggle="' + id + '" title="' +
      (t.status === 'done' ? 'Tamamlanmamış olarak işaretle' : 'Tamamla') + '"><i data-lucide="' +
      (t.status === 'done' ? 'rotate-ccw' : 'check') + '"></i></button>' +
      '<button type="button" class="ak-btn sm" data-cal-edit="' + id + '" title="Düzenle"><i data-lucide="pencil"></i></button>' +
      '<button type="button" class="ak-btn sm danger" data-cal-del="' + id + '" title="Sil"><i data-lucide="trash-2"></i></button>';
  }
  function rowHtml(t) {
    var p = t.priority in PRIO ? t.priority : 'medium';
    var h = '<li class="' + (t.status === 'done' ? 'done' : '') + '">';
    h += '<span class="ak-dot ' + E(p) + '"></span>';
    h += '<div style="flex:1;min-width:0">';
    h += '<div class="ak-list-title">' + E(t.title) + '</div>';
    if (t.description) h += '<div class="ak-muted" style="font-size:.76rem;margin-top:2px">' + E(t.description) + '</div>';
    h += '<div class="ak-row" style="margin-top:6px">' +
      UI.badge(PRIO[p], PRIO_TONE[p]) +
      UI.badge(FREQ[t.frequency] || FREQ.once, 'muted') +
      '<span class="ak-muted" style="font-size:.72rem">' + E(shortDate(t.due_date)) + '</span></div>';
    h += '</div><div class="ak-row" style="flex:none">' + actionsHtml(t) + '</div></li>';
    return h;
  }
  function listHtml(view) {
    var tk = todayKey(), arr, title, desc, emptyTitle, emptyDesc;
    if (view === 'upcoming') {
      arr = state.tasks.filter(function (t) { return t.status !== 'done' && (!dayKey(t.due_date) || dueOf(t) >= tk); });
      title = 'Yaklaşan görevler'; desc = 'Bugün ve sonrası için planlanan işler.';
      emptyTitle = 'Yaklaşan görev yok'; emptyDesc = 'Yeni bir görev ekleyerek takvimini planlamaya başla.';
    } else if (view === 'done') {
      arr = state.tasks.filter(function (t) { return t.status === 'done'; }).sort(function (a, b) {
        return String(b.completed_at || '').localeCompare(String(a.completed_at || ''));
      });
      title = 'Tamamlanan görevler'; desc = 'Bitirdiğin işlerin kaydı.';
      emptyTitle = 'Henüz tamamlanan görev yok'; emptyDesc = 'Bir görevi tamamladığında burada görünür.';
    } else {
      arr = state.tasks.filter(function (t) { return t.status !== 'done'; });
      title = 'Bekleyen görevler'; desc = 'Üzerinde çalışman gereken tüm işler.';
      emptyTitle = 'Bekleyen görev yok'; emptyDesc = 'Tüm görevleri tamamladın veya henüz görev eklemedin.';
    }
    if (view !== 'done') arr = arr.slice().sort(byDue);
    var h = '<div class="ak-card"><div class="ak-card-head"><div><h3>' + E(title) + '</h3><p>' + E(desc) + '</p></div>' +
      UI.badge(arr.length + ' görev', 'accent') + '</div>';
    h += arr.length ? '<ul class="ak-list">' + arr.map(rowHtml).join('') + '</ul>'
      : UI.empty(emptyTitle, emptyDesc, 'list-checks');
    return h + '</div>';
  }

  function html() {
    var h = '<div class="ak-module" data-cal-root="1">';
    h += UI.head('Kariyer Takvimim', 'Görevlerini planla, hedeflerini takip et',
      '<button type="button" class="ak-btn primary" data-cal-add><i data-lucide="plus"></i> Görev ekle</button>');
    h += statsHtml();
    h += UI.tabs([['month', 'Aylık takvim'], ['upcoming', 'Yaklaşanlar'],
      ['pending', 'Bekleyenler'], ['done', 'Tamamlananlar']], state.view);
    if (state.error) {
      h += UI.errorBox(state.error) + '<div class="ak-row" style="margin-bottom:16px">' +
        '<button type="button" class="ak-btn" data-cal-retry><i data-lucide="refresh-cw"></i> Tekrar dene</button></div>';
    } else if (state.loading) {
      h += UI.skeleton(4);
    } else if (state.view === 'month') {
      h += monthHtml();
    } else {
      h += listHtml(state.view);
    }
    return h + '</div>';
  }

  function paint() {
    var out = document.getElementById('panelContent');
    if (!out) return;
    out.innerHTML = html();
    var ti = document.getElementById('panelTitle'), su = document.getElementById('panelSubtitle');
    if (ti) ti.textContent = 'Kariyer Takvimim';
    if (su) su.textContent = 'Görevlerini planla, hedeflerini takip et';
    UI.refreshIcons();
  }

  /* ---------------- veri işlemleri ---------------- */
  function load() {
    state.loading = true; state.error = ''; paint();
    D.list('career_tasks', D.ownFilter('select=*')).then(function (rows) {
      state.tasks = Array.isArray(rows) ? rows : [];
      state.loading = false; paint();
    }).catch(function (err) {
      state.error = (err && err.message) ? err.message : 'Görevler yüklenemedi.';
      state.loading = false; paint();
    });
  }
  function filter(id) { return D.ownFilter('id=eq.' + encodeURIComponent(String(id))); }

  function save(task, data) {
    var row = {
      title: String(data.title || '').trim(),
      description: String(data.description || '').trim(),
      start_date: data.start_date || null,
      due_date: data.due_date || null,
      priority: data.priority || 'medium',
      frequency: data.frequency || 'once',
      status: data.status || 'pending',
      completed_at: data.status === 'done' ? ((task && task.completed_at) || new Date().toISOString()) : null
    };
    var p = task ? D.update('career_tasks', filter(task.id), row)
                 : D.create('career_tasks', D.ownRow(row));
    p.then(function () {
      closeDay();
      toast(task ? 'Görev güncellendi.' : 'Görev eklendi.', 'success');
      load();
    }).catch(function (err) {
      toast((err && err.message) ? err.message : 'Görev kaydedilemedi.', 'error');
    });
  }
  function toggle(id) {
    var t = find(id); if (!t) return;
    var status = t.status === 'done' ? 'pending' : 'done';
    var row = { status: status, completed_at: status === 'done' ? new Date().toISOString() : null };
    D.update('career_tasks', filter(id), row).then(function () {
      toast(status === 'done' ? 'Görev tamamlandı.' : 'Görev yeniden açıldı.', 'success');
      load();
    }).catch(function (err) { toast((err && err.message) ? err.message : 'İşlem başarısız.', 'error'); });
  }
  function del(id) {
    var t = find(id); if (!t) return;
    UI.confirm('"' + t.title + '" görevini silmek istediğinizden emin misiniz?').then(function (ok) {
      if (!ok) return;
      D.remove('career_tasks', filter(id)).then(function () {
        closeDay(); toast('Görev silindi.', 'success'); load();
      }).catch(function (err) { toast((err && err.message) ? err.message : 'Silme başarısız.', 'error'); });
    });
  }

  /* ---------------- form / gün detayı ---------------- */
  function options(map, selected, extra) {
    return Object.keys(map).map(function (k) {
      return '<option value="' + E(k) + '"' + (k === selected ? ' selected' : '') + '>' + E(map[k]) + '</option>';
    }).join('') + (extra || '');
  }
  function openTaskForm(task, presetDate) {
    var t = task || { title: '', description: '', start_date: presetDate || todayKey(),
      due_date: presetDate || todayKey(), priority: 'medium', frequency: 'once', status: 'pending' };
    var htmlForm = '<div class="ak-form">' +
      '<div class="ak-field full"><label class="ak-label">Başlık</label>' +
        '<input class="ak-input" name="title" value="' + E(t.title) + '" maxlength="150" required placeholder="Örn: Portfolyo projesini tamamla"></div>' +
      '<div class="ak-field full"><label class="ak-label">Açıklama</label>' +
        '<textarea class="ak-textarea" name="description" rows="3" placeholder="Bu görevde ne yapacaksın?">' + E(t.description) + '</textarea></div>' +
      '<div class="ak-field"><label class="ak-label">Başlangıç tarihi</label>' +
        '<input class="ak-input" type="date" name="start_date" value="' + E(dayKey(t.start_date)) + '"></div>' +
      '<div class="ak-field"><label class="ak-label">Bitiş tarihi</label>' +
        '<input class="ak-input" type="date" name="due_date" value="' + E(dayKey(t.due_date)) + '"></div>' +
      '<div class="ak-field"><label class="ak-label">Öncelik</label>' +
        '<select class="ak-select" name="priority">' + options(PRIO, t.priority) + '</select></div>' +
      '<div class="ak-field"><label class="ak-label">Tekrar</label>' +
        '<select class="ak-select" name="frequency">' + options(FREQ, t.frequency) + '</select></div>' +
      '<div class="ak-field full"><label class="ak-label">Durum</label>' +
        '<select class="ak-select" name="status">' + options({ pending: 'Bekleyen', done: 'Tamamlanan' }, t.status) + '</select></div>' +
      '</div>';
    UI.modal({
      title: task ? 'Görevi düzenle' : 'Yeni görev ekle',
      html: htmlForm,
      saveLabel: task ? 'Güncelle' : 'Oluştur',
      focus: 'input[name="title"]',
      validate: function (data) {
        if (!String(data.title || '').trim()) { toast('Görev başlığı zorunlu.', 'error'); return false; }
        var s = data.start_date || '', e = data.due_date || '';
        if (s && e && e < s) { toast('Bitiş tarihi başlangıçtan önce olamaz.', 'error'); return false; }
        return true;
      }
    }).then(function (data) { if (data) save(task, data); });
  }
  function closeDay() {
    if (dayWrap) {
      if (dayWrap.parentNode) dayWrap.parentNode.removeChild(dayWrap);
      dayWrap = null;
    }
  }
  function openDay(k) {
    if (!k) return;
    closeDay();
    var list = state.tasks.filter(function (t) { return occursOn(t, k); }).sort(byDue);
    var wrap = document.createElement('div');
    wrap.className = 'ak-modal-wrap';
    var body = list.length ? '<ul class="ak-list">' + list.map(function (t) {
      var p = t.priority in PRIO ? t.priority : 'medium';
      return '<li class="' + (t.status === 'done' ? 'done' : '') + '">' +
        '<span class="ak-dot ' + E(p) + '"></span><div style="flex:1;min-width:0">' +
        '<div class="ak-list-title">' + E(t.title) + '</div>' +
        '<div class="ak-row" style="margin-top:5px">' + UI.badge(PRIO[p], PRIO_TONE[p]) +
        UI.badge(t.status === 'done' ? 'Tamamlandı' : 'Bekleyen', t.status === 'done' ? 'success' : 'warn') + '</div></div>' +
        '<div class="ak-row" style="flex:none">' +
        '<button type="button" class="ak-btn sm" data-day-toggle="' + E(t.id) + '" title="Durumu değiştir"><i data-lucide="' +
        (t.status === 'done' ? 'rotate-ccw' : 'check') + '"></i></button>' +
        '<button type="button" class="ak-btn sm" data-day-edit="' + E(t.id) + '" title="Düzenle"><i data-lucide="pencil"></i></button>' +
        '<button type="button" class="ak-btn sm danger" data-day-del="' + E(t.id) + '" title="Sil"><i data-lucide="trash-2"></i></button>' +
        '</div></li>';
    }).join('') + '</ul>' : UI.empty('Bu gün için görev yok', 'Hızlı ekleme ile yeni bir görev oluştur.', 'calendar-plus');

    wrap.innerHTML = '<div class="ak-modal"><div class="ak-modal-head"><h3>' + E(longDate(k)) + '</h3>' +
      '<button type="button" class="ak-modal-x" data-day-close aria-label="Kapat">×</button></div>' +
      '<div class="ak-modal-body">' + body + '</div>' +
      '<div class="ak-modal-foot"><button type="button" class="ak-btn" data-day-close>Kapat</button>' +
      '<button type="button" class="ak-btn primary" data-day-add><i data-lucide="plus"></i> Görev ekle</button></div></div>';
    document.body.appendChild(wrap);
    UI.refreshIcons();
    dayWrap = wrap;
    each(wrap.querySelectorAll('[data-day-close]'), function (b) { b.onclick = closeDay; });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeDay(); });
    wrap.querySelector('[data-day-add]').onclick = function () { closeDay(); openTaskForm(null, k); };
    each(wrap.querySelectorAll('[data-day-toggle]'), function (b) {
      b.onclick = function () { closeDay(); toggle(b.getAttribute('data-day-toggle')); };
    });
    each(wrap.querySelectorAll('[data-day-edit]'), function (b) {
      b.onclick = function () { var t = find(b.getAttribute('data-day-edit')); closeDay(); if (t) openTaskForm(t); };
    });
    each(wrap.querySelectorAll('[data-day-del]'), function (b) {
      b.onclick = function () { closeDay(); del(b.getAttribute('data-day-del')); };
    });
  }

  /* ---------------- olay bağlama ---------------- */
  function shiftMonth(n) {
    var d = new Date(state.y, state.m + n, 1);
    state.y = d.getFullYear(); state.m = d.getMonth(); paint();
  }
  function onClick(e) {
    var el = e.target && e.target.closest ? e.target.closest(
      '[data-cal-task],[data-cal-day],[data-ak-tab],[data-cal-prev],[data-cal-next],[data-cal-today],[data-cal-add],[data-cal-retry],[data-cal-toggle],[data-cal-edit],[data-cal-del]') : null;
    if (!el) return;
    var id = el.getAttribute('data-cal-task');
    if (id) { var t = find(id); if (t) openTaskForm(t); return; }
    if (el.hasAttribute('data-cal-day')) { openDay(el.getAttribute('data-cal-day')); return; }
    var v = el.getAttribute('data-ak-tab');
    if (v) { state.view = v; paint(); return; }
    if (el.hasAttribute('data-cal-prev')) { shiftMonth(-1); return; }
    if (el.hasAttribute('data-cal-next')) { shiftMonth(1); return; }
    if (el.hasAttribute('data-cal-today')) {
      var now = new Date(); state.y = now.getFullYear(); state.m = now.getMonth(); state.view = 'month'; paint(); return;
    }
    if (el.hasAttribute('data-cal-add')) { openTaskForm(null, state.view === 'month' ? todayKey() : null); return; }
    if (el.hasAttribute('data-cal-retry')) { load(); return; }
    if ((id = el.getAttribute('data-cal-toggle'))) { toggle(id); return; }
    if ((id = el.getAttribute('data-cal-edit'))) { var t2 = find(id); if (t2) openTaskForm(t2); return; }
    if ((id = el.getAttribute('data-cal-del'))) { del(id); return; }
  }
  function onKey(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var el = e.target && e.target.closest ? e.target.closest('[data-cal-task],[data-cal-day]') : null;
    if (!el) return;
    e.preventDefault();
    var id = el.getAttribute('data-cal-task');
    if (id) { var t = find(id); if (t) openTaskForm(t); }
    else openDay(el.getAttribute('data-cal-day'));
  }
  function ensureDelegates() {
    if (state.delegated) return;
    var out = document.getElementById('panelContent');
    if (!out) return;
    state.delegated = true;
    out.addEventListener('click', onClick);
    out.addEventListener('keydown', onKey);
  }

  function render() { return html(); }
  function bind() {
    ensureDelegates();
    var now = new Date();
    state.y = now.getFullYear(); state.m = now.getMonth();
    /* panel.js'in varsayılan render'ından sonra çalışması için bir tick beklet. */
    setTimeout(load, 0);
  }

  window.AKKPages.calendar = { render: render, bind: bind };
})();
