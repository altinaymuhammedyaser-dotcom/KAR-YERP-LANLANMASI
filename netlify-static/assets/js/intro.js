/* Akıllı Kariyer - giriş introsu: oturumda bir kez, kısa ve atlanabilir. */
(function () {
  try {
    if (sessionStorage.getItem('akk_intro_v1')) return;
    sessionStorage.setItem('akk_intro_v1', '1');
  } catch (e) { return; }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var style = document.createElement('style');
  style.textContent =
    '#akIntro{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:radial-gradient(900px 500px at 50% 40%,#0d2b4e 0%,#07182c 55%,#050b16 100%);color:#fff;font-family:"Plus Jakarta Sans",Arial,sans-serif;overflow:hidden}' +
    '#akIntro .aki-glow{position:absolute;width:640px;height:640px;border-radius:50%;background:radial-gradient(circle,rgba(22,184,176,.28),transparent 65%);filter:blur(4px);animation:akiGlow 1.9s ease forwards}' +
    '#akIntro .aki-inner{position:relative;text-align:center;animation:akiIn .6s cubic-bezier(.2,.8,.2,1) both}' +
    '#akIntro .aki-mark{width:84px;height:84px;margin:0 auto 18px;border-radius:24px;display:grid;place-items:center;font-size:38px;color:#052A2B;background:linear-gradient(135deg,#5FE3D8,#16B8B0);box-shadow:0 24px 60px -12px rgba(22,184,176,.7);animation:akiMark .7s cubic-bezier(.2,.8,.2,1) both}' +
    '#akIntro h2{margin:0;font-size:clamp(1.6rem,4vw,2.4rem);letter-spacing:-.02em}' +
    '#akIntro p{margin:10px 0 0;color:#7EF0E6;font-size:.72rem;font-weight:800;letter-spacing:.34em}' +
    '#akIntro .aki-line{width:64px;height:3px;margin:18px auto 0;border-radius:99px;background:linear-gradient(90deg,#16B8B0,#5FE3D8);transform-origin:left;animation:akiLine .8s .25s cubic-bezier(.2,.8,.2,1) both}' +
    '#akIntro.aki-out{opacity:0;transition:opacity .5s ease}' +
    '@keyframes akiIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
    '@keyframes akiMark{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}' +
    '@keyframes akiLine{from{transform:scaleX(0)}to{transform:scaleX(1)}}' +
    '@keyframes akiGlow{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:scale(1.05)}}';
  document.head.appendChild(style);

  var intro = document.createElement('div');
  intro.id = 'akIntro';
  intro.setAttribute('aria-hidden', 'true');
  intro.innerHTML = '<span class="aki-glow"></span><div class="aki-inner"><div class="aki-mark">&#10022;</div><h2>Akıllı Kariyer</h2><p>GELECEĞİNİ KEŞFET</p><div class="aki-line"></div></div>';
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
  setTimeout(close, 1750);
})();
