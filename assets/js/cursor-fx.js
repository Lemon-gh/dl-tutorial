/* ============================================================
   炫酷鼠标光标特效
   - 发光核心点 + 弹性外环 + 粒子拖尾 + 点击涟漪
   - 悬停可交互元素时外环扩张变色，输入框自动让位系统光标
   - 仅桌面精确指针启用；触屏、减少动态偏好、后台标签页自动降级
   ============================================================ */
(function () {
  'use strict';

  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduced) return;

  var layer = document.createElement('div');
  layer.className = 'cursor-fx';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    '<div class="cursor-trail"></div>' +
    '<div class="cursor-ring"><i></i></div>' +
    '<div class="cursor-core"></div>' +
    '<div class="cursor-ripples"></div>';
  document.body.appendChild(layer);
  document.documentElement.classList.add('has-cursor-fx');

  var trailHost = layer.querySelector('.cursor-trail');
  var rippleHost = layer.querySelector('.cursor-ripples');
  var ring = layer.querySelector('.cursor-ring');
  var core = layer.querySelector('.cursor-core');

  var mx = -200, my = -200, rx = -200, ry = -200;
  var lastX = -200, lastY = -200;
  var particles = [];
  var hearts = [];
  var visible = false;
  var raf = null;

  var INTERACTIVE = 'a,button,input,select,textarea,label,[role="button"],' +
    '.chapter-card,.topic-card,.search-trigger,.icon-btn,.tracker-row,.flow-step,.code-group li';

  function place(el, x, y) {
    el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
  }

  function addParticle(x, y) {
    if (particles.length >= 28) return;
    var el = document.createElement('span');
    el.className = 'cursor-particle';
    var size = (2 + Math.random() * 4).toFixed(1);
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    trailHost.appendChild(el);
    particles.push({
      el: el,
      x: x + (Math.random() - 0.5) * 12,
      y: y + (Math.random() - 0.5) * 12,
      vx: (Math.random() - 0.5) * 0.7,
      vy: (Math.random() - 0.5) * 0.7 - 0.12,
      life: 1,
      decay: 0.016 + Math.random() * 0.018
    });
  }

  function addRipple(x, y) {
    var el = document.createElement('span');
    el.className = 'cursor-ripple';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    rippleHost.appendChild(el);
    window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 700);
  }

  var HEART_PATH = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3' +
    'c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5' +
    'c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

  function addHeart(x, y, opts) {
    if (hearts.length >= 42) return;
    opts = opts || {};
    var size = opts.size || (12 + Math.random() * 8);
    var el = document.createElement('span');
    el.className = 'cursor-heart';
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + HEART_PATH + '"/></svg>';
    trailHost.appendChild(el);
    hearts.push({
      el: el,
      x: x + (Math.random() - 0.5) * (opts.spread || 10),
      y: y + (Math.random() - 0.5) * (opts.spread || 10),
      vx: opts.vx !== undefined ? opts.vx : (Math.random() - 0.5) * 0.5,
      vy: opts.vy !== undefined ? opts.vy : (-0.5 - Math.random() * 0.6),
      rot: Math.random() * 40 - 20,
      vr: (Math.random() - 0.5) * 4,
      life: 1,
      decay: opts.decay || (0.014 + Math.random() * 0.012)
    });
  }

  function heartBurst(x, y) {
    for (var i = 0; i < 9; i++) {
      var a = (Math.PI * 2 * i) / 9 + (Math.random() - 0.5) * 0.4;
      var sp = 1.3 + Math.random() * 2.2;
      addHeart(x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.1,
        size: 16 + Math.random() * 12,
        spread: 4,
        decay: 0.011 + Math.random() * 0.01
      });
    }
  }

  function tick() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    place(core, mx, my);
    place(ring, rx, ry);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.96; p.vy *= 0.96;
      p.life -= p.decay;
      if (p.life <= 0) {
        if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
        particles.splice(i, 1);
        continue;
      }
      p.el.style.transform = 'translate3d(' + p.x + 'px,' + p.y + 'px,0) translate(-50%,-50%) scale(' + (0.35 + p.life * 0.9).toFixed(2) + ')';
      p.el.style.opacity = (p.life * 0.85).toFixed(3);
    }

    for (var hi = hearts.length - 1; hi >= 0; hi--) {
      var h = hearts[hi];
      h.x += h.vx; h.y += h.vy;
      h.vx *= 0.97;
      h.vy = h.vy * 0.96 - 0.018;
      h.rot += h.vr;
      h.life -= h.decay;
      if (h.life <= 0) {
        if (h.el.parentNode) h.el.parentNode.removeChild(h.el);
        hearts.splice(hi, 1);
        continue;
      }
      var scale = (0.65 + h.life * 0.5).toFixed(2);
      h.el.style.transform = 'translate3d(' + h.x + 'px,' + h.y + 'px,0) translate(-50%,-50%) rotate(' + h.rot.toFixed(1) + 'deg) scale(' + scale + ')';
      h.el.style.opacity = Math.min(1, h.life * 1.2).toFixed(3);
    }

    raf = window.requestAnimationFrame(tick);
  }

  function syncHover(target) {
    var hit = target && target.closest ? target.closest(INTERACTIVE) : null;
    var isText = !!hit && /^(INPUT|TEXTAREA|SELECT)$/.test(hit.tagName);
    layer.classList.toggle('is-hover', !!hit && !isText);
    layer.classList.toggle('is-text', isText);
  }

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!visible) {
      visible = true;
      rx = mx; ry = my;
      layer.classList.add('is-visible');
    }
    var dx = mx - lastX, dy = my - lastY;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 5) {
      addParticle(mx, my);
      if (dist > 26) addParticle(mx, my);
      if (Math.random() < 0.28) addHeart(mx, my, { spread: 16 });
      lastX = mx; lastY = my;
    }
  }, { passive: true });

  document.addEventListener('pointerover', function (e) { syncHover(e.target); }, { passive: true });
  document.addEventListener('pointerout', function (e) { syncHover(e.relatedTarget); }, { passive: true });

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    layer.classList.add('is-down');
    addRipple(e.clientX, e.clientY);
    heartBurst(e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener('pointerup', function () { layer.classList.remove('is-down'); }, { passive: true });
  document.addEventListener('pointercancel', function () { layer.classList.remove('is-down'); }, { passive: true });

  document.addEventListener('mouseleave', function () { visible = false; layer.classList.remove('is-visible'); });
  document.addEventListener('mouseenter', function () { visible = true; layer.classList.add('is-visible'); });
  window.addEventListener('blur', function () { layer.classList.remove('is-visible', 'is-down'); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (raf) window.cancelAnimationFrame(raf);
      raf = null;
      layer.classList.remove('is-visible');
    } else if (!raf) {
      raf = window.requestAnimationFrame(tick);
    }
  });

  raf = window.requestAnimationFrame(tick);
})();
