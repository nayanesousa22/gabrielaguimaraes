(function () {
  'use strict';

  var body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Abertura: logo pequena → traço no meio estica → abre ---------- */
  var intro = document.getElementById('intro');
  function finishIntro() {
    body.classList.remove('is-loading');
    body.classList.add('hero-ready');
    if (intro) setTimeout(function () { intro.remove(); }, 1100);
  }
  if (intro && !reduce) {
    body.classList.add('is-loading');
    window.scrollTo(0, 0);
    setTimeout(function () { intro.classList.add('is-open'); }, 2900);
    setTimeout(finishIntro, 3350);
  } else {
    if (intro) intro.remove();
    body.classList.add('hero-ready');
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function revealVisible() {
    var vh = window.innerHeight || 800;
    reveals.forEach(function (el) {
      if (el.classList.contains('is-visible')) return;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 1.05 && r.bottom > -40) el.classList.add('is-visible');
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: .08, rootMargin: '0px 0px 40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    window.addEventListener('hashchange', function () { setTimeout(revealVisible, 80); });
    window.addEventListener('scroll', revealVisible, { passive: true });
    revealVisible();
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Destaque ativo no cabeçalho fixo ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.topbar__nav a'));
  var navSections = navLinks.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  var contatoEl = document.getElementById('contato');
  function updateNav() {
    var y = window.pageYOffset + 160;
    var activeId = '';
    navSections.forEach(function (sec) {
      if (sec.offsetTop <= y) activeId = sec.id;
    });
    if (contatoEl && contatoEl.offsetTop <= y + 120) activeId = '';
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', activeId && a.getAttribute('href') === '#' + activeId);
    });
  }
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  /* ---------- Projetos: o scroll troca o quadrado ---------- */
  var section = document.getElementById('projetos');
  var panels = Array.prototype.slice.call(section.querySelectorAll('.panel'));
  var dots = Array.prototype.slice.call(section.querySelectorAll('.pdots button'));
  var mq = window.matchMedia('(min-width: 900px) and (min-height: 640px)');
  var current = 0, ticking = false;

  function setActive(i) {
    if (i === current && panels[i].classList.contains('is-active')) return;
    current = i;
    panels.forEach(function (p, n) {
      p.classList.toggle('is-active', n === i);
      p.classList.toggle('is-prev', n < i);
    });
    dots.forEach(function (d, n) { d.classList.toggle('is-active', n === i); });
  }
  function clearMobileStack() {
    panels.forEach(function (p) {
      if (p.style.transform) p.style.transform = '';
      if (p.style.filter) p.style.filter = '';
    });
  }
  function updateMobileStack() {
    if (reduce) { clearMobileStack(); return; }
    var vh = window.innerHeight || 750;
    panels.forEach(function (p, n) {
      var depth = 0;
      for (var k = n + 1; k < panels.length; k++) {
        var nextTop = panels[k].getBoundingClientRect().top;
        var stickyTop = 72 + k * 12;
        var span = Math.max(vh * 0.55, 320);
        var prog = 1 - Math.min(Math.max((nextTop - stickyTop) / span, 0), 1);
        depth += prog;
      }
      var scale = 1 - Math.min(depth * 0.032, 0.096);
      var bright = 1 - Math.min(depth * 0.045, 0.13);
      p.style.transform = depth > 0.002 ? 'scale(' + scale.toFixed(4) + ')' : '';
      p.style.filter = depth > 0.002 ? 'brightness(' + bright.toFixed(4) + ')' : '';
    });
  }
  function onScroll() {
    ticking = false;
    if (!mq.matches) {
      updateMobileStack();
      return;
    }
    clearMobileStack();
    var r = section.getBoundingClientRect();
    var dist = section.offsetHeight - window.innerHeight;
    var p = Math.min(Math.max(-r.top / dist, 0), 0.9999);
    setActive(Math.floor(p * panels.length));
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  dots.forEach(function (d, n) {
    d.addEventListener('click', function () {
      var dist = section.offsetHeight - window.innerHeight;
      var top = section.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({ top: top + dist * ((n + .5) / panels.length), behavior: 'smooth' });
    });
  });
  onScroll();

  /* ---------- Processo: auto-rotação (>= 7s → 8s) + clique muda na hora ---------- */
  var processEl = document.getElementById('processo');
  var tabs = Array.prototype.slice.call(processEl.querySelectorAll('.tab'));
  var spanels = Array.prototype.slice.call(processEl.querySelectorAll('.spanel'));
  var nextBtns = Array.prototype.slice.call(processEl.querySelectorAll('.next'));
  var plan = processEl.querySelector('.plan');
  var STEP_MS = 8000;
  var stepIndex = 0;
  var timer = null;
  var inView = false;

  function restartTimer() {
    clearTimeout(timer);
    if (reduce || !inView) return;
    timer = setTimeout(function () {
      selectStep((stepIndex + 1) % tabs.length, false);
    }, STEP_MS);
  }

  function selectStep(i, focus) {
    stepIndex = i;
    tabs.forEach(function (t, n) {
      var on = n === i;
      t.classList.remove('is-active');
      t.classList.toggle('is-done', n < i);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      if (on) {
        void t.offsetWidth; /* reinicia a animação da barrinha de progresso */
        t.classList.add('is-active');
      }
    });
    spanels.forEach(function (p, n) {
      var on = n === i;
      p.classList.toggle('is-active', on);
      if (on) p.removeAttribute('hidden'); else p.setAttribute('hidden', '');
    });
    if (plan) {
      plan.classList.remove('run');
      if (i === 1) { void plan.getBoundingClientRect(); plan.classList.add('run'); }
    }
    if (focus) tabs[i].focus();
    restartTimer();
  }

  tabs.forEach(function (t, n) {
    t.addEventListener('click', function () { selectStep(n, false); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); selectStep((n + 1) % tabs.length, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); selectStep((n - 1 + tabs.length) % tabs.length, true); }
    });
  });
  nextBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectStep((stepIndex + 1) % tabs.length, false);
    });
  });

  if ('IntersectionObserver' in window && !reduce) {
    processEl.classList.add('is-paused');
    var pio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        inView = e.isIntersecting;
        processEl.classList.toggle('is-paused', !inView);
        if (inView) {
          selectStep(stepIndex, false);
        } else {
          clearTimeout(timer);
        }
      });
    }, { threshold: .25 });
    pio.observe(processEl);
  } else {
    inView = true;
    restartTimer();
  }
})();
