(function () {
  document.documentElement.classList.remove('no-js');

  /* Header border on scroll */
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Side drawer (mobile navigation) */
  var root = document.documentElement;
  var toggle = document.querySelector('.nav-toggle');
  var drawer = document.getElementById('drawer');
  var drawerOverlay = document.querySelector('.drawer-overlay');
  var drawerClose = drawer && drawer.querySelector('.drawer__close');

  function openDrawer() {
    drawer.hidden = false;
    drawerOverlay.hidden = false;
    void drawer.offsetWidth; // paint the closed state first so the slide animates
    drawer.classList.add('is-open');
    drawerOverlay.classList.add('is-open');
    root.classList.add('drawer-open');
    toggle.setAttribute('aria-expanded', 'true');
    drawerClose.focus();
  }
  function closeDrawer(returnFocus) {
    drawer.classList.remove('is-open');
    drawerOverlay.classList.remove('is-open');
    root.classList.remove('drawer-open');
    toggle.setAttribute('aria-expanded', 'false');
    setTimeout(function () {
      if (!drawer.classList.contains('is-open')) { drawer.hidden = true; drawerOverlay.hidden = true; }
    }, 350);
    if (returnFocus !== false) toggle.focus();
  }
  if (toggle && drawer && drawerOverlay) {
    toggle.addEventListener('click', openDrawer);
    drawerClose.addEventListener('click', closeDrawer);
    drawerOverlay.addEventListener('click', closeDrawer);
    drawer.querySelectorAll('.drawer__nav a').forEach(function (a) {
      a.addEventListener('click', function () { closeDrawer(false); });
    });
    drawer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
      if (e.key !== 'Tab') return;
      var f = drawer.querySelectorAll('a, button');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && drawer.classList.contains('is-open')) closeDrawer(false);
    });
  }

  /* Footer year */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Portfolio filters */
  var filters = document.querySelectorAll('.filter');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.dataset.filter;
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      document.querySelectorAll('.gallery .item').forEach(function (item) {
        var show = cat === 'all' || item.dataset.cat === cat;
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* Lightbox */
  var groups = document.querySelectorAll('[data-lightbox]');
  if (!groups.length) return;

  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Image viewer');
  lb.innerHTML =
    '<img alt="">' +
    '<div class="lb-caption"></div>' +
    '<button class="lb-btn lb-close" aria-label="Close">✕</button>' +
    '<button class="lb-btn lb-prev" aria-label="Previous">←</button>' +
    '<button class="lb-btn lb-next" aria-label="Next">→</button>';
  document.body.appendChild(lb);

  var lbImg = lb.querySelector('img');
  var lbCap = lb.querySelector('.lb-caption');
  var current = [], index = 0, lastFocus = null;

  function visibleItems(group) {
    return Array.prototype.filter.call(group.querySelectorAll('.item:not(a)'), function (i) {
      return !i.classList.contains('is-hidden') && getComputedStyle(i).display !== 'none';
    });
  }
  function show(i) {
    index = (i + current.length) % current.length;
    var item = current[index];
    var img = item.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    var cap = item.querySelector('figcaption');
    lbCap.textContent = (cap ? cap.textContent.replace(/\s+/g, ' ').trim() + ' · ' : '') + (index + 1) + ' / ' + current.length;
  }
  function open(group, item) {
    current = visibleItems(group);
    lastFocus = document.activeElement;
    show(current.indexOf(item));
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  }
  function close() {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  groups.forEach(function (group) {
    group.querySelectorAll('.item:not(a)').forEach(function (item) {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.addEventListener('click', function () { open(group, item); });
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(group, item); }
      });
    });
  });

  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });

  /* Swipe */
  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    sx = null;
  });
})();

/* Contact form → opens the email client with the message pre-filled */
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var d = new FormData(form);
    var body = 'Name: ' + d.get('name') + '\nPhone: ' + d.get('phone') + '\nEmail: ' + d.get('email') + '\n\n' + d.get('message');
    window.location.href = 'mailto:office@dopa.8shield.net?subject=' +
      encodeURIComponent('Website enquiry — ' + d.get('name')) + '&body=' + encodeURIComponent(body);
    var status = form.querySelector('.form-status');
    if (status) status.textContent = 'Your email app has opened with the message. Success! Great visuals are ahead of us :)';
  });
})();
