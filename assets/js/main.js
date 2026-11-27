/* Sorella Beauty – téma szkript */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement, body = d.body;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.remove('no-js');

  /* Fejléc görgetéskor */
  var header = d.querySelector('.site-header');
  function onScrollHeader() { if (header) header.classList.toggle('is-scrolled', w.scrollY > 20); }

  /* Mobilmenü */
  var toggle = d.querySelector('.nav-toggle');
  var nav = d.getElementById('main-nav');
  function setNav(open) {
    body.classList.toggle('nav-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Menü bezárása' : 'Menü megnyitása');
    }
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setNav(!body.classList.contains('nav-open')); });
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a && body.classList.contains('nav-open')) setNav(false);
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('nav-open')) { setNav(false); toggle.focus(); }
    });
    w.addEventListener('resize', function () { if (w.innerWidth > 1040 && body.classList.contains('nav-open')) setNav(false); });
  }

  /* Almenü-nyitó gombok (mobilon) */
  d.querySelectorAll('.menu .menu-item-has-children').forEach(function (li, i) {
    var sub = li.querySelector('.sub-menu');
    var link = li.querySelector('a');
    if (!sub) return;
    sub.id = sub.id || 'sub-menu-' + i;
    var b = d.createElement('button');
    b.type = 'button';
    b.className = 'sub-toggle';
    b.setAttribute('aria-controls', sub.id);
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', (link ? link.textContent.trim() : 'Almenü') + ' – almenü');
    b.addEventListener('click', function () {
      var open = li.classList.toggle('sub-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    li.insertBefore(b, sub);
    if (li.classList.contains('current-menu-ancestor') || li.classList.contains('current-menu-parent')) {
      li.classList.add('sub-open'); b.setAttribute('aria-expanded', 'true');
    }
  });

  /* Lágy görgetés (gyorsuló-lassuló), a látogató görgetése megszakítja */
  var anim = null;
  function cancelAnim() { if (anim) { cancelAnimationFrame(anim); anim = null; } }
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { w.addEventListener(ev, cancelAnim, { passive: true }); });
  function smoothTo(y) {
    cancelAnim();
    if (reduce) { w.scrollTo(0, y); return; }
    var start = w.scrollY, dist = y - start, t0 = null;
    var dur = Math.min(1100, Math.max(450, Math.abs(dist) * 0.35));
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      w.scrollTo(0, start + dist * ease(p));
      if (p < 1) anim = requestAnimationFrame(step); else anim = null;
    }
    root.style.scrollBehavior = 'auto';
    anim = requestAnimationFrame(step);
    setTimeout(function () { root.style.scrollBehavior = ''; }, dur + 50);
  }

  /* Oldalon belüli horgonyok, a fejléc magasságát figyelembe véve */
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a || a.target === '_blank') return;
    var url = new URL(a.href, w.location.href);
    if (url.pathname !== w.location.pathname || !url.hash || url.hash === '#') return;
    var el = d.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    var off = header ? header.offsetHeight - 10 : 0;
    smoothTo(el.getBoundingClientRect().top + w.scrollY - off);
    history.pushState(null, '', url.hash);
  });

  /* Vissza a tetejére + haladásjelző gyűrű */
  var top = d.querySelector('.to-top');
  var mbook = d.querySelector('.mobile-book');
  var ring = top ? top.querySelector('circle') : null;
  function onScrollTop() {
    if (!top) return;
    var y = w.scrollY, max = root.scrollHeight - w.innerHeight;
    top.classList.toggle('is-visible', y > 600);
    if (mbook) mbook.classList.toggle('is-visible', y > 450 && y < max - 380);
    if (ring) ring.style.strokeDashoffset = String(100 - (max > 0 ? Math.min(1, y / max) * 100 : 0));
  }
  if (top) top.addEventListener('click', function () { smoothTo(0); });

  var ticking = false;
  w.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScrollHeader(); onScrollTop(); ticking = false; });
  }, { passive: true });
  onScrollHeader(); onScrollTop();

  /* Megjelenési animáció */
  var items = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in w && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el, i) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 6) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Árlista szűrő */
  var filters = d.querySelector('.filters');
  if (filters) {
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]');
      if (!b) return;
      var f = b.getAttribute('data-filter');
      filters.querySelectorAll('button').forEach(function (x) {
        x.classList.toggle('is-active', x === b);
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      d.querySelectorAll('.price-item').forEach(function (it) {
        it.hidden = !(f === 'all' || it.getAttribute('data-cat') === f);
      });
    });
  }

  /* Lightbox */
  var lb = d.querySelector('.lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img'), lbBtn = lb.querySelector('button'), lastFocus = null;
    function closeLb() { lb.classList.remove('is-open'); setTimeout(function () { lb.hidden = true; }, 300); if (lastFocus) lastFocus.focus(); }
    d.querySelectorAll('.price-item').forEach(function (fig) {
      fig.tabIndex = 0;
      fig.setAttribute('role', 'button');
      function open() {
        var img = fig.querySelector('img');
        lastFocus = fig;
        lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
        lb.hidden = false;
        requestAnimationFrame(function () { lb.classList.add('is-open'); lbBtn.focus(); });
      }
      fig.addEventListener('click', open);
      fig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === lbBtn) closeLb(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('is-open')) closeLb(); });
  }

  /* Térkép csak kattintásra */
  d.querySelectorAll('[data-map-load]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('.map');
      var f = d.createElement('iframe');
      f.src = box.getAttribute('data-map');
      f.title = 'Sorella Beauty a térképen';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      box.appendChild(f);
    });
  });
})();
