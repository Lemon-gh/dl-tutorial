/* ============================================================
   首页神经网络 3D 动画（Three.js r128 · 增强版）
   - 分层节点 + 发光光晕 + 数据流光带 + 逐边点亮
   - 星空粒子、点击冲击波、悬停查看神经元信息
   - 速度控制 / 暂停、主题联动、减少动态偏好、WebGL 降级
   ============================================================ */
(function () {
  'use strict';

  var host = document.getElementById('network-3d');
  var card = document.querySelector('.network-card');
  if (!host || !card || typeof THREE === 'undefined') return;

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }
  function supportsWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) { return false; }
  }
  if (!supportsWebGL()) return;

  var scene, camera, renderer, group, raycaster, clock;
  var nodeMeshes = [], nodeHalos = [], materials = {}, edges = [], pulses = [], stars;
  var edgeLine, edgeColorAttr, burstRing, tooltip;
  var pointerNDC = new THREE.Vector2(2, 2);
  var pointerPx = { x: 0, y: 0 }, hovered = null;
  var pointer = { x: 0, y: 0 }, target = { x: 0, y: 0 };
  var speedFactor = 1, paused = false, burstUntil = 0;
  var rootEl = document.documentElement, fxGrid = null, fxFrame = 0;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var layerSizes = [4, 5, 4, 2];
  var layerX = [-4.6, -1.55, 1.55, 4.6];
  var layerNames = ['输入层', '隐藏层 1', '隐藏层 2', '输出层'];
  var baseLineColor, hotLineColor;

  /* ---------- 生成柔光贴图（无需外部图片） ---------- */
  function glowTexture() {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,.75)');
    g.addColorStop(0.6, 'rgba(255,255,255,.16)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  var glowMap;

  function makeNodes() {
    nodeMeshes = [];
    nodeHalos = [];
    var primary = cssVar('--primary') || '#3457d5';
    var accent = cssVar('--accent') || '#0d9488';
    materials.hidden = new THREE.MeshPhongMaterial({ color: primary, emissive: primary, emissiveIntensity: 0.3, shininess: 90 });
    materials.output = new THREE.MeshPhongMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.42, shininess: 110 });

    var sphere = new THREE.SphereGeometry(0.23, 24, 16);
    layerSizes.forEach(function (count, layerIndex) {
      for (var i = 0; i < count; i++) {
        var spread = (i - (count - 1) / 2) * (count === 2 ? 1.7 : 1.15);
        var z = Math.sin(i * 1.7 + layerIndex * 2.1) * 0.55;
        var isOutput = layerIndex === layerSizes.length - 1;
        var mesh = new THREE.Mesh(sphere, isOutput ? materials.output : materials.hidden);
        mesh.position.set(layerX[layerIndex], spread, z);
        mesh.userData = {
          layer: layerIndex,
          index: i,
          phase: i * 0.9 + layerIndex * 1.3,
          value: (Math.sin(i * 2.3 + layerIndex * 1.7) + 1) / 2
        };
        group.add(mesh);
        nodeMeshes.push(mesh);

        var halo = new THREE.Sprite(new THREE.SpriteMaterial({
          map: glowMap,
          color: isOutput ? accent : primary,
          transparent: true,
          opacity: isOutput ? 0.65 : 0.42,
          depthWrite: false
        }));
        halo.position.copy(mesh.position);
        halo.scale.setScalar(isOutput ? 1.35 : 1.1);
        group.add(halo);
        nodeHalos.push(halo);
        mesh.userData.halo = halo;
      }
    });
  }

  function nodeIndex(layer, i) {
    var offset = 0;
    for (var l = 0; l < layer; l++) offset += layerSizes[l];
    return offset + i;
  }

  function makeEdges() {
    edges = [];
    var positions = [];
    for (var l = 0; l < layerSizes.length - 1; l++) {
      for (var a = 0; a < layerSizes[l]; a++) {
        for (var b = 0; b < layerSizes[l + 1]; b++) {
          var from = nodeMeshes[nodeIndex(l, a)].position;
          var to = nodeMeshes[nodeIndex(l + 1, b)].position;
          edges.push({ from: from, to: to });
          positions.push(from.x, from.y, from.z, to.x, to.y, to.z);
        }
      }
    }
    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    var colors = new Float32Array(positions.length);
    baseLineColor = new THREE.Color(cssVar('--primary') || '#3457d5').multiplyScalar(0.55);
    hotLineColor = new THREE.Color(cssVar('--accent') || '#0d9488');
    for (var i = 0; i < edges.length; i++) {
      colors.set([baseLineColor.r, baseLineColor.g, baseLineColor.b, baseLineColor.r, baseLineColor.g, baseLineColor.b], i * 6);
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    edgeColorAttr = geometry.getAttribute('color');
    materials.edge = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72 });
    edgeLine = new THREE.LineSegments(geometry, materials.edge);
    group.add(edgeLine);
  }

  function makeStars() {
    var positions = [];
    for (var i = 0; i < 220; i++) {
      positions.push((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 11, -2 - Math.random() * 6);
    }
    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    materials.stars = new THREE.PointsMaterial({
      color: cssVar('--primary') || '#3457d5',
      size: 0.035,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });
    stars = new THREE.Points(geometry, materials.stars);
    scene.add(stars);
  }

  function makePulses() {
    pulses = [];
    var accent = cssVar('--accent') || '#0d9488';
    materials.pulse = new THREE.SpriteMaterial({ map: glowMap, color: accent, transparent: true, opacity: 0.95, depthWrite: false });
    materials.trails = [0.5, 0.28, 0.13].map(function (op) {
      return new THREE.SpriteMaterial({ map: glowMap, color: accent, transparent: true, opacity: op, depthWrite: false });
    });

    for (var i = 0; i < 18; i++) {
      var sprite = new THREE.Sprite(materials.pulse);
      sprite.scale.setScalar(0.48);
      group.add(sprite);
      var trail = materials.trails.map(function (m) {
        var s = new THREE.Sprite(m);
        group.add(s);
        return s;
      });
      pulses.push({
        sprite: sprite,
        trail: trail,
        edge: Math.floor(Math.random() * edges.length),
        t: Math.random(),
        speed: 0.11 + Math.random() * 0.15
      });
    }
  }

  function makeBurstRing() {
    burstRing = new THREE.Mesh(
      new THREE.RingGeometry(0.4, 0.44, 48),
      new THREE.MeshBasicMaterial({ color: cssVar('--accent') || '#0d9488', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    burstRing.position.set(0, 0, 0.6);
    scene.add(burstRing);
  }

  function pickEdge(p, stagger) {
    p.edge = Math.floor(Math.random() * edges.length);
    p.t = stagger ? -Math.random() * 0.5 : -Math.random() * 0.25;
    p.speed = 0.11 + Math.random() * 0.15;
  }

  function updateTheme() {
    var primary = cssVar('--primary') || '#3457d5';
    var accent = cssVar('--accent') || '#0d9488';
    if (!materials.hidden) return;
    materials.hidden.color.set(primary);
    materials.hidden.emissive.set(primary);
    materials.output.color.set(accent);
    materials.output.emissive.set(accent);
    materials.pulse.color.set(accent);
    materials.trails.forEach(function (m) { m.color.set(accent); });
    materials.stars.color.set(primary);
    burstRing.material.color.set(accent);
    baseLineColor.set(primary).multiplyScalar(0.55);
    hotLineColor.set(accent);
    nodeMeshes.forEach(function (mesh, i) {
      if (nodeHalos[i]) nodeHalos[i].material.color.set(mesh.userData.layer === layerSizes.length - 1 ? accent : primary);
    });
  }

  function updateEdges() {
    var arr = edgeColorAttr.array;
    for (var i = 0; i < edges.length; i++) {
      arr[i * 6] = arr[i * 6 + 3] = baseLineColor.r;
      arr[i * 6 + 1] = arr[i * 6 + 4] = baseLineColor.g;
      arr[i * 6 + 2] = arr[i * 6 + 5] = baseLineColor.b;
    }
    pulses.forEach(function (p) {
      if (p.t < 0 || p.t > 1) return;
      var glow = Math.sin(Math.PI * p.t);
      var i = p.edge * 6;
      arr[i] += (hotLineColor.r - arr[i]) * glow;
      arr[i + 1] += (hotLineColor.g - arr[i + 1]) * glow;
      arr[i + 2] += (hotLineColor.b - arr[i + 2]) * glow;
      arr[i + 3] += (hotLineColor.r - arr[i + 3]) * glow;
      arr[i + 4] += (hotLineColor.g - arr[i + 4]) * glow;
      arr[i + 5] += (hotLineColor.b - arr[i + 5]) * glow;
    });
    edgeColorAttr.needsUpdate = true;
  }

  function showTooltip(mesh) {
    if (!tooltip) return;
    if (!mesh) { tooltip.classList.remove('show'); return; }
    var d = mesh.userData;
    tooltip.innerHTML = '<b>' + layerNames[d.layer] + ' · 神经元 ' + (d.index + 1) + '</b><span>模拟激活值 ' + d.value.toFixed(3) + '</span>';
    tooltip.style.left = Math.min(pointerPx.x + 14, host.clientWidth - 168) + 'px';
    tooltip.style.top = Math.max(8, pointerPx.y - 46) + 'px';
    tooltip.classList.add('show');
  }

  function animate() {
    requestAnimationFrame(animate);
    if (paused || document.hidden) return;

    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;
    var boost = t < burstUntil ? 2.4 : 1;

    if (!reduceMotion) {
      if (stars) stars.rotation.y += dt * 0.012;
      target.x = pointer.x * 0.3;
      target.y = pointer.y * 0.18;
      group.rotation.y += (target.y + Math.sin(t * 0.2) * 0.12 - group.rotation.y) * 0.04;
      group.rotation.x += (-target.x + Math.cos(t * 0.16) * 0.06 - group.rotation.x) * 0.04;

      nodeMeshes.forEach(function (mesh, i) {
        var s = 1 + Math.sin(t * 1.8 + mesh.userData.phase) * 0.09;
        if (mesh === hovered) s *= 1.4;
        mesh.scale.setScalar(s);
        if (nodeHalos[i]) {
          nodeHalos[i].scale.setScalar((mesh.userData.layer === layerSizes.length - 1 ? 1.35 : 1.1) * (1 + Math.sin(t * 1.3 + i * 0.5) * 0.12) * (mesh === hovered ? 1.35 : 1));
        }
      });

      pulses.forEach(function (p) {
        p.t += p.speed * dt * speedFactor * boost;
        if (p.t > 1) pickEdge(p, false);
        var e = edges[p.edge];
        var visible = p.t >= 0;
        p.sprite.visible = visible;
        p.trail.forEach(function (s) { s.visible = visible; });
        if (!visible) return;
        p.sprite.position.lerpVectors(e.from, e.to, p.t);
        p.trail.forEach(function (s, k) {
          var back = Math.max(0, p.t - (k + 1) * 0.045);
          s.position.lerpVectors(e.from, e.to, back);
          s.scale.setScalar(0.34 - k * 0.07);
        });
      });
      updateEdges();

      // 把 3D 信号流的热度映射到全站背景：网格、极光与光带随脉冲呼吸
      if ((fxFrame++ % 3) === 0) {
        var activity = 0;
        for (var pi = 0; pi < pulses.length; pi++) {
          var pt = pulses[pi].t;
          if (pt > 0 && pt < 1) activity += Math.sin(Math.PI * pt);
        }
        activity = Math.min(1, activity / 16);
        var fxPulse = Math.min(1, 0.22 + activity * 0.78 + (t < burstUntil ? 0.3 : 0));
        rootEl.style.setProperty('--fx-pulse', fxPulse.toFixed(3));
      }

      if (burstRing.material.opacity > 0.001) {
        burstRing.scale.multiplyScalar(1 + dt * 3.2);
        burstRing.material.opacity = Math.max(0, burstRing.material.opacity - dt * 0.55);
      }

      // 悬停检测
      scene.updateMatrixWorld();
      raycaster.setFromCamera(pointerNDC, camera);
      var hits = raycaster.intersectObjects(nodeMeshes, false);
      hovered = hits.length ? hits[0].object : null;
      showTooltip(hovered);
    }

    renderer.render(scene, camera);
  }

  function resize() {
    if (!renderer || !camera) return;
    var w = host.clientWidth || 420;
    var h = host.clientHeight || 300;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function bindControls() {
    var buttons = document.querySelectorAll('.network-controls [data-speed]');
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        speedFactor = parseFloat(b.getAttribute('data-speed'));
        buttons.forEach(function (x) { x.classList.toggle('active', x === b); });
      });
    });
    var pause = document.getElementById('net-pause');
    if (pause) {
      pause.addEventListener('click', function () {
        paused = !paused;
        pause.textContent = paused ? '▶ 播放' : 'Ⅱ 暂停';
        pause.classList.toggle('active', paused);
      });
    }
  }

  function init() {
    try {
      fxGrid = document.createElement('div');
      fxGrid.className = 'home-fx-grid';
      fxGrid.setAttribute('aria-hidden', 'true');
      document.body.appendChild(fxGrid);

      glowMap = glowTexture();
      raycaster = new THREE.Raycaster();

      scene = new THREE.Scene();
      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      var keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
      keyLight.position.set(4, 6, 8);
      scene.add(keyLight);
      var fillLight = new THREE.PointLight(0xffffff, 0.45);
      fillLight.position.set(-5, -3, 6);
      scene.add(fillLight);

      camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0.1, 13.5);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      host.appendChild(renderer.domElement);

      group = new THREE.Group();
      scene.add(group);

      makeNodes();
      makeEdges();
      makePulses();
      makeStars();
      makeBurstRing();

      tooltip = document.createElement('div');
      tooltip.className = 'network-tooltip';
      host.appendChild(tooltip);

      clock = new THREE.Clock();
      resize();
      card.classList.add('is-3d');
      var mode = document.getElementById('network-mode');
      if (mode) mode.textContent = ' · 3D 信号流 · 悬停查看 · 点击触发';
      host.setAttribute('role', 'img');
      host.setAttribute('aria-label', '分层神经网络 3D 动画，信号沿连接逐层传播，可悬停查看神经元');

      if (window.ResizeObserver) new ResizeObserver(resize).observe(host);
      else window.addEventListener('resize', resize);

      host.addEventListener('pointermove', function (e) {
        var rect = host.getBoundingClientRect();
        pointerPx.x = e.clientX - rect.left;
        pointerPx.y = e.clientY - rect.top;
        pointer.x = (pointerPx.x / rect.width) * 2 - 1;
        pointer.y = (pointerPx.y / rect.height) * 2 - 1;
        pointerNDC.set(pointer.x, -pointer.y);
      });
      document.addEventListener('pointermove', function (e) {
        if (reduceMotion) return;
        var nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        var ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
        rootEl.style.setProperty('--fx-shift-x', (nx * 24).toFixed(1) + 'px');
        rootEl.style.setProperty('--fx-shift-y', (-ny * 18).toFixed(1) + 'px');
      }, { passive: true });
      host.addEventListener('pointerleave', function () {
        pointer.x = pointer.y = 0;
        pointerNDC.set(2, 2);
        hovered = null;
        showTooltip(null);
      });
      host.addEventListener('click', function () {
        burstUntil = clock.elapsedTime + 1.5;
        burstRing.scale.setScalar(1);
        burstRing.material.opacity = 0.8;
        pulses.forEach(function (p, i) { if (i < 12) pickEdge(p, true); });
      });

      bindControls();
      document.addEventListener('themechange', updateTheme);
      document.addEventListener('visibilitychange', function () { clock.getDelta(); });

      animate();
    } catch (err) {
      if (renderer && renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      if (tooltip && tooltip.parentNode) tooltip.parentNode.removeChild(tooltip);
      if (fxGrid && fxGrid.parentNode) fxGrid.parentNode.removeChild(fxGrid);
      card.classList.remove('is-3d');
      console.warn('3D 神经网络初始化失败，已回退到静态插图：', err);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
