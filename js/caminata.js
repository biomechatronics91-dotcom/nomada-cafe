/* Nómada Café · Caminata por la finca
   Recorrido en primera persona: avanzas por la finca con fotos y videos reales,
   movimiento de cámara al caminar, neblina, luz y sonido ambiente.
   Se abre con cualquier botón que tenga data-walk="completa" | "cafetal" | "beneficio". */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOBILE = matchMedia('(max-width:760px)').matches;
  var CON_M = ['beneficio', 'catacion-2', 'cereza-rama', 'cosecha-manos', 'fermentacion', 'ia-finca-amanecer', 'secado-camas', 'tueste'];
  function img(n) { return 'media/' + n + (MOBILE && CON_M.indexOf(n) > -1 ? '-m' : '') + '.webp'; }
  function vid(n) { return 'media/' + n + (MOBILE ? '-m' : '') + '.mp4'; }

  /* Paradas. f = hacia dónde está el camino (punto al que avanza la cámara, en %).
     amb: 'monte' (viento y aves), 'cafetal' (aves y hojas), 'adentro' (tostador). */
  var S = {
    amanecer: { i: 'ia-finca-amanecer', f: [52, 58], k: 'Amanece en la sierra', d: 'Llegas a la finca con la primera luz. Abajo, la neblina todavía cubre el valle.', amb: 'monte', fog: 1, sun: 1 },
    niebla: { i: 'niebla', f: [50, 55], k: 'Entre la neblina', d: 'Subes por la vereda. La neblina de la mañana protege a los cafetos del sol fuerte.', amb: 'monte', fog: 2 },
    cafetal: { i: 'cafetal', f: [48, 52], k: 'El cafetal bajo sombra', d: 'Entras entre los cafetos. Inga y plátano dan sombra, el suelo está húmedo y se oyen las aves.', amb: 'cafetal', fog: 1, sun: 1 },
    rama: { i: 'cereza-rama', f: [42, 40], k: 'Cereza en su punto', d: 'Te acercas a una rama. Solo la cereza roja se corta; la verde espera a la siguiente pasada.', amb: 'cafetal' },
    macro: { i: 'cereza-macro', f: [50, 50], k: 'De cerca', d: 'Cada cereza guarda dos granos. Su dulzor depende de cuánto tiempo maduró en la montaña.', amb: 'cafetal' },
    cosechaV: { v: 'v-cosecha', i: 'cosecha-manos', f: [50, 48], k: 'La cosecha', d: 'Manos que eligen grano a grano. Se recorre el mismo cafetal tres veces por temporada.', amb: 'cafetal' },
    agricultor: { i: 'cosecha-agricultor', f: [50, 45], k: 'Con la familia', d: 'Caminas junto a quien cosecha. El canasto a la cintura deja libres las dos manos.', amb: 'cafetal', sun: 1 },
    canasta: { i: 'canasta', f: [50, 55], k: 'El canasto lleno', d: 'Al mediodía, la cosecha baja por la vereda rumbo al beneficio.', amb: 'cafetal' },
    punado: { i: 'cosecha-punado', f: [50, 50], k: 'Un puñado de cosecha', d: 'Así empieza cada bolsa: cereza roja, cortada a mano el mismo día.', amb: 'cafetal' },
    agricultora: { i: 'agricultora-cosecha', f: [50, 42], k: 'Quien lo cultiva', d: 'Detrás de tu taza hay una familia que cuida esta ladera todo el año.', amb: 'cafetal', sun: 1 },
    beneficio: { i: 'beneficio', f: [50, 56], k: 'El beneficio', d: 'Bajas al beneficio. Las cerezas se flotan y se despulpan el mismo día; la pulpa vuelve al cafetal.', amb: 'monte' },
    fermentacion: { i: 'fermentacion', f: [48, 58], k: 'Fermentación', d: 'Entre 24 y 36 horas en las pilas. Aquí aparece buena parte de la acidez y el dulzor.', amb: 'monte' },
    secado: { i: 'secado-camas', f: [50, 60], k: 'Camas de secado', d: 'Sales al sol. El grano descansa en camas elevadas y se mueve varias veces al día.', amb: 'monte', sun: 1 },
    cajas: { i: 'secado-cajas', f: [50, 55], k: 'Secado lento', d: 'Dos o tres semanas de sol de montaña, hasta llegar a 11 % de humedad.', amb: 'monte', sun: 1 },
    verde: { i: 'verde', f: [50, 50], k: 'Grano verde', d: 'Ya sin pergamino, el grano verde está listo para viajar al tostador.', amb: 'adentro' },
    tuesteV: { v: 'v-tueste', i: 'tueste', f: [50, 50], k: 'El tueste', d: 'Entras al tostador. Huele a pan y caramelo; cada origen tiene su punto exacto.', amb: 'adentro' },
    tambor: { i: 'tueste-tambor', f: [50, 50], k: 'El tambor', d: 'El grano gira y cambia de color minuto a minuto hasta que se enfría de golpe.', amb: 'adentro' },
    catacion: { i: 'catacion-2', f: [48, 52], k: 'La catación', d: 'Cada lote se prueba antes de salir. Si no llega a la taza que prometemos, no lleva nuestra etiqueta.', amb: 'adentro' },
    taza: { i: 'vertido', f: [50, 50], k: 'Tu taza', d: 'Y el viaje termina aquí, contigo. Ahora ya sabes de dónde viene.', amb: 'adentro' }
  };
  var RUTAS = {
    completa: { t: 'La finca completa', sub: 'De la montaña a tu taza', p: ['amanecer', 'niebla', 'cafetal', 'rama', 'cosechaV', 'agricultora', 'beneficio', 'secado', 'tuesteV', 'catacion', 'taza'] },
    cafetal: { t: 'Caminata por el cafetal', sub: 'Neblina, sombra y cosecha a mano', p: ['niebla', 'cafetal', 'macro', 'agricultor', 'cosechaV', 'canasta', 'punado', 'agricultora'] },
    beneficio: { t: 'Del beneficio a tu taza', sub: 'Agua, sol, fuego y prueba final', p: ['beneficio', 'fermentacion', 'secado', 'cajas', 'verde', 'tuesteV', 'tambor', 'catacion', 'taza'] }
  };
  var DUR = RM ? 9000 : 8200, TRANS = RM ? 900 : 1700;

  /* ---------- estructura ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.wk{position:fixed;inset:0;z-index:140;background:#000;color:#EFE8DC;visibility:hidden;opacity:0;transition:opacity .7s,visibility .7s;overflow:hidden;font-family:"Inter Tight",system-ui,sans-serif;touch-action:none;user-select:none}',
    '.wk.on{visibility:visible;opacity:1}',
    '.wk-l{position:absolute;inset:0;opacity:0;will-change:opacity}',
    '.wk-v{position:absolute;inset:-6%;will-change:transform}',
    '.wk-m{position:absolute;inset:0;background:#000 center/cover no-repeat;will-change:transform,filter}',
    '.wk-m video{width:100%;height:100%;object-fit:cover}',
    '.wk-fog{position:absolute;inset:-20%;pointer-events:none;opacity:0;transition:opacity 2s;background:radial-gradient(60% 40% at 30% 60%,rgba(230,226,218,.32),transparent 70%),radial-gradient(50% 35% at 75% 45%,rgba(230,226,218,.26),transparent 70%);animation:wkfog 26s linear infinite alternate}',
    '.wk-fog.b{animation-duration:38s;animation-direction:alternate-reverse;background:radial-gradient(70% 30% at 60% 75%,rgba(240,236,228,.28),transparent 70%),radial-gradient(40% 30% at 20% 35%,rgba(240,236,228,.2),transparent 70%)}',
    '@keyframes wkfog{from{transform:translate3d(-6%,2%,0) scale(1.05)}to{transform:translate3d(6%,-2%,0) scale(1.15)}}',
    '.wk-sun{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 2s;mix-blend-mode:screen;background:conic-gradient(from 200deg at 78% -10%,transparent 0deg,rgba(255,220,150,.16) 8deg,transparent 16deg,rgba(255,220,150,.10) 26deg,transparent 34deg,rgba(255,220,150,.14) 44deg,transparent 54deg);animation:wksun 9s ease-in-out infinite alternate}',
    '@keyframes wksun{from{opacity:.55}to{opacity:1}}',
    '.wk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 45%,transparent 45%,rgba(0,0,0,.55) 100%),linear-gradient(transparent 55%,rgba(0,0,0,.75))}',
    '.wk-bar{position:absolute;left:0;right:0;height:6vh;background:#000;pointer-events:none;transition:height 1.2s cubic-bezier(.16,1,.3,1)}.wk-bar.t{top:0}.wk-bar.b{bottom:0}',
    '@media(max-width:760px){.wk-bar{height:0}.wk-tt small{display:none}.wk-tt b{font-size:20px}}',
    '.wk-top{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:clamp(14px,3vw,26px) clamp(16px,4vw,48px);z-index:3}',
    '.wk-tt small{display:block;color:#C8A15A;font-size:12px;letter-spacing:.04em}.wk-tt b{font:400 clamp(20px,2.4vw,28px) "Instrument Serif",Georgia,serif}',
    '.wk-btns{display:flex;gap:8px}',
    '.wk button{font:inherit;color:inherit;cursor:pointer}',
    '.wk-i{width:46px;height:46px;border-radius:50%;border:1px solid rgba(239,232,220,.25);background:rgba(10,9,8,.45);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:grid;place-items:center;font-size:15px}',
    '.wk-i:hover{border-color:#C8A15A}.wk-i svg{width:18px;height:18px}',
    '.wk-cap{position:absolute;left:clamp(16px,5vw,64px);right:clamp(16px,5vw,64px);bottom:calc(6vh + clamp(70px,9vw,96px));z-index:3;max-width:640px;pointer-events:none}',
    '@media(max-width:760px){.wk-cap{bottom:110px}}',
    '.wk-cap p{margin:0}.wk-cap .n{color:#E6CB8E;font-size:13px;margin-bottom:8px}',
    '.wk-cap h3{font:400 clamp(38px,6vw,84px)/.95 "Instrument Serif",Georgia,serif;margin:0 0 12px;letter-spacing:-.02em;text-shadow:0 2px 30px rgba(0,0,0,.5)}',
    '.wk-cap .d{font-size:clamp(15px,1.4vw,18px);line-height:1.5;color:#E9E2D6;text-shadow:0 1px 14px rgba(0,0,0,.7);max-width:520px}',
    '.wk-cap>*{opacity:0;transform:translateY(16px);transition:opacity .9s cubic-bezier(.16,1,.3,1),transform .9s cubic-bezier(.16,1,.3,1)}',
    '.wk-cap.in>*{opacity:1;transform:none}.wk-cap.in h3{transition-delay:.12s}.wk-cap.in .d{transition-delay:.24s}',
    '.wk-bot{position:absolute;left:0;right:0;bottom:6vh;z-index:3;padding:0 clamp(16px,5vw,64px) clamp(16px,2.5vw,26px);display:flex;align-items:center;gap:16px}',
    '@media(max-width:760px){.wk-bot{bottom:0;padding-bottom:22px}}',
    '.wk-path{flex:1;position:relative;height:30px;display:flex;align-items:center}',
    '.wk-path:before{content:"";position:absolute;left:0;right:0;height:2px;background:rgba(239,232,220,.2)}',
    '.wk-fill{position:absolute;left:0;height:2px;background:#C8A15A;width:0}',
    '.wk-dots{position:absolute;inset:0;display:flex;justify-content:space-between;align-items:center}',
    '.wk-dots button{width:30px;height:30px;border:0;background:none;padding:0;display:grid;place-items:center}',
    '.wk-dots i{width:10px;height:10px;border-radius:50%;background:#0A0908;border:2px solid rgba(239,232,220,.5);transition:all .4s}',
    '.wk-dots button.done i{background:#C8A15A;border-color:#C8A15A}.wk-dots button.cur i{width:14px;height:14px;background:#E6CB8E;border-color:#E6CB8E;box-shadow:0 0 0 6px rgba(200,161,90,.25)}',
    '.wk-hint{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:3;font-size:13px;color:#EFE8DC;background:rgba(10,9,8,.55);padding:10px 16px;border-radius:999px;pointer-events:none;opacity:0;transition:opacity .8s}',
    '.wk-hint.on{opacity:1}',
    '.wk-end{position:absolute;inset:0;z-index:4;display:grid;place-items:center;text-align:center;padding:24px;background:rgba(10,9,8,.7);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .8s,visibility .8s}',
    '.wk-end.on{opacity:1;visibility:visible}',
    '.wk-end h3{font:400 clamp(40px,6vw,80px)/.95 "Instrument Serif",Georgia,serif;margin:0 0 14px}.wk-end h3 em{color:#E6CB8E}',
    '.wk-end p{color:#D5CCBE;max-width:460px;margin:0 auto 24px}',
    '.wk-end .bs{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}',
    '.wk-end .b{min-height:50px;padding:0 22px;border-radius:999px;border:1px solid rgba(239,232,220,.25);background:transparent;font-weight:500}',
    '.wk-end .b.s{background:#C8A15A;border-color:#C8A15A;color:#120E0A}'
  ].join('\n');
  document.head.appendChild(css);

  var ICON = {
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    snd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="m17 9 5 6m0-6-5 6"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 6l6 6-6 6"/></svg>'
  };
  var W = document.createElement('div');
  W.className = 'wk';
  W.setAttribute('role', 'dialog');
  W.setAttribute('aria-modal', 'true');
  W.setAttribute('aria-label', 'Caminata virtual por la finca');
  W.setAttribute('aria-hidden', 'true');
  function layer() { return '<div class="wk-l"><div class="wk-v"><div class="wk-m"></div></div><div class="wk-fog"></div><div class="wk-fog b"></div><div class="wk-sun"></div></div>'; }
  W.innerHTML = layer() + layer() +
    '<div class="wk-vig"></div><div class="wk-bar t"></div><div class="wk-bar b"></div>' +
    '<div class="wk-top"><div class="wk-tt"><small id="wkSub"></small><b id="wkT"></b></div><div class="wk-btns">' +
    '<button class="wk-i" id="wkSnd" aria-label="Silenciar sonido ambiente">' + ICON.snd + '</button>' +
    '<button class="wk-i" id="wkPlay" aria-label="Pausar caminata">' + ICON.pause + '</button>' +
    '<button class="wk-i" id="wkX" aria-label="Salir de la caminata">✕</button></div></div>' +
    '<div class="wk-cap" id="wkCap" aria-live="polite"><p class="n" id="wkN"></p><h3 id="wkK"></h3><p class="d" id="wkD"></p></div>' +
    '<div class="wk-hint" id="wkHint">Mueve el cursor o arrastra para mirar alrededor</div>' +
    '<div class="wk-bot"><button class="wk-i" id="wkPrev" aria-label="Parada anterior">' + ICON.prev + '</button>' +
    '<div class="wk-path"><div class="wk-fill" id="wkFill"></div><div class="wk-dots" id="wkDots"></div></div>' +
    '<button class="wk-i" id="wkNext" aria-label="Siguiente parada">' + ICON.next + '</button></div>' +
    '<div class="wk-end" id="wkEnd"><div><h3>Llegaste <em>a tu taza</em></h3><p>Recorriste la finca de principio a fin. Ahora elige el café que nace ahí y llévate el camino completo en cada bolsa.</p>' +
    '<div class="bs"><button class="b s" id="wkShop">Ver cafés</button><button class="b" id="wkAgain">Repetir caminata</button><button class="b" id="wkOther">Otro recorrido</button></div></div></div>';
  document.body.appendChild(W);
  var $ = function (s) { return W.querySelector(s); };
  var L = W.querySelectorAll('.wk-l');
  var layers = [0, 1].map(function (i) {
    var el = L[i];
    return { el: el, v: el.querySelector('.wk-v'), m: el.querySelector('.wk-m'), fog: el.querySelectorAll('.wk-fog'), sun: el.querySelector('.wk-sun'), s: null };
  });

  /* ---------- estado ---------- */
  var ruta = null, idx = 0, cur = 0, playing = true, t0 = 0, paused = 0, pauseAt = 0, raf = 0, lastFocus = null;
  var look = { x: 0, y: 0, tx: 0, ty: 0 }, trans = null;

  function fill(ly, key) {
    var s = S[key]; ly.s = s;
    ly.m.style.transformOrigin = s.f[0] + '% ' + s.f[1] + '%';
    ly.m.style.backgroundImage = 'url(' + img(s.i) + ')';
    var old = ly.m.querySelector('video'); if (old) { old.pause(); old.remove(); }
    if (s.v) {
      var v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      v.poster = img(s.i); v.src = vid(s.v);
      ly.m.appendChild(v);
      v.addEventListener('canplay', function () { if (playing && W.classList.contains('on') && ly.el.style.opacity !== '0') v.play().catch(function () {}); });
    }
    ly.fog[0].style.opacity = s.fog ? (s.fog > 1 ? 1 : .6) : 0;
    ly.fog[1].style.opacity = s.fog > 1 ? .9 : 0;
    ly.sun.style.opacity = s.sun ? 1 : 0;
  }
  function preload(key) { if (!key) return; var s = S[key]; var im = new Image(); im.src = img(s.i); }
  function caption() {
    var s = S[ruta.p[idx]], c = $('#wkCap');
    c.classList.remove('in');
    setTimeout(function () {
      $('#wkN').textContent = 'Parada ' + (idx + 1) + ' de ' + ruta.p.length;
      $('#wkK').textContent = s.k; $('#wkD').textContent = s.d;
      c.classList.add('in');
    }, 350);
    var dots = $('#wkDots').children;
    for (var i = 0; i < dots.length; i++) { dots[i].className = i < idx ? 'done' : i === idx ? 'cur' : ''; }
    $('#wkFill').style.width = (ruta.p.length > 1 ? idx / (ruta.p.length - 1) * 100 : 0) + '%';
    amb(s.amb);
  }
  function now() { return performance.now(); }
  function show(i, instant) {
    idx = Math.max(0, Math.min(ruta.p.length - 1, i));
    trans = null;
    var a = layers[cur], b = layers[1 - cur];
    fill(a, ruta.p[idx]);
    a.el.style.opacity = 1; b.el.style.opacity = 0;
    b.m.style.filter = a.m.style.filter = '';
    var v = a.m.querySelector('video'); if (v) v.play().catch(function () {});
    t0 = now(); paused = 0; if (!playing) pauseAt = t0;
    caption(); preload(ruta.p[idx + 1]);
    $('#wkEnd').classList.remove('on');
  }
  function startTrans(dir) {
    if (trans) return;
    var ni = idx + (dir || 1);
    if (ni >= ruta.p.length) { end(); return; }
    if (ni < 0) return;
    var b = layers[1 - cur];
    fill(b, ruta.p[ni]);
    var v = b.m.querySelector('video'); if (v) v.play().catch(function () {});
    trans = { start: now(), to: ni, dir: dir || 1 };
  }
  function finishTrans() {
    var a = layers[cur];
    a.el.style.opacity = 0; a.m.style.filter = '';
    var v = a.m.querySelector('video'); if (v) v.pause();
    cur = 1 - cur; idx = trans.to; trans = null;
    var cv = layers[cur].m.querySelector('video'); if (cv && playing) cv.play().catch(function () {});
    t0 = now() - (RM ? 0 : TRANS * .45); paused = 0; if (!playing) pauseAt = now();
    caption(); preload(ruta.p[idx + 1]);
  }
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

  function frame() {
    raf = requestAnimationFrame(frame);
    var n = now();
    var el = (playing ? n : pauseAt) - t0 - paused;
    var p = Math.min(el / DUR, 1);
    var a = layers[cur], b = layers[1 - cur];
    /* mirar alrededor (suavizado) */
    look.x += (look.tx - look.x) * .05; look.y += (look.ty - look.y) * .05;
    var walk = playing && !RM ? 1 : 0;
    var bob = walk ? Math.sin(n / 1000 * Math.PI * 2 * 0.9) : 0;
    var sway = walk ? Math.sin(n / 1000 * Math.PI * 0.9) : 0;
    var lookT = 'translate3d(' + (-look.x * 3.2) + '%,' + (-look.y * 2.4 + bob * 0.22) + '%,0) rotate(' + (sway * 0.35) + 'deg)';
    a.v.style.transform = lookT;
    var sc = RM ? 1.04 : 1.06 + 0.30 * ease(p);
    if (trans) {
      var q = Math.min((n - trans.start) / TRANS, 1), e = ease(q);
      if (RM) {
        a.el.style.opacity = 1 - e; b.el.style.opacity = e;
      } else if (trans.dir > 0) {
        /* atravesar la escena hacia la siguiente */
        a.m.style.transform = 'scale(' + (sc * (1 + 1.1 * e * e)) + ')';
        a.m.style.filter = 'blur(' + (e * 10).toFixed(1) + 'px) brightness(' + (1 + e * .35).toFixed(2) + ')';
        a.el.style.opacity = 1 - Math.max(0, (e - .15) / .85);
        b.m.style.transform = 'scale(' + (0.9 + 0.16 * e) + ')';
        b.m.style.filter = 'blur(' + ((1 - e) * 8).toFixed(1) + 'px)';
        b.el.style.opacity = Math.min(1, e * 1.4);
      } else {
        a.m.style.transform = 'scale(' + (sc * (1 - 0.12 * e)) + ')';
        a.el.style.opacity = 1 - e;
        b.m.style.transform = 'scale(' + (1.5 - 0.44 * e) + ')';
        b.m.style.filter = 'blur(' + ((1 - e) * 6).toFixed(1) + 'px)';
        b.el.style.opacity = e;
      }
      b.v.style.transform = lookT;
      if (q >= 1) { b.m.style.filter = ''; finishTrans(); }
      return;
    }
    a.m.style.transform = 'scale(' + sc + ')';
    if (playing && p >= 1 - (RM ? 0.05 : TRANS / DUR * 0.6)) startTrans(1);
    footsteps(walk, n);
  }

  /* ---------- sonido ambiente (se crea con código, sin archivos) ---------- */
  var AC = null, master = null, windG = null, roomG = null, sndOn = true, birdT = 0, stepT = 0, ambNow = '';
  function audio() {
    if (AC) return;
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination);
      var len = AC.sampleRate * 3, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      AC.noise = buf;
      var src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
      var bp = AC.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 520;
      windG = AC.createGain(); windG.gain.value = 0;
      var lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 0.08; lg.gain.value = 260; lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
      src.connect(bp); bp.connect(windG); windG.connect(master); src.start();
      var hum = AC.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 55;
      var hf = AC.createBiquadFilter(); hf.type = 'lowpass'; hf.frequency.value = 180;
      var src2 = AC.createBufferSource(); src2.buffer = buf; src2.loop = true; var hp = AC.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 1400; hp.Q.value = .7;
      roomG = AC.createGain(); roomG.gain.value = 0;
      hum.connect(hf); hf.connect(roomG); src2.connect(hp); hp.connect(roomG); roomG.connect(master); hum.start(); src2.start();
    } catch (e) { AC = null; }
  }
  function amb(kind) {
    ambNow = kind;
    if (!AC) return;
    var t = AC.currentTime;
    windG.gain.setTargetAtTime(kind === 'adentro' ? 0.02 : kind === 'monte' ? 0.32 : 0.16, t, 0.8);
    roomG.gain.setTargetAtTime(kind === 'adentro' ? 0.05 : 0, t, 0.8);
  }
  function setSound(on) {
    sndOn = on;
    $('#wkSnd').innerHTML = on ? ICON.snd : ICON.mute;
    $('#wkSnd').setAttribute('aria-label', on ? 'Silenciar sonido ambiente' : 'Activar sonido ambiente');
    if (AC) master.gain.setTargetAtTime(on && W.classList.contains('on') ? 0.9 : 0, AC.currentTime, 0.4);
  }
  function bird() {
    if (!AC || !sndOn) return;
    var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f = 2600 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 4);
    o.type = 'sine'; g.gain.value = 0; o.connect(g);
    var pan = AC.createStereoPanner ? AC.createStereoPanner() : null;
    if (pan) { pan.pan.value = Math.random() * 1.6 - .8; g.connect(pan); pan.connect(master); } else g.connect(master);
    for (var i = 0; i < n; i++) {
      var s = t + i * (0.11 + Math.random() * .06);
      o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * (1.25 + Math.random() * .3), s + 0.07);
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.05, s + 0.015); g.gain.linearRampToValueAtTime(0, s + 0.09);
    }
    o.start(t); o.stop(t + n * 0.2 + .2);
  }
  function footsteps(walk, n) {
    if (!AC || !sndOn || !W.classList.contains('on')) return;
    if ((ambNow === 'cafetal' || ambNow === 'monte') && n > birdT) { bird(); birdT = n + 1800 + Math.random() * 4200; }
    if (!walk || ambNow === 'adentro' || n < stepT) return;
    stepT = n + 560 + Math.random() * 60;
    var t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = AC.noise; f.type = 'lowpass'; f.frequency.value = 700 + Math.random() * 300;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.10, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 2, 0.25);
  }

  /* ---------- abrir, pausar, cerrar ---------- */
  function setPlay(on) {
    if (on === playing) return;
    if (on) { paused += now() - pauseAt; } else { pauseAt = now(); }
    playing = on;
    $('#wkPlay').innerHTML = on ? ICON.pause : ICON.play;
    $('#wkPlay').setAttribute('aria-label', on ? 'Pausar caminata' : 'Seguir caminando');
    W.querySelectorAll('video').forEach(function (v) { if (v.closest('.wk-l').style.opacity !== '0') { on ? v.play().catch(function () {}) : v.pause(); } });
  }
  function end() { setPlay(false); $('#wkEnd').classList.add('on'); setTimeout(function () { $('#wkShop').focus(); }, 300); }
  function open(key) {
    ruta = RUTAS[key] || RUTAS.completa;
    lastFocus = document.activeElement;
    $('#wkT').textContent = ruta.t; $('#wkSub').textContent = 'Caminata virtual · ' + ruta.sub;
    $('#wkDots').innerHTML = ruta.p.map(function (k, i) { return '<button aria-label="Ir a ' + S[k].k + '"><i></i></button>'; }).join('');
    W.classList.add('on'); W.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    if (window.nomadaLenis) window.nomadaLenis.stop();
    playing = true; $('#wkPlay').innerHTML = ICON.pause;
    show(0);
    audio(); if (AC && AC.state === 'suspended') AC.resume(); setSound(sndOn);
    var h = $('#wkHint'); h.textContent = matchMedia('(pointer:coarse)').matches ? 'Arrastra para mirar alrededor' : 'Mueve el cursor para mirar alrededor';
    h.classList.add('on'); setTimeout(function () { h.classList.remove('on'); }, 3200);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    setTimeout(function () { $('#wkX').focus(); }, 200);
  }
  function close() {
    W.classList.remove('on'); W.setAttribute('aria-hidden', 'true');
    cancelAnimationFrame(raf);
    W.querySelectorAll('video').forEach(function (v) { v.pause(); });
    if (AC) master.gain.setTargetAtTime(0, AC.currentTime, 0.2);
    document.documentElement.style.overflow = '';
    if (window.nomadaLenis) window.nomadaLenis.start();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  window.nomadaCaminata = open;

  $('#wkX').addEventListener('click', close);
  $('#wkPlay').addEventListener('click', function () { setPlay(!playing); });
  $('#wkSnd').addEventListener('click', function () { audio(); if (AC && AC.state === 'suspended') AC.resume(); setSound(!sndOn); });
  $('#wkNext').addEventListener('click', function () { if (!trans) startTrans(1); });
  $('#wkPrev').addEventListener('click', function () { if (!trans && idx > 0) startTrans(-1); });
  $('#wkDots').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i = [].indexOf.call(this.children, b); if (i === idx) return;
    if (i === idx + 1) startTrans(1); else if (i === idx - 1) startTrans(-1); else show(i);
  });
  $('#wkShop').addEventListener('click', function () { close(); var t = document.getElementById('cafes') || document.getElementById('tienda'); setTimeout(function () { window.nomadaLenis ? window.nomadaLenis.scrollTo(t) : t.scrollIntoView(); }, 100); });
  $('#wkAgain').addEventListener('click', function () { setPlay(true); show(0); });
  $('#wkOther').addEventListener('click', function () { close(); var t = document.getElementById('recorridos'); if (t) setTimeout(function () { window.nomadaLenis ? window.nomadaLenis.scrollTo(t) : t.scrollIntoView(); }, 100); });
  document.addEventListener('keydown', function (e) {
    if (!W.classList.contains('on')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); setPlay(!playing); }
    else if (e.key === 'ArrowRight') { if (!trans) startTrans(1); }
    else if (e.key === 'ArrowLeft') { if (!trans && idx > 0) startTrans(-1); }
    else if (e.key === 'Tab') {
      var f = [].filter.call(W.querySelectorAll('button'), function (b) { return b.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  /* mirar alrededor: cursor en computadora, arrastrar en celular */
  W.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') { look.tx = (e.clientX / innerWidth - .5) * 2; look.ty = (e.clientY / innerHeight - .5) * 2; }
  });
  var drag = null;
  W.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && !e.target.closest('button')) drag = { x: e.clientX, y: e.clientY, lx: look.tx, ly: look.ty, t: now() }; });
  W.addEventListener('pointermove', function (e) {
    if (!drag) return;
    look.tx = Math.max(-1, Math.min(1, drag.lx - (e.clientX - drag.x) / innerWidth * 3));
    look.ty = Math.max(-1, Math.min(1, drag.ly - (e.clientY - drag.y) / innerHeight * 3));
  });
  W.addEventListener('pointerup', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, quick = now() - drag.t < 300;
    if (quick && Math.abs(dx) > 50) { if (dx < 0) { if (!trans) startTrans(1); } else if (!trans && idx > 0) startTrans(-1); }
    drag = null;
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && W.classList.contains('on')) setPlay(false); });

  /* botones del sitio */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-walk]');
    if (b) { e.preventDefault(); e.stopPropagation(); open(b.getAttribute('data-walk')); }
  }, true);
  /* enlace directo: ...?caminata=cafetal */
  try { var q = new URLSearchParams(location.search).get('caminata'); if (q) setTimeout(function () { open(q); }, 600); } catch (e) {}
})();
