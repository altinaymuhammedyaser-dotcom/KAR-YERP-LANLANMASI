/* Akıllı Kariyer - giriş introsu: oturumda bir kez, kısa ve atlanabilir. */
(function () {
  try {
    if (sessionStorage.getItem('akk_intro_v1')) return;
    sessionStorage.setItem('akk_intro_v1', '1');
  } catch (e) { return; }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var style = document.createElement('style');
  style.textContent =
    '#akIntro{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;overflow:hidden;color:#fff;font-family:"Plus Jakarta Sans",Arial,sans-serif;' +
      'background:radial-gradient(900px 520px at 50% 42%,#0d2b4e 0%,#07182c 55%,#050b16 100%)}' +
    '#akIntro:before{content:"";position:absolute;inset:0;opacity:.5;' +
      'background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:56px 56px}' +
    '#akIntro .aki-glow{position:absolute;width:680px;height:680px;border-radius:50%;background:radial-gradient(circle,rgba(22,184,176,.30),transparent 65%);filter:blur(6px);animation:akiGlow 2.4s ease forwards}' +
    '#akIntro .aki-inner{position:relative;text-align:center;transition:opacity .45s ease,transform .45s ease}' +
    '#akIntro.aki-out{opacity:0;transition:opacity .5s ease}' +
    '#akIntro.aki-out .aki-inner{opacity:0;transform:translateY(-12px)}' +
    '#akIntro .aki-badge{position:relative;width:88px;height:88px;margin:0 auto 22px;border-radius:26px;display:grid;place-items:center;' +
      'background:linear-gradient(135deg,#5FE3D8,#16B8B0);box-shadow:0 26px 60px -14px rgba(22,184,176,.75),0 0 0 1px rgba(255,255,255,.14) inset;' +
      'animation:akiBadge .65s cubic-bezier(.2,.8,.2,1) both}' +
    '#akIntro .aki-badge svg{width:46px;height:46px;stroke:#052A2B;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}' +
    '#akIntro .aki-needle{fill:#052A2B;stroke:none;transform-origin:12px 12px;animation:akiNeedle 1.15s .12s cubic-bezier(.3,.7,.25,1) both}' +
    '#akIntro .aki-ring{position:absolute;inset:-16px;border:1px solid rgba(94,227,216,.45);border-radius:36px;opacity:0;animation:akiRing .95s .35s ease-out both}' +
    '#akIntro .aki-name{overflow:hidden}' +
    '#akIntro h2{margin:0;font-size:clamp(1.7rem,4vw,2.5rem);letter-spacing:-.02em;animation:akiName .7s .2s cubic-bezier(.2,.8,.2,1) both}' +
    '#akIntro p{margin:12px 0 0;color:#7EF0E6;font-size:.72rem;font-weight:800;letter-spacing:.34em;animation:akiTag .85s .42s cubic-bezier(.2,.8,.2,1) both}' +
    '#akIntro .aki-line{width:64px;height:3px;margin:20px auto 0;border-radius:99px;background:linear-gradient(90deg,#16B8B0,#5FE3D8);transform-origin:center;animation:akiLine .8s .58s cubic-bezier(.2,.8,.2,1) both}' +
    '@keyframes akiBadge{from{opacity:0;transform:scale(.72)}to{opacity:1;transform:none}}' +
    '@keyframes akiNeedle{from{transform:rotate(-150deg)}to{transform:rotate(0)}}' +
    '@keyframes akiRing{0%{opacity:.75;transform:scale(.86)}100%{opacity:0;transform:scale(1.22)}}' +
    '@keyframes akiName{from{opacity:0;transform:translateY(105%)}to{opacity:1;transform:none}}' +
    '@keyframes akiTag{from{opacity:0;letter-spacing:.1em}to{opacity:1;letter-spacing:.34em}}' +
    '@keyframes akiLine{from{transform:scaleX(0)}to{transform:scaleX(1)}}' +
    '@keyframes akiGlow{from{opacity:0;transform:scale(.82)}to{opacity:1;transform:scale(1.05)}}';
  document.head.appendChild(style);

  var intro = document.createElement('div');
  intro.id = 'akIntro';
  intro.setAttribute('aria-hidden', 'true');
  intro.innerHTML = '<span class="aki-glow"></span><div class="aki-inner">' +
    '<div class="aki-badge"><span class="aki-ring"></span>' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle>' +
    '<polygon class="aki-needle" points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg></div>' +
    '<div class="aki-name"><h2>Akıllı Kariyer</h2></div>' +
    '<p>GELECEĞİNİ KEŞFET</p><div class="aki-line"></div></div>';
  document.documentElement.appendChild(intro);

  var done = false;
  function close() {
    if (done) return;
    done = true;
    intro.classList.add('aki-out');
    setTimeout(function () { if (intro.parentNode) intro.parentNode.removeChild(intro); }, 520);
  }
  intro.addEventListener('pointerdown', close);
  document.addEventListener('keydown', close);
  setTimeout(close, 1850);
})();
