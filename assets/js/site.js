/* ============================================================
   站点公共脚本：导航、主题、搜索、阅读进度、代码复制、语法着色
   无第三方依赖，可直接用于 GitHub Pages
   ============================================================ */
(function () {
  'use strict';

  var CHAPTERS = [
    { no: '01', title: '深度学习简介', desc: '从人工智能到深度学习，理解特征学习、典型模型与发展脉络。', url: 'chapters/01-intro.html', icon: '✦', tag: '入门' },
    { no: '02', title: 'PyTorch 基本使用', desc: '张量、索引变形、自动微分与线性回归的完整训练流程。', url: 'chapters/02-pytorch.html', icon: '◧', tag: '工具' },
    { no: '03', title: '神经网络基础', desc: '神经元、激活函数、损失函数、反向传播、优化器与正则化。', url: 'chapters/03-neural-network.html', icon: '◎', tag: '核心' },
    { no: '04', title: '卷积神经网络', desc: '图像基础、卷积与池化计算、特征图尺寸与 CIFAR-10 分类。', url: 'chapters/04-cnn.html', icon: '▦', tag: '视觉' },
    { no: '05', title: '循环神经网络', desc: '序列建模、词嵌入、RNN 原理与歌词生成实战。', url: 'chapters/05-rnn.html', icon: '↻', tag: '序列' },
    { no: '06', title: '配套代码索引', desc: '按天整理的 42 个 PyTorch 示例代码，可直接在本地运行。', url: 'code.html', icon: '⌘', tag: '实战' },
    { no: '07', title: '核心概念速查手册', desc: '训练循环、API、公式、形状推导与报错排查，一页查全。', url: 'cheatsheet.html', icon: '⚡', tag: '工具' }
  ];

  // 搜索索引：标题 / 链接 / 关键词，Ctrl+K 或点击顶部搜索框打开
  var SEARCH_INDEX = [
    { t: '深度学习是什么', u: 'chapters/01-intro.html#what', k: '机器学习 子集 特征学习 定义' },
    { t: '传统机器学习 vs 深度学习', u: 'chapters/01-intro.html#compare', k: '人工特征 自动提取 黑盒' },
    { t: '深度学习的四个特点', u: 'chapters/01-intro.html#features', k: '多层非线性 大数据 GPU 可解释性' },
    { t: '常见模型图谱', u: 'chapters/01-intro.html#models', k: 'CNN RNN GAN Transformer 自编码器 强化学习' },
    { t: '发展历史时间线', u: 'chapters/01-intro.html#history', k: '图灵 深蓝 AlexNet AlphaGo 大模型' },
    { t: '张量的创建与类型', u: 'chapters/02-pytorch.html#tensor', k: 'torch.tensor arange linspace zeros ones dtype' },
    { t: '张量与 NumPy 互转', u: 'chapters/02-pytorch.html#numpy', k: 'numpy from_numpy item 共享内存' },
    { t: '张量运算：加减乘除与矩阵乘法', u: 'chapters/02-pytorch.html#ops', k: 'add sub mul matmul 点乘 广播' },
    { t: '索引、形状与拼接', u: 'chapters/02-pytorch.html#shape', k: 'reshape squeeze transpose permute cat stack view' },
    { t: '自动微分 autograd', u: 'chapters/02-pytorch.html#autograd', k: 'requires_grad backward grad zero_ detach' },
    { t: '线性回归完整案例', u: 'chapters/02-pytorch.html#linear-regression', k: 'DataLoader MSELoss SGD 训练循环' },
    { t: '神经元与前向传播', u: 'chapters/03-neural-network.html#neuron', k: '加权求和 激活值 输入层 隐藏层 输出层' },
    { t: '激活函数：Sigmoid / Tanh / ReLU / Softmax', u: 'chapters/03-neural-network.html#activation', k: '非线性 梯度消失 死亡relu 多分类' },
    { t: '交互演示：神经元计算器', u: 'chapters/03-neural-network.html#neuron-demo', k: '权重 偏置 激活函数 可视化' },
    { t: '参数初始化方法', u: 'chapters/03-neural-network.html#init', k: '均匀分布 正态分布 全零 kaiming xavier' },
    { t: '搭建网络与参数量计算', u: 'chapters/03-neural-network.html#build', k: 'nn.Module Linear Sequential.parameters' },
    { t: '损失函数：交叉熵与 MSE', u: 'chapters/03-neural-network.html#loss', k: 'CrossEntropyLoss BCELoss L1Loss MSELoss SmoothL1' },
    { t: '梯度下降与 epoch / batch / iteration', u: 'chapters/03-neural-network.html#gd', k: 'BGD SGD Mini-batch 学习率' },
    { t: '反向传播算法', u: 'chapters/03-neural-network.html#backprop', k: '链式法则 梯度 计算图' },
    { t: '交互演示：梯度下降实验室', u: 'chapters/03-neural-network.html#gd-demo', k: '学习率 收敛 损失曲线' },
    { t: '优化器：Momentum / AdaGrad / RMSProp / Adam', u: 'chapters/03-neural-network.html#optimizer', k: '指数加权平均 动量 自适应学习率' },
    { t: '学习率衰减策略', u: 'chapters/03-neural-network.html#lr', k: 'StepLR ExponentialLR 指定间隔' },
    { t: '正则化：Dropout 与批量归一化', u: 'chapters/03-neural-network.html#regularization', k: '过拟合 随机失活 BatchNorm' },
    { t: '图像基础与通道', u: 'chapters/04-cnn.html#image', k: '像素 RGB HWC matplotlib' },
    { t: '卷积层计算过程', u: 'chapters/04-cnn.html#conv', k: '卷积核 点积 特征图 多通道' },
    { t: '交互演示：卷积核实验室', u: 'chapters/04-cnn.html#conv-demo', k: '边缘检测 锐化 模糊 浮雕' },
    { t: 'Padding 与 Stride', u: 'chapters/04-cnn.html#padding', k: '填充 步长 特征图尺寸公式' },
    { t: '池化层', u: 'chapters/04-cnn.html#pooling', k: '最大池化 平均池化 降维 MaxPool2d' },
    { t: 'CIFAR-10 图像分类案例', u: 'chapters/04-cnn.html#cifar', k: 'torchvision 数据集 训练 测试 准确率' },
    { t: 'RNN 与序列数据', u: 'chapters/05-rnn.html#rnn', k: '时间步 隐藏状态 记忆 自然语言处理' },
    { t: '词嵌入层 Embedding', u: 'chapters/05-rnn.html#embedding', k: '词表 索引 词向量 语义 降维' },
    { t: 'RNN 计算原理与 PyTorch API', u: 'chapters/05-rnn.html#rnn-layer', k: 'h_t tanh nn.RNN 输出 隐藏状态' },
    { t: '交互演示：RNN 时间步展开', u: 'chapters/05-rnn.html#rnn-demo', k: '序列 展开 隐状态 逐步计算' },
    { t: '歌词生成实战', u: 'chapters/05-rnn.html#lyrics', k: '文本生成 Dataset CrossEntropyLoss 预测' },
    { t: '配套代码索引', u: 'code.html', k: '示例 代码 day01 day07 下载 运行' },
    { t: '训练循环万能模板', u: 'cheatsheet.html#loop', k: '前向 损失 zero_grad backward step eval' },
    { t: '张量操作 API 速查', u: 'cheatsheet.html#tensor', k: 'reshape unsqueeze permute cat matmul item' },
    { t: '激活函数与损失函数速查', u: 'cheatsheet.html#activation', k: 'ReLU Sigmoid Softmax CrossEntropy MSELoss' },
    { t: '优化器与学习率调度', u: 'cheatsheet.html#optimizer', k: 'Adam SGD StepLR weight_decay' },
    { t: 'CNN 形状推导公式', u: 'cheatsheet.html#cnn', k: '输出尺寸 padding stride kernel 参数量' },
    { t: 'RNN 形状速查', u: 'cheatsheet.html#rnn', k: 'batch_first hidden_size Embedding vocab_size' },
    { t: '常见报错排查', u: 'cheatsheet.html#debug', k: 'shape mismatch nan loss不下降 梯度None' }
  ];

  var root = document.documentElement;
  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };

  /* ---------- 主题 ---------- */
  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem('dl-theme'); } catch (e) {}
    if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
    var btn = $('#theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('dl-theme', next); } catch (e) {}
        btn.textContent = next === 'dark' ? '☀' : '☾';
        document.dispatchEvent(new CustomEvent('themechange', { detail: next }));
      });
      btn.textContent = root.getAttribute('data-theme') === 'dark' ? '☀' : '☾';
    }
  }

  /* ---------- 侧边栏章节导航 ---------- */
  function initSidebar() {
    var host = $('#chapter-nav');
    if (!host) return;
    var current = location.pathname.split('/').pop() || 'index.html';
    var html = '<p class="side-title">课程目录</p><ul class="side-list">';
    CHAPTERS.forEach(function (c) {
      var active = c.url.split('/').pop() === current;
      html += '<li><a href="' + (location.pathname.indexOf('/chapters/') >= 0 ? '../' : '') + c.url + '"' + (active ? ' class="active"' : '') + '>' +
        '<span class="num">' + c.no + '</span><span>' + c.title + '</span></a></li>';
    });
    html += '</ul>';
    host.innerHTML = html;
  }

  /* ---------- 顶部导航高亮 ---------- */
  function initTopNav() {
    var path = location.pathname;
    $$('.top-nav a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href === 'index.html' && (path.endsWith('index.html') || path.endsWith('/'))) a.classList.add('active');
      else if (href !== 'index.html' && path.indexOf(href.replace(/^\.\//, '')) >= 0) a.classList.add('active');
    });
  }

  /* ---------- 阅读进度与目录高亮 ---------- */
  function initProgress() {
    var bar = $('#progress-bar');
    function update() {
      if (!bar) return;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + '%';
      var links = $$('.toc-list a');
      if (!links.length) return;
      var pos = window.scrollY + 140;
      var active = null;
      links.forEach(function (a) {
        var id = (a.getAttribute('href') || '').slice(1);
        var el = id && document.getElementById(id);
        if (el && el.offsetTop <= pos) active = a;
      });
      links.forEach(function (a) { a.classList.remove('active'); });
      if (active) active.classList.add('active');
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ---------- 搜索 ---------- */
  function initSearch() {
    var modal = $('#search-modal');
    var input = $('#search-input');
    var results = $('#search-results');
    if (!modal || !input || !results) return;

    function basePrefix() {
      return location.pathname.indexOf('/chapters/') >= 0 ? '../' : '';
    }
    function render(q) {
      q = (q || '').trim().toLowerCase();
      var items = SEARCH_INDEX;
      if (q) {
        items = items.filter(function (it) { return (it.t + ' ' + it.k).toLowerCase().indexOf(q) >= 0; });
      }
      if (!items.length) {
        results.innerHTML = '<div class="search-empty">没有找到相关内容，换个关键词试试</div>';
        return;
      }
      results.innerHTML = items.slice(0, 12).map(function (it) {
        return '<a class="search-result" href="' + basePrefix() + it.u + '"><b>' + it.t + '</b><span>' + it.k + '</span></a>';
      }).join('');
    }
    function open() { modal.classList.add('open'); input.value = ''; render(''); input.focus(); }
    function close() { modal.classList.remove('open'); }

    $$('.search-trigger').forEach(function (b) { b.addEventListener('click', open); });
    var closeBtn = $('#search-close');
    if (closeBtn) closeBtn.addEventListener('click', close);
    input.addEventListener('input', function () { render(input.value); });
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
      if (e.key === 'Escape') close();
    });
  }

  /* ---------- 代码复制与轻量语法着色 ---------- */
  function highlight(code) {
    var escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    var patterns = [
      { cls: 'tok-com', re: /#[^\n]*/g },
      { cls: 'tok-str', re: /("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g },
      { cls: 'tok-kw', re: /\b(False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\b/g },
      { cls: 'tok-fn', re: /\b([a-zA-Z_]\w*)(?=\()/g },
      { cls: 'tok-num', re: /\b(\d+\.?\d*)\b/g }
    ];
    // 用占位符逐层替换，避免二次着色
    var slots = [];
    patterns.forEach(function (p) {
      escaped = escaped.replace(p.re, function (m) {
        // 已着色区域不再处理
        if (m.indexOf('@@SLOT') >= 0) return m;
        slots.push('<span class="' + p.cls + '">' + m + '</span>');
        return '@@SLOT' + (slots.length - 1) + '@@';
      });
    });
    return escaped.replace(/@@SLOT(\d+)@@/g, function (_, i) { return slots[Number(i)]; });
  }

  function initCode() {
    $$('.code-block pre code').forEach(function (code) {
      var raw = code.textContent;
      code.innerHTML = highlight(raw);
      var block = code.closest('.code-block');
      if (!block || $('.copy-btn', block)) return;
      var btn = document.createElement('button');
      btn.className = 'copy-btn';
      btn.type = 'button';
      btn.textContent = '复制';
      var head = $('.code-head', block) || block;
      head.appendChild(btn);
      btn.addEventListener('click', function () {
        var text = code.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { btn.textContent = '已复制 ✓'; setTimeout(function () { btn.textContent = '复制'; }, 1600); });
        } else {
          var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); btn.textContent = '已复制 ✓'; setTimeout(function () { btn.textContent = '复制'; }, 1600); } catch (e) {}
          document.body.removeChild(ta);
        }
      });
    });
  }

  /* ---------- 移动端菜单 ---------- */
  function initMenu() {
    var btn = $('#menu-btn');
    var side = $('.sidebar');
    if (!btn || !side) return;
    btn.addEventListener('click', function () {
      var hidden = side.style.display === 'none';
      side.style.display = hidden ? 'block' : 'none';
    });
  }

  /* ---------- 首页学习进度打卡 ---------- */
  function initTracker() {
    var host = $('#progress-tracker');
    if (!host) return;
    var lessons = CHAPTERS.filter(function (c) { return c.url.indexOf('chapters/') === 0; });
    var done = {};
    try { done = JSON.parse(localStorage.getItem('dl-progress') || '{}') || {}; } catch (e) { done = {}; }

    function render() {
      host.innerHTML = lessons.map(function (c, i) {
        var checked = done[c.url] ? ' checked' : '';
        return '<label class="tracker-row' + (done[c.url] ? ' done' : '') + '">' +
          '<input type="checkbox" data-i="' + i + '"' + checked + '>' +
          '<a href="' + c.url + '">' + c.no + '　' + c.title + '</a>' +
          '<span class="tracker-tag">' + c.tag + '</span></label>';
      }).join('');
      var count = lessons.filter(function (c) { return done[c.url]; }).length;
      var label = $('#tracker-count');
      if (label) label.textContent = count + ' / ' + lessons.length + ' 已完成';
      $$('input[type="checkbox"]', host).forEach(function (box) {
        box.addEventListener('change', function () {
          var c = lessons[parseInt(this.dataset.i, 10)];
          if (this.checked) done[c.url] = true; else delete done[c.url];
          try { localStorage.setItem('dl-progress', JSON.stringify(done)); } catch (e) {}
          render();
        });
      });
    }
    render();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initTracker();
    initSidebar();
    initTopNav();
    initProgress();
    initSearch();
    initCode();
    initMenu();
  });
})();
