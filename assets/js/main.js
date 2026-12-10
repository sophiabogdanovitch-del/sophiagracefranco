(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Phone menu
  var btn = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Home: photo parallax, signature drift, soft sparkle trail
  var hero = document.querySelector('.hero');
  if (hero && !reduce && matchMedia('(pointer: fine)').matches) {
    var photo = hero.querySelector('.hero-photo'), sig = hero.querySelector('.sig');
    var dots = [], ticking = false, last = null;
    for (var i = 0; i < 12; i++) {
      var d = document.createElement('div');
      d.className = 'trail-dot';
      var s = 7 - i * 0.45;
      d.style.width = d.style.height = s + 'px';
      d.style.opacity = 0;
      document.body.appendChild(d);
      dots.push({ el: d, x: -99, y: -99 });
    }
    document.addEventListener('mousemove', function (e) {
      last = e;
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var nx = last.clientX / innerWidth - 0.5, ny = last.clientY / innerHeight - 0.5;
        if (photo) photo.style.transform = 'translate(' + (nx * -26) + 'px,' + (ny * -18) + 'px)';
        if (sig) sig.style.transform = 'translate(' + (nx * 14) + 'px,' + (ny * 10) + 'px)';
        for (var j = dots.length - 1; j > 0; j--) { dots[j].x = dots[j - 1].x; dots[j].y = dots[j - 1].y; }
        dots[0].x = last.clientX; dots[0].y = last.clientY;
        dots.forEach(function (p, k) {
          p.el.style.left = (p.x - 3) + 'px';
          p.el.style.top = (p.y - 3) + 'px';
          p.el.style.opacity = (0.7 - k * 0.055).toFixed(2);
        });
      });
    });
    document.addEventListener('mouseleave', function () { dots.forEach(function (p) { p.el.style.opacity = 0; }); });
  }

  // About: 3D ring of moments (auto-spins, drag to spin)
  var ring = document.getElementById('ring');
  if (ring) {
    var angle = 0, vel = reduce ? 0 : 0.12, dragging = false, lastX = 0, stage = ring.parentElement;
    function frame() {
      if (!dragging) { angle += vel; vel += ((reduce ? 0 : 0.12) - vel) * 0.02; }
      ring.style.transform = 'rotateX(-6deg) rotateY(' + angle + 'deg)';
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    stage.addEventListener('pointerdown', function (e) { dragging = true; lastX = e.clientX; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', function (e) { if (!dragging) return; var dx = e.clientX - lastX; lastX = e.clientX; angle += dx * 0.35; vel = dx * 0.35; });
    ['pointerup', 'pointercancel'].forEach(function (t) { stage.addEventListener(t, function () { dragging = false; }); });
  }

  // About: timeline eras rise in as you scroll
  var eras = document.querySelectorAll('.era');
  if (eras.length && 'IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.remove('pre'); io.unobserve(en.target); } }); }, { threshold: 0.15 });
    eras.forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('pre'); io.observe(el); } });
  }

  // About: count-up stats, light up the keys, draw the map when they scroll into view
  function onView(el, fn) {
    if (!el) return;
    if (!('IntersectionObserver' in window) || reduce) { fn(); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fn(); o.disconnect(); } }, { threshold: 0.3 });
    o.observe(el);
  }
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var n = +el.dataset.count, suf = el.dataset.suffix || '';
    if (!reduce) el.textContent = '0' + suf;
    onView(el, function () {
      var t0 = null;
      function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
  });
  var keys = document.querySelector('.keys'); onView(keys, function () { keys.classList.add('lit'); });
  var jmap = document.querySelector('.jmap'); onView(jmap, function () { jmap.classList.add('in'); });

  // About: screen / stage toggle
  var tw = document.querySelector('.tw');
  if (tw) tw.querySelectorAll('.tw-toggle button').forEach(function (b) {
    b.addEventListener('click', function () {
      tw.dataset.mode = b.dataset.mode;
      tw.querySelectorAll('.tw-toggle button').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    });
  });

  // Self-tape request: builds an email to her manager
  var tf = document.getElementById('tape-form');
  if (tf) tf.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(tf), g = function (k) { return (d.get(k) || '').toString().trim(); };
    var subject = 'Self-tape request for Sophia Grace Franco: ' + g('project') + (g('role') ? ' (' + g('role') + ')' : '');
    var body = 'Hi Daniel,\n\nWe would love a self-tape from Sophia Grace Franco.\n\n' +
      'From: ' + g('name') + (g('office') ? ', ' + g('office') : '') + '\n' +
      'Project: ' + g('project') + '\nRole: ' + g('role') + '\nDue: ' + g('due') + '\n\n' + g('notes') + '\n';
    location.href = 'mailto:' + tf.dataset.to + '?cc=' + encodeURIComponent(tf.dataset.cc) + '&subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });

  // H&R: tap or Enter flips a headshot
  document.querySelectorAll('.flip').forEach(function (f) {
    f.addEventListener('click', function (e) { if (e.target.closest('a')) return; f.classList.toggle('flipped'); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.classList.toggle('flipped'); } });
  });

  // About: 3D fourth-wall stage (scroll raises curtain + dollies in; mouse moves the camera)
  var st = document.getElementById('stage3d');
  if (st) {
    var lines = st.querySelectorAll('.s3-lines p');
    var tx = 0, ty = 0, raf = null;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var upd = function () {
      raf = null;
      var r = st.getBoundingClientRect(), span = st.offsetHeight - innerHeight;
      var p = Math.min(1, Math.max(0, -r.top / span));
      var open = Math.min(1, p / 0.3), dolly = Math.max(0, (p - 0.3) / 0.7), cut = Math.max(0, Math.min(1, (p - 0.74) / 0.12));
      st.style.setProperty('--open', open.toFixed(3));
      st.style.setProperty('--dolly', (dolly * 0.62).toFixed(3));
      st.style.setProperty('--cut', cut.toFixed(3));
      lines.forEach(function (l) { l.classList.toggle('on', p >= +l.dataset.a && p < +l.dataset.b); });
    };
    var req = function () { if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); upd();
    if (!still) {
      st.addEventListener('pointermove', function (e) {
        var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        st.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
        st.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
        st.style.setProperty('--mx', (50 + x * 70).toFixed(1) + '%');
        st.style.setProperty('--my', (40 + y * 50).toFixed(1) + '%');
      });
      // phones: gentle sway so it still feels alive
      if (!window.matchMedia('(pointer: fine)').matches) {
        var t0 = performance.now();
        (function sway(t) { var k = (t - t0) / 1000; st.style.setProperty('--ry', (Math.sin(k * .6) * 4).toFixed(2) + 'deg'); st.style.setProperty('--mx', (50 + Math.sin(k * .6) * 25).toFixed(1) + '%'); requestAnimationFrame(sway); })(t0);
      }
    }
  }

  // About chapter graphics animate when scrolled into view
  var chs = document.querySelectorAll('.ch-art');
  if (chs.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); cio.unobserve(e.target); } }); }, { threshold: 0.35 });
    chs.forEach(function (c) { cio.observe(c); });
  } else chs.forEach(function (c) { c.classList.add('in'); });

  // Filters (Watch + Portfolio)
  document.querySelectorAll('.filters').forEach(function (bar) {
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]');
      if (!b) return;
      var f = b.dataset.filter;
      bar.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      document.querySelectorAll('.vgroup, .gallery [data-cat], .posters [data-cat]').forEach(function (el) { el.hidden = !(f === 'all' || el.dataset.cat === f); });
    });
  });

  // Shared modal: photo lightbox + big YouTube player
  var modal = document.querySelector('.modal');
  if (!modal) return;
  var stage = modal.querySelector('.stage'), prev = modal.querySelector('.prev'), next = modal.querySelector('.next');
  var idx = 0, lastFocus = null;

  function open(html) {
    lastFocus = document.activeElement;
    stage.innerHTML = html;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('.close').focus();
  }
  function close() {
    modal.hidden = true;
    stage.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  var list = [];
  function render() {
    var it = list[idx];
    open('<img src="' + esc(it.src) + '" alt="' + esc(it.label) + '"><div class="meta"><span>' + esc(it.label) + '</span><span>' + (idx + 1) + ' / ' + list.length + '</span></div>');
    prev.hidden = next.hidden = list.length < 2;
  }
  function showPhoto(i) { idx = (i + list.length) % list.length; render(); }

  // Single photos: cycle through the visible photos in the same container
  Array.prototype.slice.call(document.querySelectorAll('[data-full]')).forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.parentElement;
      var vis = Array.prototype.slice.call(box.querySelectorAll('[data-full]')).filter(function (x) { return !x.hidden; });
      list = vis.map(function (x) { return { src: x.dataset.full, label: x.dataset.label || '' }; });
      showPhoto(vis.indexOf(b));
    });
  });
  // Show posters: open that show's photos
  document.querySelectorAll('[data-photos]').forEach(function (b) {
    b.addEventListener('click', function () {
      try { list = JSON.parse(b.dataset.photos); } catch (e) { list = []; }
      if (list.length) showPhoto(0);
    });
  });

  // Watch: silent hover previews (mouse only)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.play-card').forEach(function (c) {
      var t = null, pv = null;
      var live = document.createElement('span'); live.className = 'live'; live.textContent = 'PREVIEW'; c.appendChild(live);
      c.addEventListener('mouseenter', function () {
        t = setTimeout(function () {
          if (c.dataset.yt) {
            pv = document.createElement('iframe');
            pv.src = 'https://www.youtube-nocookie.com/embed/' + c.dataset.yt + '?autoplay=1&mute=1&controls=0&start=25&loop=1&playlist=' + c.dataset.yt + '&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&disablekb=1';
            pv.allow = 'autoplay; encrypted-media'; pv.tabIndex = -1; pv.title = 'Preview';
          } else if (c.dataset.video) {
            pv = document.createElement('video');
            pv.src = c.dataset.video; pv.muted = true; pv.loop = true; pv.playsInline = true; pv.autoplay = true;
          } else return;
          pv.className = 'pv'; pv.setAttribute('aria-hidden', 'true');
          c.insertBefore(pv, c.querySelector('.play-icon'));
          c.classList.add('previewing');
          setTimeout(function () { if (pv) pv.classList.add('on'); }, pv.tagName === 'IFRAME' ? 900 : 150);
        }, 350);
      });
      c.addEventListener('mouseleave', function () {
        clearTimeout(t); c.classList.remove('previewing');
        if (pv) { pv.remove(); pv = null; }
      });
      c.addEventListener('click', function () { if (pv) { pv.remove(); pv = null; } c.classList.remove('previewing'); });
    });
  }

  document.querySelectorAll('[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () {
      open('<iframe src="https://www.youtube-nocookie.com/embed/' + esc(b.dataset.yt) + '?autoplay=1&rel=0" title="' + esc(b.dataset.label || 'Video') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe><div class="meta"><span>' + esc(b.dataset.label || '') + '</span></div>');
      prev.hidden = next.hidden = true;
    });
  });

  document.querySelectorAll('[data-video]').forEach(function (b) {
    b.addEventListener('click', function () {
      open('<video src="' + esc(b.dataset.video) + '" controls autoplay playsinline style="width:100%;max-height:78vh;background:#000"></video><div class="meta"><span>' + esc(b.dataset.label || '') + '</span></div>');
      prev.hidden = next.hidden = true;
    });
  });

  modal.querySelector('.close').addEventListener('click', close);
  prev.addEventListener('click', function () { showPhoto(idx - 1); });
  next.addEventListener('click', function () { showPhoto(idx + 1); });
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
    if (!prev.hidden && e.key === 'ArrowLeft') showPhoto(idx - 1);
    if (!next.hidden && e.key === 'ArrowRight') showPhoto(idx + 1);
  });
})();
