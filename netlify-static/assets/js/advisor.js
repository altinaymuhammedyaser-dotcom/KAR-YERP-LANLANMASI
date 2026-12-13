/* AI Kariyer Danışmanı — gerçek Workers AI uç noktası (AKKData.coach) üzerinden çalışır.
   Kariyer verileri yalnızca user_preferences.share_data_with_ai === true ise bağlama eklenir.
   AI hiçbir zaman taklit edilmez: servis hatası gerçek hata metniyle gösterilir. */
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
  function safeUrl(u) {
    u = String(u || '').trim();
    return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : '';
  }
  /* Güvenli mini Markdown: önce kaçış, sonra yalnız izinli biçimler. */
  function mdLite(text) {
    var h = E(text);
    h = h.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, function (_, label, url) {
      var s = safeUrl(url);
      return s ? '<a href="' + s + '" target="_blank" rel="noopener noreferrer">' + label + '</a>' : label;
    });
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
    h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    h = h.replace(/^#{1,3}\s+(.+)$/gm, '<b>$1</b>');
    h = h.replace(/^\s*[-*•]\s+/gm, '• ');
    return h;
  }
  /* Oturum sb-auth.js tarafından biraz sonra hazır olabiliyor; kısa bir bekleme. */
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

  var CHIPS = [
    ['kariyer hedefi', 'Kariyer hedefimi nasıl belirleyebilirim?'],
    ['meslek bilgisi', 'İlgilendiğim meslek hakkında bana bilgi verir misin?'],
    ['eğitim önerisi', 'Hedefime uygun eğitim önerileri verir misin?'],
    ['beceri geliştirme', 'Geliştirmem gereken becerileri önerir misin?'],
    ['CV geri bildirimi', 'CV’m için geri bildirim verir misin?'],
    ['portfolyo önerisi', 'Portfolyom için proje önerileri verir misin?'],
    ['mülakat hazırlığı', 'Mülakata nasıl hazırlanırım?'],
    ['kariyer planlaması', 'Kariyer planımı birlikte oluşturalım.']
  ];

  var state = {
    prefs: null, prefsError: '', share: false, context: {},
    history: [], error: '', busy: false, pending: '', localOpen: false
  };

  /* ---------------- Veri toplama ---------------- */

  function loadPrefs() {
    return D.list('user_preferences', D.ownFilter('select=*')).then(function (rows) {
      state.prefs = (rows && rows[0]) || null;
      state.share = !!(state.prefs && state.prefs.share_data_with_ai === true);
      state.prefsError = '';
    }).catch(function (err) {
      state.prefs = null;
      state.share = false;
      state.prefsError = apiError(err);
    });
  }

  /* Sohbet geçmişi Supabase advisor_messages'ta kalıcıdır (kullanıcı + site RLS). */
  function loadHistory() {
    return D.list('advisor_messages', D.ownFilter('select=role,content,created_at&order=created_at.asc&limit=100'))
      .then(function (rows) {
        if (Array.isArray(rows)) {
          state.history = rows.map(function (r) { return { role: r.role === 'assistant' ? 'assistant' : 'user', content: r.content }; });
        }
      }).catch(function () { /* geçmiş yüklenemezse boş devam */ });
  }
  function saveMessage(role, content) {
    content = String(content || '').slice(0, role === 'assistant' ? 5000 : 2000);
    if (!content) return Promise.resolve();
    return D.create('advisor_messages', D.ownRow({ role: role, content: content }))
      .catch(function () { /* kayıt hatası sohbeti engellemez */ });
  }
  function clearHistory() {
    return D.remove('advisor_messages', D.ownFilter('')).catch(function () {});
  }

  function buildContext() {    var ctx = { shared: true };
    try {
      var MD = window.MemberData || {};
      var m = MD.current ? MD.current() : null;
      var cv = (MD.currentCV ? MD.currentCV() : null) || (m && m.cv) || {};
      var tests = (m && m.tests) || {};
      ctx.education = String(cv.edu || '').slice(0, 100);
      ctx.interests = String(cv.interest || '').slice(0, 200);
      ctx.skills = String(cv.skills || '').slice(0, 300);
      ctx.goal = String(cv.summary || cv.bio || '').slice(0, 250);
      ctx.testScores = Object.keys(tests).slice(0, 8).map(function (k) {
        var a = tests[k], last = a && a[a.length - 1];
        return last && typeof last.score === 'number' ? { test: k, score: last.score } : null;
      }).filter(Boolean);
    } catch (e) {}

    var specs = [
      ['user_course_progress', 'courses', function (r) {
        return { name: String(r.title || r.course_title || r.name || '').slice(0, 120), status: String(r.status || ''), date: String(r.completed_at || r.created_at || '') };
      }],
      ['career_tasks', 'tasks', function (r) {
        return { name: String(r.title || r.name || '').slice(0, 120), status: String(r.status || ''), date: String(r.due_date || r.created_at || '') };
      }],
      ['user_achievements', 'achievements', function (r) {
        return { name: String(r.title || r.name || '').slice(0, 120), date: String(r.earned_at || r.achieved_at || r.created_at || '') };
      }],
      ['portfolios', 'portfolios', function (r) {
        return { name: String(r.title || r.name || '').slice(0, 120) };
      }],
      ['portfolio_projects', 'projects', function (r) {
        return { name: String(r.title || r.name || '').slice(0, 120) };
      }]
    ];

    return Promise.all(specs.map(function (s) {
      return D.list(s[0], D.ownFilter('select=*')).catch(function () { return []; });
    })).then(function (results) {
      results.forEach(function (rows, i) {
        var arr = Array.isArray(rows) ? rows : [];
        ctx[specs[i][1]] = arr.slice(0, 8).map(specs[i][2]);
        ctx[specs[i][1] + 'Count'] = arr.length;
      });
      state.context = ctx;
    }).catch(function () { state.context = ctx; });
  }

  /* AI hatası durumunda gösterilen, gerçek veriden hesaplanan YEREL öneri (AI değildir). */
  function localAdvice() {
    var lines = [], MD = window.MemberData || {};
    var cv = (MD.currentCV ? MD.currentCV() : null) || {};
    var skills = String(cv.skills || '').split(',').map(function (s) { return String(s).trim(); }).filter(Boolean).slice(0, 6);
    var m = MD.current ? MD.current() : null, tests = (m && m.tests) || {};
    var scores = Object.keys(tests).map(function (k) {
      var a = tests[k], last = a && a[a.length - 1];
      return last && typeof last.score === 'number' ? k + ': %' + last.score : null;
    }).filter(Boolean).slice(0, 5);
    if (skills.length) lines.push('Kayıtlı becerilerin (' + skills.join(', ') + ') için CV’nde birer somut örnek ekle.');
    if (scores.length) lines.push('Test skorların: ' + scores.join(', ') + '. En düşük skorlu alan için haftada kısa bir pratik planı oluştur.');
    if (state.context && state.context.coursesCount) lines.push('Tamamlanmış ' + state.context.coursesCount + ' kursun var; bunları CV’nde “Eğitim” başlığı altında somut çıktılarıyla yaz.');
    if (state.context && state.context.tasksCount) lines.push('Kariyer görevlerinde ' + state.context.tasksCount + ' kayıt var; henüz tamamlanmayanları bu haftaya dağıt.');
    if (!lines.length) lines.push('Henüz kayıtlı CV/test verin yok. Önce profilini ve kariyer testini tamamlarsan öneriler daha somut olur.');
    return lines.join('\n');
  }

  /* ---------------- Görünüm ---------------- */

  function render() {
    return '<div class="ak-module">' +
      U.head('AI Kariyer Danışmanı', 'Gerçek AI servisiyle kariyer sorularında rehberlik.', '<span class="ak-badge">Yükleniyor</span>') +
      U.skeleton(2) + '</div>';
  }

  function threadHtml() {
    if (!state.history.length) {
      return U.empty('Henüz mesaj yok', 'Bir soru yaz ya da hazır konulardan birini seç; danışman CV’n, testlerin ve hedeflerinle birlikte düşünsün.', 'sparkles');
    }
    var h = state.history.map(function (m, i) {
      var isUser = m.role === 'user';
      return '<div class="ak-ai-msg ' + (isUser ? 'user' : 'assistant') + '">' +
        '<div class="ak-msg-head"><b>' + E(isUser ? 'Sen' : 'AI danışman') + '</b>' +
        (isUser ? '' : '<button type="button" class="ak-copy" data-ak-copy="' + i + '" aria-label="Yanıtı kopyala">Kopyala</button>') +
        '</div>' +
        (isUser ? E(m.content) : mdLite(m.content)) + '</div>';
    }).join('') + followUpsHtml();
    return h;
  }
  var FOLLOW_UPS = ['İlk 30 gün için somut bir plan yap', 'CV’m için geri bildirim ver', 'Mülakat soruları hazırla'];
  function followUpsHtml() {
    var last = state.history[state.history.length - 1];
    if (!last || last.role !== 'assistant') return '';
    return '<div class="ak-chips" style="margin-top:4px">' + FOLLOW_UPS.map(function (t) {
      return '<button type="button" class="ak-chip" data-ak-follow="' + E(t) + '">' + E(t) + '</button>';
    }).join('') + '</div>';
  }

  function errorHtml() {
    if (!state.error) return '';
    return U.errorBox(state.error) +
      '<div class="ak-row" style="margin-bottom:12px">' +
        '<button type="button" class="ak-btn sm" data-ak-retry>Tekrar dene</button>' +
        '<button type="button" class="ak-btn sm ghost" data-ak-local>' + (state.localOpen ? 'Kurallı öneriyi gizle' : 'Kurallı öneri göster') + '</button>' +
      '</div>' +
      (state.localOpen ?
        '<div class="ak-card" style="margin-bottom:14px"><h4>Kurallı öneri · yerel hesaplama, AI değildir</h4>' +
        '<div class="ak-ai-msg assistant">' + E(localAdvice()) + '</div></div>' : '');
  }

  function viewHtml() {
    var perm;
    if (state.share) {
      perm = '<div class="ak-card"><div class="ak-card-head"><div><h3>Kariyer verisi paylaşımı</h3>' +
        '<p>Gerçek CV, test, kurs, görev, başarı ve portfolyo verilerin danışmana bağlam olarak gönderiliyor.</p></div>' +
        U.badge('Açık', 'success') + '</div>' +
        '<div class="ak-row"><span class="ak-badge ak-badge-muted">Kaynak: CV · testler · kurslar · görevler · başarılar · portfolyo</span>' +
        '<button type="button" class="ak-btn sm" data-ak-share-off>Paylaşımı kapat</button></div></div>';
    } else {
      perm = '<div class="ak-card"><div class="ak-card-head"><div><h3>Veri paylaşımı kapalı</h3>' +
        '<p>Kariyer verilerin AI’a gönderilmez; yanıtlar genel bilgiye dayanır.</p></div>' + U.badge('Kapalı', 'muted') + '</div>' +
        (state.prefsError ? U.errorBox('Tercihler okunamadı: ' + state.prefsError + ' · kapalı varsayıldı.') : '') +
        '<label class="ak-check"><input type="checkbox" data-ak-share-check><span>Kariyer verilerimi danışmanla paylaş</span></label></div>';
    }

    var statusBadge = state.share
      ? U.badge('Gerçek kariyer verilerin kullanılıyor', 'success')
      : U.badge('Veri paylaşımı kapalı — yanıtlar genel bilgiye dayanır', 'warn');
    var contextLine = '';
    if (state.share) {
      var c = state.context || {}, bits = [];
      if (c.education || c.skills || c.goal) bits.push('CV');
      if (c.testScores && c.testScores.length) bits.push(c.testScores.length + ' test');
      if (c.coursesCount) bits.push(c.coursesCount + ' kurs');
      if (c.tasksCount) bits.push(c.tasksCount + ' görev');
      if (c.achievementsCount) bits.push(c.achievementsCount + ' başarı');
      if (c.portfoliosCount || c.projectsCount) bits.push('portfolyo');
      if (bits.length) contextLine = '<p class="ak-muted" style="font-size:.74rem;margin:-4px 0 10px">AI’a gönderilen bağlam: ' + E(bits.join(' · ')) + '</p>';
    }

    var chat = '<div class="ak-card"><div class="ak-card-head"><div><h3>Sohbet</h3>' +
      '<p>Sorunu yaz veya hazır konulardan birine dokun.</p></div>' +
      '<div class="ak-row">' + statusBadge + '<button type="button" class="ak-btn sm ghost" data-ak-clear>Sohbeti temizle</button></div></div>' +
      '<div class="ak-chips" style="margin-bottom:12px">' + CHIPS.map(function (c) {
        return '<button type="button" class="ak-chip" data-ak-chip="' + E(c[0]) + '">' + E(c[0]) + '</button>';
      }).join('') + '</div>' + contextLine +
      '<div id="akAdvisorError">' + errorHtml() + '</div>' +
      '<div class="ak-ai-thread" id="akAdvisorThread" aria-live="polite">' + threadHtml() + '</div>' +
      '<div style="margin-top:12px"><textarea class="ak-textarea" id="akAdvisorInput" rows="2" maxlength="2000" aria-label="Kariyer sorun" placeholder="Kariyerinle ilgili bir soru sor…"></textarea></div>' +
      '<div class="ak-card-foot"><button type="button" class="ak-btn primary" data-ak-send>Gönder</button>' +
      '<span class="ak-muted" style="font-size:.74rem">Enter gönderir · Shift+Enter yeni satır · Yanıtlar gerçek AI servisinden gelir.</span></div></div>';

    return '<div class="ak-module">' +
      U.head('AI Kariyer Danışmanı', 'Gerçek AI servisiyle kariyer sorularında rehberlik.',
        '<span class="ak-badge ' + (state.share ? 'ak-badge-success' : 'ak-badge-warn') + '">' + (state.share ? 'Veri paylaşımı açık' : 'Veri paylaşımı kapalı') + '</span>') +
      '<div class="ak-stack">' + perm + chat + '</div></div>';
  }

  /* ---------------- Olaylar ---------------- */

  function scrollThread() {
    var th = document.getElementById('akAdvisorThread');
    if (th) th.scrollTop = th.scrollHeight;
  }
  function renderThread() {
    var th = document.getElementById('akAdvisorThread');
    if (th) { th.innerHTML = threadHtml(); bindThread(); scrollThread(); }
  }
  function bindThread() {
    var root = document.getElementById('panelContent');
    if (!root) return;
    root.querySelectorAll('[data-ak-copy]').forEach(function (b) {
      b.onclick = function () {
        var m = state.history[+b.getAttribute('data-ak-copy')];
        if (!m) return;
        var text = String(m.content || '');
        function done() { b.textContent = 'Kopyalandı ✓'; setTimeout(function () { b.textContent = 'Kopyala'; }, 1500); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () { U.toast('Kopyalanamadı.', 'error'); });
        } else {
          var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
          ta.select(); try { document.execCommand('copy'); done(); } catch (e) { U.toast('Kopyalanamadı.', 'error'); }
          ta.remove();
        }
      };
    });
    root.querySelectorAll('[data-ak-follow]').forEach(function (b) {
      b.onclick = function () { send(b.getAttribute('data-ak-follow')); };
    });
  }
  function refreshError() {
    var box = document.getElementById('akAdvisorError');
    if (box) { box.innerHTML = errorHtml(); bindError(); }
  }
  function bindError() {
    var root = document.getElementById('panelContent');
    if (!root) return;
    var retry = root.querySelector('[data-ak-retry]');
    if (retry) retry.onclick = function () { if (state.pending) send(state.pending, true); };
    var local = root.querySelector('[data-ak-local]');
    if (local) local.onclick = function () { state.localOpen = !state.localOpen; refreshError(); };
  }
  function setBusy(on) {
    var b = document.querySelector('[data-ak-send]');
    if (b) b.disabled = on;
    document.querySelectorAll('[data-ak-chip]').forEach(function (c) { c.disabled = on; });
    var inp = document.getElementById('akAdvisorInput');
    if (inp) inp.placeholder = on ? 'AI yanıt hazırlıyor…' : 'Kariyerinle ilgili bir soru sor…';
  }
  function showTyping() {
    var th = document.getElementById('akAdvisorThread');
    if (!th) return;
    var el = document.createElement('div');
    el.className = 'ak-ai-msg assistant';
    el.id = 'akAdvisorTyping';
    el.textContent = 'AI yanıt hazırlıyor…';
    if (th.querySelector('#akAdvisorTyping')) th.querySelector('#akAdvisorTyping').remove();
    th.appendChild(el);
    scrollThread();
  }
  function removeTyping() {
    var t = document.getElementById('akAdvisorTyping');
    if (t) t.remove();
  }

  function send(text, isRetry) {
    text = String(text || '').trim();
    if (!text || state.busy) return;
    state.error = ''; state.localOpen = false; refreshError();
    if (!isRetry) {
      state.history.push({ role: 'user', content: text.slice(0, 2000) });
      state.pending = text;
      saveMessage('user', text.slice(0, 2000));
    }
    renderThread();
    var inp = document.getElementById('akAdvisorInput');
    if (inp) inp.value = '';
    state.busy = true; setBusy(true); showTyping();

    var hist = state.history.slice(0, -1).slice(-12).map(function (m) {
      return { role: m.role, content: String(m.content || '').slice(0, 1500) };
    });
    D.coach(text.slice(0, 900), hist, state.context || {}).then(function (res) {
      var reply;
      if (res && res.ok === false) throw new Error(String(res.error || res.message || 'AI yanıtı alınamadı.'));
      reply = (res && (res.reply || res.text || res.message || res.answer)) || '';
      if (!String(reply).trim()) throw new Error('AI servisinden boş yanıt döndü.');
      state.history.push({ role: 'assistant', content: String(reply).slice(0, 5000) });
      saveMessage('assistant', String(reply).slice(0, 5000));
      state.error = '';
    }).catch(function (err) {
      state.error = 'AI yanıtı alınamadı: ' + apiError(err);
    }).then(function () {
      removeTyping();
      state.busy = false;
      setBusy(false);
      renderThread();
      refreshError();
    });
  }

  function setShare(next) {
    var now = new Date().toISOString();
    var task = state.prefs
      ? D.update('user_preferences', D.ownFilter(), { share_data_with_ai: next, updated_at: now })
      : D.create('user_preferences', D.ownRow({
          profile_privacy: 'private', portfolio_visibility: 'private', email_notifications: {},
          share_data_with_ai: next, security: {}, updated_at: now
        }));
    task.then(function (row) {
      state.prefs = row || Object.assign({}, state.prefs || {}, { share_data_with_ai: next });
      state.share = next;
      state.prefsError = '';
      U.toast(next ? 'Veri paylaşımı açıldı' : 'Veri paylaşımı kapatıldı', 'success');
      if (!next) { state.context = {}; return null; }
      return buildContext();
    }).then(function () {
      draw();
    }).catch(function (err) {
      U.toast('Tercih kaydedilemedi: ' + apiError(err), 'error');
      draw();
    });
  }

  function bindView() {
    var root = document.getElementById('panelContent');
    if (!root) return;
    bindThread();
    root.querySelectorAll('[data-ak-chip]').forEach(function (b) {
      b.onclick = function () {
        var label = b.getAttribute('data-ak-chip'), text = label;
        CHIPS.forEach(function (c) { if (c[0] === label) text = c[1]; });
        send(text);
      };
    });
    var sendBtn = root.querySelector('[data-ak-send]');
    if (sendBtn) sendBtn.onclick = function () {
      var inp = document.getElementById('akAdvisorInput');
      var v = inp ? inp.value : '';
      if (inp) inp.value = '';
      send(v);
    };
    var inp = document.getElementById('akAdvisorInput');
    if (inp) inp.onkeydown = function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(inp.value); }
    };
    var clear = root.querySelector('[data-ak-clear]');
    if (clear) clear.onclick = function () {
      U.confirm('Sohbet geçmişini temizlemek istediğinizden emin misiniz?').then(function (ok) {
        if (!ok) return;
        state.history = []; state.pending = ''; state.error = ''; state.localOpen = false;
        renderThread(); refreshError();
        U.toast('Sohbet temizlendi', 'success');
        clearHistory();
      });
    };
    var chk = root.querySelector('[data-ak-share-check]');
    if (chk) chk.onchange = function () { if (chk.checked) setShare(true); };
    var off = root.querySelector('[data-ak-share-off]');
    if (off) off.onclick = function () { setShare(false); };
    bindError();
    scrollThread();
  }

  function draw() {
    U.mount(viewHtml());
    bindView();
  }

  function bind() {
    return ready().then(function (ok) {
      if (!ok) throw new Error('Bu işlem için giriş yapmalısın.');
      return loadPrefs();
    }).then(function () {
      return loadHistory();
    }).then(function () {
      if (!state.share) { state.context = {}; return null; }
      return buildContext();
    }).then(function () {
      draw();
    }).catch(function (err) {
      U.mount('<div class="ak-module">' + U.head('AI Kariyer Danışmanı', 'Gerçek AI servisiyle kariyer sorularında rehberlik.') +
        U.errorBox(apiError(err)) + '<div class="ak-row"><button type="button" class="ak-btn sm" data-ak-bind-retry>Tekrar dene</button></div></div>');
      var b = document.querySelector('[data-ak-bind-retry]');
      if (b) b.onclick = function () { bind(); };
    });
  }

  window.AKKPages.advisor = { render: render, bind: bind };
})();
