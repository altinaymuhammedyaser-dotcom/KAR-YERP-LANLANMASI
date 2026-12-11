/* Destek Merkezi — gerçek destek talepleri, mesajlar ve yanıtlar (Supabase, kullanıcı+site RLS). */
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
  function status(t) { return String((t && t.status) || 'open').toLowerCase(); }
  function statusBadge(s) {
    if (s === 'open') return U.badge('Açık', 'warn');
    if (s === 'in_progress') return U.badge('İşlemde', 'accent');
    if (s === 'answered') return U.badge('Yanıtlandı', 'success');
    if (s === 'closed') return U.badge('Kapalı', 'muted');
    return U.badge(s || 'Açık', 'muted');
  }
  function normalizeTicketNo(res) {
    if (res == null) return '';
    if (typeof res === 'string' || typeof res === 'number') return String(res);
    if (Array.isArray(res)) return normalizeTicketNo(res[0]);
    if (typeof res === 'object') return String(res.ticket_no || res.no || res.number || res.value || res.result || '');
    return '';
  }

  var CATS = ['Hesap/Giriş', 'CV/Portfolyo', 'Eğitim', 'İş ilanları', 'Ödeme/Yok', 'Diğer'];
  var state = { tickets: [], loading: true, error: '', filter: 'all' };

  function render() {
    return '<div class="ak-module">' + U.head('Destek Merkezi', 'Sorunlarını ilet, yanıtlarını takip et.', '<span class="ak-badge">Yükleniyor</span>') + U.skeleton(3) + '</div>';
  }

  function statsHtml() {
    var counts = { all: state.tickets.length, open: 0, in_progress: 0, answered: 0, closed: 0 };
    state.tickets.forEach(function (t) { var s = status(t); if (counts[s] != null) counts[s]++; });
    var items = [
      [counts.all, 'Toplam talep'], [counts.open, 'Açık'], [counts.in_progress, 'İşlemde'],
      [counts.answered, 'Yanıtlandı'], [counts.closed, 'Kapalı']
    ];
    return '<div class="ak-stats">' + items.map(function (x) {
      return '<div class="ak-stat"><b>' + E(x[0]) + '</b><span>' + E(x[1]) + '</span></div>';
    }).join('') + '</div>';
  }

  function formHtml() {
    return '<div class="ak-card"><div class="ak-card-head"><div><h3>Yeni talep oluştur</h3>' +
      '<p>Talebin oluşturulduktan sonra açıklamın ilk mesaj olarak kaydedilir.</p></div>' + U.badge('Destek', 'accent') + '</div>' +
      '<form class="ak-form" id="akTicketForm" novalidate>' +
        '<div class="ak-field"><label for="akSubject">Konu</label>' +
          '<input class="ak-input" id="akSubject" name="subject" maxlength="120" required placeholder="Kısa bir konu yaz"></div>' +
        '<div class="ak-field"><label for="akCategory">Kategori</label>' +
          '<select class="ak-select" id="akCategory" name="category">' + CATS.map(function (c) {
            return '<option value="' + E(c) + '">' + E(c) + '</option>';
          }).join('') + '</select></div>' +
        '<div class="ak-field full"><label for="akDesc">Açıklama</label>' +
          '<textarea class="ak-textarea" id="akDesc" name="description" rows="4" required placeholder="Sorunu ayrıntılı olarak yaz"></textarea></div>' +
        '<div class="ak-form-actions"><button type="button" class="ak-btn" data-ak-reset>Temizle</button>' +
          '<button type="submit" class="ak-btn primary" data-ak-submit>Talebi gönder</button></div>' +
      '</form></div>';
  }

  function filtered() {
    if (state.filter === 'all') return state.tickets;
    if (state.filter === 'active') return state.tickets.filter(function (t) { return ['open', 'in_progress', 'answered'].indexOf(status(t)) !== -1; });
    if (state.filter === 'closed') return state.tickets.filter(function (t) { return status(t) === 'closed'; });
    return state.tickets;
  }

  function ticketsHtml() {
    var head = '<div class="ak-card-head"><div><h3>Taleplerim</h3><p>Bir talebe dokunarak mesajlaşmayı aç.</p></div>' +
      U.badge(state.tickets.length + ' talep', 'muted') + '</div>' +
      U.tabs([['all', 'Tüm talepler'], ['active', 'Devam eden'], ['closed', 'Kapatılanlar']], state.filter);
    var rows = filtered();
    if (!rows.length) {
      return '<div class="ak-card">' + head + U.empty('Bu görünümde talep yok',
        state.filter === 'all' ? 'Yeni bir talep oluşturarak başlayabilirsin.' : 'Farklı bir sekmeyi dene veya yeni talep oluştur.', 'life-buoy') + '</div>';
    }
    return '<div class="ak-card">' + head + '<div class="ak-table-wrap"><table class="ak-table">' +
      '<thead><tr><th>Talep No</th><th>Konu</th><th>Kategori</th><th>Durum</th><th>Tarih</th><th></th></tr></thead><tbody>' +
      rows.map(function (t) {
        return '<tr data-ak-ticket="' + E(t.id) + '" style="cursor:pointer">' +
          '<td>' + E(t.ticket_no || '—') + '</td>' +
          '<td><b>' + E(t.subject) + '</b></td>' +
          '<td>' + E(t.category || '—') + '</td>' +
          '<td>' + statusBadge(status(t)) + '</td>' +
          '<td>' + E(U.fmtDate(t.created_at)) + '</td>' +
          '<td><button type="button" class="ak-btn sm" data-ak-detail="' + E(t.id) + '">Detay</button></td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }

  function viewHtml() {
    var err = state.error ? U.errorBox(state.error) + '<div class="ak-row" style="margin-bottom:14px"><button type="button" class="ak-btn sm" data-ak-retry>Tekrar dene</button></div>' : '';
    return '<div class="ak-module">' +
      U.head('Destek Merkezi', 'Sorunlarını ilet, yanıtlarını takip et.',
        '<button type="button" class="ak-btn sm" data-ak-refresh>Yenile</button>') +
      err + statsHtml() + '<div class="ak-stack">' + formHtml() + ticketsHtml() + '</div></div>';
  }

  /* ---------------- Talep detayı ---------------- */

  function showModal(t, msgs) {
    var closed = status(t) === 'closed';
    var thread = msgs.length ? msgs.map(function (m) {
      var admin = String(m.sender || '').toLowerCase() === 'admin';
      return '<div class="ak-ai-msg ' + (admin ? 'assistant' : 'user') + '">' +
        '<b style="display:block;font-size:.68rem;opacity:.75;margin-bottom:5px">' +
        E(admin ? 'Destek ekibi' : 'Sen') + ' · ' + E(U.fmtDateTime(m.created_at)) + '</b>' + E(m.body) + '</div>';
    }).join('') : U.empty('Henüz mesaj yok', 'Bu talep henüz mesaj içermiyor.', 'message-circle');

    var wrap = document.createElement('div');
    wrap.className = 'ak-modal-wrap';
    wrap.innerHTML = '<div class="ak-modal">' +
      '<div class="ak-modal-head"><h3>' + E(t.ticket_no || 'Talep') + ' · ' + E(t.subject) + '</h3>' +
        '<button type="button" class="ak-modal-x" data-x aria-label="Kapat">×</button></div>' +
      '<div class="ak-modal-body"><div class="ak-row" style="margin-bottom:12px">' + statusBadge(status(t)) +
        U.badge(t.category || 'Diğer', 'muted') + '<span class="ak-muted" style="font-size:.74rem">' + E(U.fmtDateTime(t.created_at)) + '</span></div>' +
        '<div class="ak-card" style="margin-bottom:14px"><h4>Açıklama</h4><div class="ak-ai-msg assistant">' + E(t.description) + '</div></div>' +
        '<h4>Mesajlar</h4><div class="ak-ai-thread" id="akSupportThread">' + thread + '</div>' +
        (closed ? '<p class="ak-muted" style="font-size:.8rem;margin-top:10px">Bu talep kapatıldı; yeni yanıt eklenemez.</p>' :
          '<div class="ak-field" style="margin-top:12px"><label for="akReply">Yanıtın</label>' +
          '<textarea class="ak-textarea" id="akReply" rows="3" placeholder="Yanıtını yaz…"></textarea></div>') +
      '</div><div class="ak-modal-foot"><button type="button" class="ak-btn" data-x>Kapat</button>' +
        (closed ? '' :
          '<button type="button" class="ak-btn danger" data-close-ticket>Talebi kapat</button>' +
          '<button type="button" class="ak-btn primary" data-reply>Yanıtı gönder</button>') +
      '</div></div>';
    document.body.appendChild(wrap);
    if (window.lucide) window.lucide.createIcons();

    wrap.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { wrap.remove(); }; });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });

    var reply = wrap.querySelector('[data-reply]');
    if (reply) reply.onclick = function () {
      var ta = wrap.querySelector('#akReply');
      var body = ta ? String(ta.value || '').trim() : '';
      if (!body) { U.toast('Yanıt boş olamaz', 'error'); return; }
      reply.disabled = true;
      D.create('support_messages', {
        ticket_id: t.id, user_id: D.uid(), sender: 'user',
        body: body.slice(0, 4000), created_at: new Date().toISOString()
      }).then(function () {
        U.toast('Yanıt gönderildi', 'success');
        wrap.remove();
        return openTicket(t.id);
      }).catch(function (err) {
        U.toast('Yanıt gönderilemedi: ' + apiError(err), 'error');
        reply.disabled = false;
      });
    };

    var close = wrap.querySelector('[data-close-ticket]');
    if (close) close.onclick = function () {
      U.confirm('“' + String(t.subject || '') + '” talebini kapatmak istediğinize emin misiniz?').then(function (ok) {
        if (!ok) return;
        close.disabled = true;
        return D.update('support_tickets', D.ownFilter('id=eq.' + encodeURIComponent(t.id)), {
          status: 'closed', closed_at: new Date().toISOString(), updated_at: new Date().toISOString()
        }).then(function () {
          wrap.remove();
          U.toast('Talep kapatıldı', 'success');
          return load();
        }).catch(function (err) {
          U.toast('Talep kapatılamadı: ' + apiError(err), 'error');
          close.disabled = false;
        });
      });
    };
  }

  function openTicket(id) {
    var t = state.tickets.filter(function (x) { return String(x.id) === String(id); })[0];
    if (!t) return Promise.resolve();
    return D.list('support_messages', 'select=*&ticket_id=eq.' + encodeURIComponent(t.id) + '&order=created_at.asc')
      .then(function (rows) { showModal(t, Array.isArray(rows) ? rows : []); })
      .catch(function (err) {
        U.toast('Mesajlar yüklenemedi: ' + apiError(err), 'error');
        showModal(t, []);
      });
  }

  /* ---------------- Yeni talep ---------------- */

  function createTicket(e) {
    e.preventDefault();
    var form = e.target;
    var subject = String(form.subject.value || '').trim();
    var category = String(form.category.value || 'Diğer');
    var description = String(form.description.value || '').trim();
    if (subject.length < 3) { U.toast('Konu en az 3 karakter olmalı', 'error'); return; }
    if (description.length < 10) { U.toast('Açıklama en az 10 karakter olmalı', 'error'); return; }
    var btn = form.querySelector('[data-ak-submit]'); if (btn) btn.disabled = true;
    D.rpc('new_ticket_no', {}).then(function (no) {
      no = normalizeTicketNo(no);
      if (!no) throw new Error('Talep numarası alınamadı.');
      var now = new Date().toISOString();
      return D.create('support_tickets', D.ownRow({
        ticket_no: no, subject: subject.slice(0, 120), category: category,
        description: description.slice(0, 4000), status: 'open', created_at: now, updated_at: now
      })).then(function (row) {
        return D.create('support_messages', {
          ticket_id: row.id, user_id: D.uid(), sender: 'user',
          body: description.slice(0, 4000), created_at: now
        }).then(function () { return row; }).catch(function (err) {
          U.toast('İlk mesaj kaydedilemedi: ' + apiError(err), 'error');
          return row;
        });
      });
    }).then(function () {
      U.toast('Talep oluşturuldu', 'success');
      form.reset();
      return load();
    }).catch(function (err) {
      U.toast('Talep oluşturulamadı: ' + apiError(err), 'error');
      var b = document.querySelector('[data-ak-submit]'); if (b) b.disabled = false;
    });
  }

  function bindView() {
    var root = document.getElementById('panelContent');
    if (!root) return;
    var form = root.querySelector('#akTicketForm');
    if (form) {
      form.onsubmit = createTicket;
      var reset = form.querySelector('[data-ak-reset]');
      if (reset) reset.onclick = function () { form.reset(); };
    }
    var refresh = root.querySelector('[data-ak-refresh]');
    if (refresh) refresh.onclick = function () {
      load().then(function () { if (!state.error) U.toast('Talepler güncellendi', 'success'); });
    };
    var retry = root.querySelector('[data-ak-retry]');
    if (retry) retry.onclick = function () { load(); };
    root.querySelectorAll('[data-ak-tab]').forEach(function (b) {
      b.onclick = function () { state.filter = b.getAttribute('data-ak-tab'); draw(); };
    });
    root.addEventListener('click', function (e) {
      var detail = e.target.closest && e.target.closest('[data-ak-detail]');
      if (detail) { e.stopPropagation(); openTicket(detail.getAttribute('data-ak-detail')); return; }
      var row = e.target.closest && e.target.closest('[data-ak-ticket]');
      if (row) openTicket(row.getAttribute('data-ak-ticket'));
    });
  }

  function draw() {
    U.mount(viewHtml());
    bindView();
  }

  function load() {
    state.loading = true; state.error = '';
    U.mount(render());
    return D.list('support_tickets', D.ownFilter('select=*&order=created_at.desc')).then(function (rows) {
      state.tickets = Array.isArray(rows) ? rows : [];
      state.loading = false;
      draw();
    }).catch(function (err) {
      state.loading = false; state.error = apiError(err);
      draw();
    });
  }

  function bind() {
    return ready().then(function (ok) {
      if (!ok) throw new Error('Bu işlem için giriş yapmalısın.');
      return load();
    }).catch(function (err) {
      U.mount('<div class="ak-module">' + U.head('Destek Merkezi', 'Sorunlarını ilet, yanıtlarını takip et.') +
        U.errorBox(apiError(err)) + '<div class="ak-row"><button type="button" class="ak-btn sm" data-ak-bind-retry>Tekrar dene</button></div></div>');
      var b = document.querySelector('[data-ak-bind-retry]');
      if (b) b.onclick = function () { bind(); };
    });
  }

  window.AKKPages.support = { render: render, bind: bind };
})();
