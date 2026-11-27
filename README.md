# 神经网络与深度学习 · 交互式网页教程

一份中文、开源、可交互的深度学习入门教程。内容根据「神经网络与深度学习」课程的课件与配套代码重新整理，包含 5 个核心章节、1 份速查手册、6 个浏览器内交互实验（含增强版 Three.js 3D 神经网络动画），以及 42 个可运行的 PyTorch 示例。每章末尾还有可立即上手的动手任务，首页提供本地保存的学习进度打卡。

**在线地址：https://lemon-gh.github.io/dl-tutorial/**

纯静态站点，无需后端；克隆后即可本地打开，已通过 GitHub Actions 自动部署到 GitHub Pages。

## 目录结构

```
dl-tutorial/
├── index.html                    # 首页 / 学习路线
├── chapters/                     # 01 简介 → 05 RNN 五个章节
│   ├── 01-intro.html
│   ├── 02-pytorch.html
│   ├── 03-neural-network.html
│   ├── 04-cnn.html
│   └── 05-rnn.html
├── cheatsheet.html               # 核心概念速查手册（API/公式/报错排查）
├── code.html                     # 42 个示例代码索引
├── code/day01 ~ day07/           # 可直接运行的 Python 示例
├── assets/css/style.css          # 全站样式（浅色/深色主题）
├── assets/js/site.js             # 导航、站内搜索、代码高亮、阅读进度
├── assets/js/demos.js            # 神经元 / 激活函数 / 梯度下降 / 卷积 / RNN 演示
├── assets/js/network3d.js        # 首页 Three.js 3D 神经网络动画
├── assets/js/cursor-fx.js        # 炫酷鼠标光标：光环 / 粒子拖尾 / 点击涟漪
├── assets/js/vendor/three.min.js # 本地 Three.js r128（无需 CDN）
├── .github/workflows/deploy.yml  # GitHub Pages 自动部署
├── .nojekyll                     # 让 Pages 直接托管原始静态文件
└── README.md
```

## 课程内容

| 章节 | 主题 | 关键内容 |
| --- | --- | --- |
| 01 | 深度学习简介 | 定义、与传统 ML 的区别、特点、模型图谱、发展史 |
| 02 | PyTorch 基本使用 | 张量创建与运算、索引变形、autograd、线性回归 |
| 03 | 神经网络基础 | 神经元、激活函数、初始化、损失函数、反向传播、优化器、正则化 |
| 04 | 卷积神经网络 | 图像基础、卷积与池化、Padding/Stride、CIFAR-10 分类 |
| 05 | 循环神经网络 | 词嵌入、RNN 原理、时间步展开、歌词生成 |
| 07 | 核心概念速查手册 | 训练循环、API 对照、CNN/RNN 形状推导、常见报错排查 |

交互实验：首页增强版 Three.js 3D 神经网络（光晕节点、流光脉冲、星空粒子、悬停查看神经元、点击触发冲击波、0.5×/1×/2× 速度与暂停控制）、神经元计算器、激活函数曲线、梯度下降实验室、卷积核实验室、RNN 时间步展开。3D 动画在 WebGL 不可用时自动回退为静态 SVG 插图。

视觉氛围：全站背景为缓慢漂移的四色极光渐变 + 细密点阵 + 斜向扫描光带。首页的赛博风透视网格不再局限于首屏，而是作为全屏动效层贯穿整个首页，并与 3D 神经网络实时联动——信号沿连接传播时网格与极光随之呼吸，鼠标移动产生视差，点击冲击波让亮度瞬间拉满；网格自身也持续缓慢流动。浅色主题淡雅、深色主题霓虹感更强。鼠标特效包含发光核心点、弹性跟随光环、移动时的粒子拖尾与点击涟漪，还会偶尔飘出粉色爱心、点击时喷出一簇爱心烟花（浅色玫红、深色粉调），悬停在链接/按钮上时光环放大变色，在输入框内自动让位给系统文本光标。触屏设备、系统开启「减少动态效果」、打印或页面切到后台时会自动降级，不影响阅读与交互。

## 本地预览

直接双击 `index.html` 即可浏览。若希望用本地服务器（推荐）：

```bash
cd dl-tutorial
python -m http.server 8080
# 浏览器打开 http://localhost:8080
```

站内搜索快捷键：`Ctrl + K`（macOS 为 `Cmd + K`）。右上角按钮可切换明暗主题。

## 发布到 GitHub Pages

### 方式一：GitHub Actions 自动部署（推荐）

1. 在 GitHub 新建一个公开仓库（例如 `dl-tutorial`）。
2. 把本目录内容推送到仓库的 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "Add interactive deep learning tutorial"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```
3. 打开仓库 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**。
4. 推送后 `.github/workflows/deploy.yml` 会自动运行；完成后访问 `https://<你的用户名>.github.io/<仓库名>/`。

### 方式二：直接从分支部署

1. 推送代码后进入 **Settings → Pages**。
2. **Source** 选择 **Deploy from a branch**，分支选 `main`，目录选 `/ (root)`，保存。
3. 等待几分钟后即可访问同样地址。

> 如果仓库部署在子路径（如 `github.io/dl-tutorial/`），本站所有链接均为相对路径，可直接正常工作，无需额外配置 base URL。

## 自定义与扩展

- 修改章节内容：直接编辑 `chapters/*.html`，侧边栏目录由 `assets/js/site.js` 顶部的 `CHAPTERS` 配置生成。
- 增加搜索词条：编辑 `site.js` 中的 `SEARCH_INDEX`。
- 修改站点配色：编辑 `style.css` 顶部的 CSS 变量（`:root` 与 `[data-theme="dark"]`）。
- 增加示例：把 `.py` 文件放进 `code/dayXX/`，重新生成或直接编辑 `code.html` 列表。

## 许可

教程内容可自由用于学习与教学；代码与页面素材按 MIT 许可使用。示例 PyTorch 代码来自课程配套项目，仅用于教育目的。
