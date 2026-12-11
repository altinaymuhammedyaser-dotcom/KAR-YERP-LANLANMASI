/* Ortak arayüz yardımcıları — yeni modüller için tutarlı UI/UX. */
(function () {
  'use strict';
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(message, kind) {
    var box = document.getElementById('akToastBox');
    if (!box) {
      box = document.createElement('div'); box.id = 'akToastBox'; box.className = 'ak-toast-box';
      document.body.appendChild(box);
    }
    var el = document.createElement('div');
    el.className = 'ak-toast ak-toast-' + (kind || 'info');
    el.innerHTML = '<span class="ak-toast-dot"></span><span>' + esc(message) + '</span>';
    box.appendChild(el);
    setTimeout(function () { el.classList.add('is-out'); setTimeout(function () { el.remove(); }, 260); }, 3500);
  }
  function empty(title, desc, iconName) {
    return '<div class="ak-empty"><div class="ak-empty-icon"><i data-lucide="' + esc(iconName || 'inbox') + '"></i></div>' +
      '<h3>' + esc(title) + '</h3><p>' + esc(desc || '') + '</p></div>';
  }
  function skeleton(n) {
    n = n || 3; var out = '<div class="ak-grid">';
    for (var i = 0; i < n; i++) out += '<div class="ak-card ak-skeleton"><div class="ak-sk-line w40"></div><div class="ak-sk-line w70"></div><div class="ak-sk-line w90"></div><div class="ak-sk-line w50"></div></div>';
    return out + '</div>';
  }
  function errorBox(msg) {
    return '<div class="ak-error"><i data-lucide="circle-alert"></i><div><b>Bir sorun oluştu</b><p>' + esc(msg) + '</p></div></div>';
  }
  function head(title, desc, action) {
    return '<div class="ak-page-head"><div><span class="ak-eyebrow">AKILLI KARİYER</span><h2>' + esc(title) + '</h2><p>' + esc(desc || '') + '</p></div>' +
      (action ? '<div class="ak-head-actions">' + action + '</div>' : '') + '</div>';
  }
  function tabs(items, active) {
    return '<div class="ak-tabs">' + items.map(function (t) {
      return '<button type="button" class="ak-tab' + (t[0] === active ? ' active' : '') + '" data-ak-tab="' + esc(t[0]) + '">' + esc(t[1]) + '</button>';
    }).join('') + '</div>';
  }
  function bar(pct, tone) {
    pct = Math.max(0, Math.min(100, Math.round(pct || 0)));
    return '<div class="ak-progress"><i class="ak-progress-fill' + (tone ? ' ak-progress-' + tone : '') + '" style="width:' + pct + '%"></i></div>';
  }
  function badge(text, tone) { return '<span class="ak-badge ak-badge-' + esc(tone || 'accent') + '">' + esc(text) + '</span>'; }
  function fmtDate(v) {
    if (!v) return '—';
    var d = new Date(v); return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('tr-TR');
  }
  function fmtDateTime(v) {
    if (!v) return '—';
    var d = new Date(v); return isNaN(d.getTime()) ? String(v) : d.toLocaleString('tr-TR');
  }
  function confirm(message) {
    return new Promise(function (resolve) {
      var wrap = document.createElement('div'); wrap.className = 'ak-modal-wrap';
      wrap.innerHTML = '<div class="ak-modal ak-modal-sm"><div class="ak-modal-head"><h3>Onay</h3></div>' +
        '<div class="ak-modal-body"><p>' + esc(message) + '</p></div>' +
        '<div class="ak-modal-foot"><button type="button" class="ak-btn" data-no>Vazgeç</button><button type="button" class="ak-btn primary" data-evet>Onayla</button></div></div>';
      document.body.appendChild(wrap);
      function done(v) { wrap.remove(); resolve(v); }
      wrap.querySelector('[data-no]').onclick = function () { done(false); };
      wrap.querySelector('[data-evet]').onclick = function () { done(true); };
      wrap.addEventListener('click', function (e) { if (e.target === wrap) done(false); });
    });
  }
  function modal(opt) {
    return new Promise(function (resolve) {
      var wrap = document.createElement('div'); wrap.className = 'ak-modal-wrap';
      wrap.innerHTML = '<form class="ak-modal"><div class="ak-modal-head"><h3>' + esc(opt.title || '') + '</h3>' +
        '<button type="button" class="ak-modal-x" data-close aria-label="Kapat">×</button></div>' +
        '<div class="ak-modal-body">' + (opt.html || '') + '</div>' +
        '<div class="ak-modal-foot"><button type="button" class="ak-btn" data-close>İptal</button>' +
        '<button type="submit" class="ak-btn primary">' + esc(opt.saveLabel || 'Kaydet') + '</button></div></form>';
      document.body.appendChild(wrap);
      function done(v) { wrap.remove(); resolve(v); }
      wrap.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = function () { done(null); }; });
      wrap.addEventListener('click', function (e) { if (e.target === wrap) done(null); });
      wrap.querySelector('form').onsubmit = function (e) {
        e.preventDefault();
        var data = {}, fd = new FormData(e.target);
        fd.forEach(function (v, k) { data[k] = v; });
        if (opt.validate && !opt.validate(data)) return;
        done(data);
      };
      if (opt.focus) { var f = wrap.querySelector(opt.focus); if (f) f.focus(); }
    });
  }
  function refreshIcons() { if (window.lucide) window.lucide.createIcons(); }
  function mount(html) {
    var c = document.getElementById('panelContent');
    if (c) { c.innerHTML = html; refreshIcons(); }
  }
  window.AKKUI = {
    esc: esc, toast: toast, empty: empty, skeleton: skeleton, errorBox: errorBox,
    head: head, tabs: tabs, bar: bar, badge: badge, fmtDate: fmtDate, fmtDateTime: fmtDateTime,
    confirm: confirm, modal: modal, refreshIcons: refreshIcons, mount: mount
  };
})();
