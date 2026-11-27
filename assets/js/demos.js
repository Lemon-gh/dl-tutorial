/* ============================================================
   交互式教学演示：神经元 / 激活函数 / 梯度下降 / 卷积 / RNN
   全部使用原生 JS + SVG，无外部依赖
   ============================================================ */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var round = function (n, d) { var p = Math.pow(10, d || 2); return Math.round(n * p) / p; };

  /* ---------- 1. 神经元计算器 ---------- */
  function initNeuron() {
    var out = $('#neuron-output');
    if (!out) return;
    var ids = ['x1', 'x2', 'w1', 'w2', 'b'];
    function act(name, z) {
      switch (name) {
        case 'sigmoid': return 1 / (1 + Math.exp(-z));
        case 'tanh': return Math.tanh(z);
        case 'relu': return Math.max(0, z);
        case 'leaky': return z > 0 ? z : 0.01 * z;
        default: return z;
      }
    }
    function update() {
      var v = {};
      ids.forEach(function (k) {
        v[k] = parseFloat($('#neuron-' + k).value);
        var lab = $('#neuron-' + k + '-val');
        if (lab) lab.textContent = v[k].toFixed(1);
      });
      var a = $('#neuron-act').value;
      var z = v.w1 * v.x1 + v.w2 * v.x2 + v.b;
      var y = act(a, z);
      out.textContent = round(y, 4);
      $('#neuron-z').textContent = round(z, 3);
      $('#neuron-formula').textContent = a + '(' + v.w1 + '×' + v.x1 + ' + ' + v.w2 + '×' + v.x2 + ' + ' + v.b + ') = ' + round(y, 4);
      ['w1', 'w2'].forEach(function (k, i) {
        var line = $('#edge-' + k);
        var label = $('#label-' + k);
        if (line) {
          line.setAttribute('stroke-width', Math.max(1.2, Math.abs(v[k]) * 1.6));
          line.setAttribute('stroke', v[k] >= 0 ? 'var(--primary)' : 'var(--accent)');
        }
        if (label) label.textContent = 'w' + (i + 1) + ' = ' + v[k];
      });
    }
    ids.forEach(function (k) { $('#neuron-' + k).addEventListener('input', update); });
    $('#neuron-act').addEventListener('change', update);
    update();
  }

  /* ---------- 2. 激活函数曲线 ---------- */
  function initActChart() {
    var svg = $('#act-chart');
    if (!svg) return;
    var fns = {
      sigmoid: function (x) { return 1 / (1 + Math.exp(-x)); },
      tanh: function (x) { return Math.tanh(x); },
      relu: function (x) { return Math.max(0, x); },
      leaky: function (x) { return x > 0 ? x : 0.01 * x; }
    };
    function draw(name) {
      var W = 560, H = 240, pad = 28;
      var sx = function (x) { return pad + (x + 5) / 10 * (W - 2 * pad); };
      var sy = function (y) { return H - pad - (y + 1.2) / 2.4 * (H - 2 * pad); };
      var path = '';
      for (var i = 0; i <= 200; i++) {
        var x = -5 + i / 20;
        var y = fns[name](x);
        path += (i ? ' L ' : 'M ') + round(sx(x), 2) + ' ' + round(sy(Math.max(-1.2, Math.min(1.2, y))), 2);
      }
      var grid = '';
      [-4, -2, 0, 2, 4].forEach(function (x) { grid += '<line x1="' + sx(x) + '" y1="' + (H - pad) + '" x2="' + sx(x) + '" y2="' + pad + '" stroke="var(--border)" stroke-width="1"/>'; });
      [0, 0.5, 1].forEach(function (y) { grid += '<line x1="' + pad + '" y1="' + sy(y) + '" x2="' + (W - pad) + '" y2="' + sy(y) + '" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 4"/>'; });
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = grid +
        '<line x1="' + pad + '" y1="' + sy(0) + '" x2="' + (W - pad) + '" y2="' + sy(0) + '" stroke="var(--muted)" stroke-width="1.5"/>' +
        '<line x1="' + sx(0) + '" y1="' + pad + '" x2="' + sx(0) + '" y2="' + (H - pad) + '" stroke="var(--muted)" stroke-width="1.5"/>' +
        '<path d="' + path + '" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<text x="' + (W - pad) + '" y="' + (sy(0) - 8) + '" text-anchor="end" font-size="11" fill="var(--muted)">x</text>' +
        '<text x="' + (sx(0) + 8) + '" y="' + pad + '" font-size="11" fill="var(--muted)">f(x)</text>';
    }
    var sel = $('#act-select');
    sel.addEventListener('change', function () { draw(sel.value); });
    draw(sel.value);
  }

  /* ---------- 3. 梯度下降实验室 ---------- */
  function initGradient() {
    var svg = $('#gd-svg');
    if (!svg) return;
    var W = 580, H = 260, padL = 42, padR = 16, padT = 16, padB = 34;
    var w = 5.0, iter = 0, timer = null;
    var f = function (x) { return Math.pow(x - 2, 2) + 0.4 * Math.cos(3 * x); };
    var df = function (x) { return 2 * (x - 2) - 1.2 * Math.sin(3 * x); };
    var sx = function (x) { return padL + (x + 4) / 10 * (W - padL - padR); };
    var sy = function (y) { return H - padB - y / 38 * (H - padT - padB); };

    function drawCurve() {
      var d = '';
      for (var i = 0; i <= 200; i++) {
        var x = -4 + i / 20;
        d += (i ? ' L ' : 'M ') + round(sx(x), 2) + ' ' + round(sy(f(x)), 2);
      }
      var ticks = '';
      [-4, -2, 0, 2, 4, 6].forEach(function (x) {
        ticks += '<text x="' + sx(x) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="var(--muted)">' + x + '</text>';
      });
      return '<path d="' + d + '" fill="none" stroke="var(--primary)" stroke-width="2.5"/>' +
        '<line x1="' + padL + '" y1="' + sy(0) + '" x2="' + (W - padR) + '" y2="' + sy(0) + '" stroke="var(--border)"/>' + ticks;
    }
    function render() {
      var loss = f(w), grad = df(w);
      var px = sx(w), py = sy(loss);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = drawCurve() +
        '<line x1="' + px + '" y1="' + py + '" x2="' + px + '" y2="' + sy(0) + '" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 4"/>' +
        '<circle cx="' + px + '" cy="' + py + '" r="7" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>' +
        '<text x="' + Math.min(W - 8, px + 10) + '" y="' + Math.max(padT + 10, py - 10) + '" font-size="12" font-weight="700" fill="var(--accent)">w=' + round(w, 2) + '</text>';
      $('#gd-info').innerHTML = '<b>w = ' + round(w, 3) + '</b>　loss = ' + round(loss, 4) + '　grad = ' + round(grad, 3) + '　iter = ' + iter;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; $('#gd-auto').textContent = '自动演示'; } }
    function step() {
      var lr = parseFloat($('#gd-lr').value);
      w = w - lr * df(w);
      iter++;
      if (Math.abs(df(w)) < 0.005 || iter > 300) stop();
      render();
    }
    $('#gd-lr').addEventListener('input', function () { $('#gd-lr-val').textContent = parseFloat(this.value).toFixed(2); });
    $('#gd-step').addEventListener('click', function () { stop(); step(); });
    $('#gd-reset').addEventListener('click', function () { stop(); w = 5.0; iter = 0; render(); });
    $('#gd-auto').addEventListener('click', function () {
      if (timer) { stop(); return; }
      $('#gd-auto').textContent = '暂停';
      timer = setInterval(step, 140);
    });
    document.addEventListener('themechange', render);
    render();
  }

  /* ---------- 4. 卷积核实验室 ---------- */
  function initConv() {
    var grid = $('#conv-input');
    if (!grid) return;
    var kernels = {
      edge: { name: '边缘检测', m: [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]] },
      sharpen: { name: '锐化', m: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
      blur: { name: '均值模糊', m: [[1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9]] },
      emboss: { name: '浮雕', m: [[-2, -1, 0], [-1, 1, 1], [0, 1, 2]] }
    };
    var input = [
      0, 0, 255, 255, 0,
      0, 255, 255, 255, 0,
      255, 255, 255, 255, 255,
      0, 255, 255, 255, 0,
      0, 0, 255, 255, 0
    ];
    function color(v, min, max) {
      var t = Math.max(0, Math.min(1, (v - min) / (max - min)));
      var r, g, b;
      if (v >= 0) { r = 255; g = Math.round(255 - t * 110); b = Math.round(255 - t * 180); }
      else { r = Math.round(255 - t * 150); g = Math.round(255 - t * 70); b = 255; }
      return 'rgb(' + r + ',' + g + ',' + b + ')';
    }
    function renderInput() {
      grid.innerHTML = input.map(function (v, i) {
        return '<div class="cell editable" data-i="' + i + '" style="background:rgb(' + v + ',' + v + ',' + v + ')">' + (v === 255 ? '1' : '0') + '</div>';
      }).join('');
      $$('.cell', grid).forEach(function (cell) {
        cell.addEventListener('click', function () {
          var i = parseInt(this.dataset.i, 10);
          input[i] = input[i] === 0 ? 128 : input[i] === 128 ? 255 : 0;
          this.textContent = input[i] === 0 ? '0' : input[i] === 128 ? '·' : '1';
          this.style.background = 'rgb(' + input[i] + ',' + input[i] + ',' + input[i] + ')';
          renderOutput();
        });
      });
    }
    function renderOutput() {
      var key = $('#conv-kernel').value;
      var m = kernels[key].m;
      var out = [], min = Infinity, max = -Infinity;
      for (var r = 0; r < 3; r++) {
        for (var c = 0; c < 3; c++) {
          var sum = 0;
          for (var kr = 0; kr < 3; kr++) {
            for (var kc = 0; kc < 3; kc++) {
              sum += input[(r + kr) * 5 + (c + kc)] * m[kr][kc];
            }
          }
          out.push(sum); min = Math.min(min, sum); max = Math.max(max, sum);
        }
      }
      var target = $('#conv-output');
      target.innerHTML = out.map(function (v) {
        return '<div class="cell" style="background:' + color(v, min, max) + ';color:#26324a">' + Math.round(v) + '</div>';
      }).join('');
      $('#conv-info').textContent = '卷积核：' + kernels[key].name + '　输出 3×3，值域 [' + Math.round(min) + ', ' + Math.round(max) + ']';
      $('#conv-kernel-grid').innerHTML = m.map(function (row) {
        return row.map(function (v) {
          var text = Math.abs(v - 1 / 9) < 1e-6 ? '1/9' : String(v);
          return '<div class="cell" style="background:var(--surface-2);color:var(--text);font-size:11px">' + text + '</div>';
        }).join('');
      }).join('');
    }
    $('#conv-kernel').addEventListener('change', renderOutput);
    $('#conv-reset').addEventListener('click', function () {
      input = [0, 0, 255, 255, 0, 0, 255, 255, 255, 0, 255, 255, 255, 255, 255, 0, 255, 255, 255, 0, 0, 0, 255, 255, 0];
      renderInput(); renderOutput();
    });
    renderInput(); renderOutput();
  }

  /* ---------- 5. RNN 时间步演示 ---------- */
  function initRNN() {
    var host = $('#rnn-steps');
    if (!host) return;
    var chars = ['我', '爱', '深', '度', '学', '习'];
    var hPrev = 0, timer = null;
    var states = [];
    // 用一组固定的“演示权重”模拟隐藏状态演化，仅用于直观理解
    chars.forEach(function (ch, idx) {
      var x = (ch.charCodeAt(0) % 7 - 3) / 3;
      var h = Math.tanh(0.8 * hPrev + 0.9 * x + 0.1);
      states.push({ ch: ch, x: round(x, 2), hPrev: round(hPrev, 3), h: round(h, 3), y: round((h + 1) / 2, 3) });
      hPrev = h;
    });
    host.innerHTML = chars.map(function (c, i) { return '<button data-i="' + i + '"' + (i === 0 ? ' class="active"' : '') + '>t=' + (i + 1) + '<br><small>' + c + '</small></button>'; }).join('');
    function show(i) {
      $$('button', host).forEach(function (b, j) { b.classList.toggle('active', i === j); });
      var s = states[i];
      $('#rnn-current').textContent = s.ch;
      $('#rnn-formula').textContent = 'h' + (i + 1) + ' = tanh(0.8 × ' + s.hPrev + ' + 0.9 × ' + s.x + ' + 0.1) = ' + s.h;
      $('#rnn-state').innerHTML = '<span class="pill">x' + (i + 1) + ' = ' + s.x + '</span><span class="pill">h' + (i === 0 ? 0 : i) + ' = ' + s.hPrev + '</span><span class="pill primary">h' + (i + 1) + ' = ' + s.h + '</span><span class="pill">y' + (i + 1) + ' ≈ ' + s.y + '</span>';
      var line = '';
      for (var t = 0; t < chars.length; t++) {
        line += '<g><rect x="' + (18 + t * 88) + '" y="34" width="62" height="44" rx="10" fill="' + (t === i ? 'var(--primary)' : 'var(--surface-3)') + '"/>' +
          '<text x="' + (49 + t * 88) + '" y="62" text-anchor="middle" font-size="16" font-weight="700" fill="' + (t === i ? '#fff' : 'var(--text)') + '">' + chars[t] + '</text>';
        if (t < chars.length - 1) line += '<path d="M ' + (80 + t * 88) + ' 56 L ' + (98 + t * 88) + ' 56" stroke="var(--primary)" stroke-width="2" marker-end="url(#arrow)"/>';
        line += '</g>';
      }
      $('#rnn-svg').setAttribute('viewBox', '0 0 550 105');
      $('#rnn-svg').innerHTML = '<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="var(--primary)"/></marker></defs>' +
        '<text x="18" y="20" font-size="12" fill="var(--muted)">时间步展开（点击方块切换）</text>' + line;
    }
    $$('button', host).forEach(function (b) { b.addEventListener('click', function () { if (timer) { clearInterval(timer); timer = null; $('#rnn-play').textContent = '播放序列'; } show(parseInt(this.dataset.i, 10)); }); });
    $('#rnn-play').addEventListener('click', function () {
      if (timer) { clearInterval(timer); timer = null; this.textContent = '播放序列'; return; }
      var i = 0; show(i); this.textContent = '暂停';
      timer = setInterval(function () { i++; if (i >= chars.length) { clearInterval(timer); timer = null; $('#rnn-play').textContent = '重新播放'; return; } show(i); }, 900);
    });
    show(0);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNeuron();
    initActChart();
    initGradient();
    initConv();
    initRNN();
  });
})();
