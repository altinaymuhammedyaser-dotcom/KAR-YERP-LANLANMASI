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
    /* Yükselen yol: kendini çizen çizgi + sırayla parlayan noktalar */
    '#akIntro .aki-path{position:absolute;inset:0;width:100%;height:100%;opacity:.9}' +
    '#akIntro .aki-path .trail{fill:none;stroke:rgba(94,227,216,.38);stroke-width:1.6;stroke-dasharray:1200;stroke-dashoffset:1200;animation:akiDraw 1.6s .25s cubic-bezier(.4,.1,.4,1) forwards}' +
    '#akIntro .aki-path .node{fill:#5FE3D8;opacity:0;animation:akiNode .5s ease forwards}' +
    '#akIntro .aki-path .node:nth-of-type(2){animation-delay:.45s}#akIntro .aki-path .node:nth-of-type(3){animation-delay:.7s}' +
    '#akIntro .aki-path .node:nth-of-type(4){animation-delay:.95s}#akIntro .aki-path .node:nth-of-type(5){animation-delay:1.2s}' +
    '#akIntro .aki-inner{position:relative;text-align:center;transition:opacity .45s ease,transform .45s ease}' +
    '#akIntro.aki-out{opacity:0;transition:opacity .5s ease}' +
    '#akIntro.aki-out .aki-inner{opacity:0;transform:translateY(-12px)}' +
    '#akIntro .aki-badge{position:relative;width:88px;height:88px;margin:0 auto 22px;border-radius:26px;display:grid;place-items:center;overflow:hidden;' +
      'background:linear-gradient(135deg,#5FE3D8,#16B8B0);box-shadow:0 26px 60px -14px rgba(22,184,176,.75),0 0 0 1px rgba(255,255,255,.14) inset;' +
      'animation:akiBadge .65s cubic-bezier(.2,.8,.2,1) both}' +
    '#akIntro .aki-badge:after{content:"";position:absolute;top:-20%;bottom:-20%;width:36%;left:-60%;transform:skewX(-18deg);' +
      'background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:akiShine 1.1s .55s ease forwards}' +
    '#akIntro .aki-badge svg.aki-compass{width:46px;height:46px;stroke:#052A2B;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round;position:relative;z-index:1}' +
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
    '@keyframes akiGlow{from{opacity:0;transform:scale(.82)}to{opacity:1;transform:scale(1.05)}}' +
    '@keyframes akiDraw{to{stroke-dashoffset:0}}' +
    '@keyframes akiNode{from{opacity:0;r:2}to{opacity:.9;r:4.2}}' +
    '@keyframes akiShine{to{left:130%}}';
  document.head.appendChild(style);

  var intro = document.createElement('div');
  intro.id = 'akIntro';
  intro.setAttribute('aria-hidden', 'true');
  intro.innerHTML = '<span class="aki-glow"></span>' +
    '<svg class="aki-path" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<path class="trail" d="M 90 610 C 260 585, 330 505, 455 470 S 700 395, 815 315 S 1010 215, 1105 130"></path>' +
    '<circle class="node" cx="90" cy="610" r="4"></circle><circle class="node" cx="455" cy="470" r="4"></circle>' +
    '<circle class="node" cx="815" cy="315" r="4"></circle><circle class="node" cx="1105" cy="130" r="4"></circle></svg>' +
    '<div class="aki-inner">' +
    '<div class="aki-badge"><span class="aki-ring"></span>' +
    '<svg class="aki-compass" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle>' +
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
  setTimeout(close, 2050);
})();
