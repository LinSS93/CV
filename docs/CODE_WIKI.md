# Code Wiki · 林成哲的简历与研究站

> 生成日期：2026-10-19
> 仓库：`https://github.com/LinSS93/CV.git`（分支 `main`，本地目录 `d:\Projects\resume`）

---

## 目录

1. [项目概览](#1-项目概览)
2. [目录结构](#2-目录结构)
3. [整体架构与依赖关系](#3-整体架构与依赖关系)
4. [运行方式](#4-运行方式)
5. [模块详解](#5-模块详解)
   - 5.1 [首页 `index.html`（React 单页简历）](#51-首页-indexhtmlreact-单页简历)
   - 5.2 [共享资源层 `assets/`](#52-共享资源层-assets)
   - 5.3 [存储芯片报告 `pages/memory-market/`](#53-存储芯片报告-pagesmemory-market)
   - 5.4 [中国手机市场报告 `pages/phone-market/`](#54-中国手机市场报告-pagesphone-market)
   - 5.5 [第三方库 `vendor/`](#55-第三方库-vendor)
   - 5.6 [数据构建与校验脚本 `scripts/`](#56-数据构建与校验脚本-scripts)
   - 5.7 [数据契约与单一数据源](#57-数据契约与单一数据源)
6. [关键约定与不变量](#6-关键约定与不变量)
7. [维护与扩展指南](#7-维护与扩展指南)
8. [已知注意点与技术债](#8-已知注意点与技术债)
9. [附录：完整文件清单](#9-附录完整文件清单)
10. [视觉重构方案（2026-10-21，待确认）](#10-视觉重构方案2026-10-21待确认)

---

## 1. 项目概览

### 1.1 项目定位

本站是**个人简历 + 数据研究报告作品集**，由两类页面组成：

| 类型 | 页面 | 作用 |
| --- | --- | --- |
| 简历首页 | `index.html` | React 单页应用，展示个人履历、成绩、技术栈、作品与联系方式 |
| 研究报告 | `pages/memory_chip_price_analysis.html` | 存储芯片涨价溯源（2026 价格周期） |
| 研究报告 | `pages/china_phone_market_analysis.html` | 2026 中国手机市场观察（十年历史 + 周度观测 + 涨价分析） |

两份报告在首页"作品展示 → 行业洞察"区块中以卡片链接对外暴露，报告页页脚均提供"返回简历"入口，形成**首页 ↔ 报告页**的双向导航闭环。

### 1.2 技术特征

- **纯静态、零构建**：仓库内没有 `package.json`、没有打包产物；所有页面直接由浏览器打开或经任意静态服务器提供。首页的 JSX 已**预编译为 `React.createElement` 调用**（见提交 `a0cec45` "预编译JSX去除Babel"），因此不再依赖 Babel。
- **依赖全部本地化（vendor 化）**：React、ReactDOM、framer-motion、Tailwind 均以本地文件形式放在 `vendor/`，不使用公网 CDN；唯一例外是 Iconify 图标数据仍按需请求其 API（见 §8）。
- **报告页零图表库**：手机与存储报告用**原生 DOM + 原生 SVG** 手绘图表，不依赖任何第三方图表库。
- **数据 / 正文 / 视觉三者分离**：结构化数据放在独立 JSON，页面正文在 HTML，视觉主题集中在 `assets/theme.css`；三者可独立替换。
- **数据可信性工程化**：所有关键数字都带来源 URL、发布日期与证据说明；用 Python 断言脚本（`scripts/*.py`）把"口径一致性"变成可执行的契约。

---

## 2. 目录结构

```
d:\Projects\resume
├── index.html                         # 简历首页（React SPA，3782 行，内联样式 + 内联脚本）
├── vendor/                            # 本地化的第三方运行时（无构建、无 CDN）
│   ├── react.production.min.js
│   ├── react-dom.production.min.js
│   ├── framer-motion.js
│   ├── tailwind.min.js
│   └── iconify-icon.min.js
├── assets/                            # 全站共享视觉与交互资源
│   ├── theme.css                      # ★ 主题令牌（颜色/字体/字号下限/圆角/动效变量）
│   ├── site.css                       # 共享组件（导航/卡片/按钮/表格/脚注/对话框钩子）
│   ├── editorial.css                  # 编辑风细化（对话框、阅读导航、进度条、图注）
│   ├── reading.js                     # 长文阅读导航与滚动进度（渐进增强）
│   ├── README.md                      # 视觉系统说明
│   └── data/
│       └── memory-contracts.json      # ★ 季度合约价预测的唯一权威数据源
├── pages/
│   ├── memory_chip_price_analysis.html       # 存储报告入口（92 行）
│   ├── china_phone_market_analysis.html      # 手机报告入口（134 行）
│   ├── memory-market/                 # 存储报告资产目录
│   │   ├── data.json                  # 行业营收/份额/HBM/技术参数/应用场景/来源
│   │   ├── guide.json                 # 教学示意数据（相册、AI 旅程、传导路线、观察信号）
│   │   ├── report.js                  # 原生 DOM 渲染与交互（206 行）
│   │   ├── report.css                 # 存储报告专用布局
│   │   └── README.md                  # 数据口径与维护说明
│   └── phone-market/                  # 手机报告资产目录
│       ├── data.json                  # RD 观测快照（份额/累计销量/排名/首销/价格/来源）
│       ├── history.json               # 2016–2025 年度市场数据（唯一维护入口）
│       ├── cost-analysis.json         # 人工复核的新机涨价样本与成本情景
│       ├── report.js                  # 原生 SVG/DOM 图表与交互（422 行）
│       ├── report.css                 # 手机报告专用布局
│       └── README.md                  # 口径、核验与验收说明
├── scripts/                           # 数据构建与校验（Python）
│   ├── build_phone_report_data.py     # 从 RD SQLite 只读导出 data.json
│   ├── check_memory_report.py         # 存储报告数据契约校验
│   └── check_phone_report.py          # 手机报告数据契约校验
├── images/                            # 简历首页轮播图（0–4 爱好、50–54 成绩）
├── .claude/launch.json                # 本地运行配置（static-server）
```

---

## 3. 整体架构与依赖关系

### 3.1 分层模型

```
┌──────────────────────────────────────────────────────────────┐
│ 入口层  index.html        pages/*.html                       │
│         (React SPA)       (静态 HTML 骨架 + 脚本挂载点)      │
├──────────────────────────────────────────────────────────────┤
│ 交互层  index.html 内联脚本   assets/reading.js              │
│         (Card/Carousel/       pages/memory-market/report.js  │
│          Hero/Bento/Nav)      pages/phone-market/report.js   │
├──────────────────────────────────────────────────────────────┤
│ 视觉层  assets/theme.css → assets/site.css → assets/editorial.css
│         + pages/*/report.css                                  │
├──────────────────────────────────────────────────────────────┤
│ 数据层  assets/data/memory-contracts.json                    │
│         pages/memory-market/{data,guide}.json                │
│         pages/phone-market/{data,history,cost-analysis}.json │
├──────────────────────────────────────────────────────────────┤
│ 运行时  vendor/{react,react-dom,framer-motion,tailwind,      │
│         iconify-icon}.min.js                                 │
├──────────────────────────────────────────────────────────────┤
│ 工具层  scripts/{build_phone_report_data,check_memory_report,│
│         check_phone_report}.py   → 生成/校验数据层 JSON      │
└──────────────────────────────────────────────────────────────┘
```

### 3.2 依赖关系图

```mermaid
graph TD
    subgraph 运行时
      R[react.production.min.js]
      RD[react-dom.production.min.js]
      FM[framer-motion.js]
      TW[tailwind.min.js]
      IC[iconify-icon.min.js]
    end

    subgraph 首页
      IDX[index.html]
    end

    subgraph 共享视觉
      TH[assets/theme.css]
      SC[assets/site.css]
      EC[assets/editorial.css]
      RJ[assets/reading.js]
    end

    subgraph 存储报告
      MHTML[pages/memory_chip_price_analysis.html]
      MJ[memory-market/report.js]
      MD[memory-market/data.json]
      MG[memory-market/guide.json]
      MR[memory-market/report.css]
    end

    subgraph 手机报告
      PHTML[pages/china_phone_market_analysis.html]
      PJ[phone-market/report.js]
      PD[phone-market/data.json]
      PH[phone-market/history.json]
      PC[phone-market/cost-analysis.json]
      PR[phone-market/report.css]
    end

    CMC[assets/data/memory-contracts.json]
    SCR[scripts/*.py]

    R --> IDX
    RD --> IDX
    FM --> IDX
    TW --> IDX
    IC --> IDX
    TH --> IDX
    SC --> IDX
    EC --> IDX

    TH --> MHTML
    SC --> MHTML
    EC --> MHTML
    MR --> MHTML
    RJ --> MHTML
    MJ --> MHTML
    MD --> MJ
    MG --> MJ
    CMC --> MJ
    PC --> MJ

    TH --> PHTML
    SC --> PHTML
    EC --> PHTML
    PR --> PHTML
    PJ --> PHTML
    PD --> PJ
    PH --> PJ
    PC --> PJ
    CMC --> PJ

    SCR --> PD
    SCR --> PH
    SCR --> PC
    SCR --> MD
    SCR --> MG
    SCR --> CMC
```

### 3.3 跨页面数据流（关键：单一数据源）

```mermaid
graph LR
    CMC["assets/data/memory-contracts.json<br/>（2026 Q1–Q4 合约价预测，唯一权威）"]
    MD["memory-market/data.json<br/>meta.contractData 指向"]
    MG["memory-market/guide.json"]
    PC["phone-market/cost-analysis.json<br/>contractData 指向"]
    MJ["memory-market/report.js"]
    PJ["phone-market/report.js"]

    CMC --> MD
    CMC --> PC
    MD --> MJ
    MG --> MJ
    PC --> MJ
    MD -.->|"memory report 通过 meta.phoneData 读取手机价格证据"| MJ
    PD["phone-market/data.json"] --> PJ
    PH["phone-market/history.json"] --> PJ
    PC --> PJ
    CMC --> PJ
```

- 存储报告通过 `data.json → meta.contractData`、`meta.phoneData` 引用**外部权威数据**，不复制数据；
- 手机报告通过 `cost-analysis.json → contractData` 引用同一份合约价预测；
- 校验脚本 `check_memory_report.py` 会断言 `'contracts' not in phone_cost`（**季度预测只能有一份权威副本**）。

---

## 4. 运行方式

### 4.1 快速预览（推荐）

```powershell
# 在仓库根目录启动静态服务器
python -m http.server 8766 --bind 127.0.0.1

# 首页（无 fetch，直接打开也可）
# http://127.0.0.1:8766/index.html
# 报告页（依赖 fetch 读取 JSON，必须走 HTTP）
# http://127.0.0.1:8766/pages/china_phone_market_analysis.html
# http://127.0.0.1:8766/pages/memory_chip_price_analysis.html
```

> **重要**：报告页用 `fetch()` 读取同目录 JSON。以 `file://` 直接打开时浏览器会阻止该请求，页面底部仍可阅读正文与来源，但交互图表不会渲染（手机报告 `report.js` 有专门的降级提示文案）。

### 4.2 IDE 启动配置（`.claude/launch.json`）

| 配置名 | 命令 | 端口 | 说明 |
| --- | --- | --- | --- |
| `static-server` | `C:\Python314\python.exe -m http.server 3000` | 3000 | 本地静态预览（唯一配置） |

### 4.3 数据构建与校验

```powershell
# 从 RD 的 SQLite 归档只读导出手机报告数据快照（会重新生成 pages/phone-market/data.json）
python -X utf8 scripts/build_phone_report_data.py --db D:\Projects\Phone\SO\so_data.db

# 契约校验（数据未变时应全部 PASS）
python -X utf8 scripts/check_phone_report.py
python -X utf8 scripts/check_memory_report.py

# 语法检查（无构建流程，用 node 直接校验脚本语法）
node --check pages/phone-market/report.js
node --check pages/memory-market/report.js
node --check assets/reading.js
```

### 4.4 部署

纯静态站点，直接部署仓库根目录即可（当前发布在 GitHub Pages，仓库 `LinSS93/CV`）。

---

## 5. 模块详解

## 5.1 首页 `index.html`（React 单页简历）

单文件承载全部内容：`<head>` 中先加载 vendor 脚本与样式，`<body>` 只有一个 `<div id="root">` 挂载点，其后是**一段内联脚本**（约 145–1890 行）完成全部组件定义与渲染。

### 5.1.1 资源加载顺序（`<head>`）

| 顺序 | 资源 | 作用 |
| --- | --- | --- |
| 1 | `assets/theme.css` | 全站主题令牌（先加载，供内联样式消费 `--site-*`） |
| 2 | `vendor/tailwind.min.js` | 提供工具类（`max-w-7xl`、`grid`、`px-6` 等） |
| 3 | `vendor/react.production.min.js` | React 18 运行时（`useState/useEffect/useRef`） |
| 4 | `vendor/react-dom.production.min.js` | `ReactDOM.createRoot`、`createPortal` |
| 5 | `vendor/framer-motion.js` | 暴露全局 `Motion`：`motion.*` 与 `useInView` |
| 6 | `vendor/iconify-icon.min.js` | `<iconify-icon icon="material-symbols:*">` 图标组件 |
| 7 | 内联 `<style>` | 首页专属样式：`:root` 变量映射、keyframes、工具类 |
| 8 | `assets/site.css`、`assets/editorial.css` | 共享组件与编辑风细化（后加载，覆盖首页默认） |

内联 `:root` 做了一层**语义别名映射**，让首页组件用旧命名消费新令牌：

```css
--ink: var(--site-text);          --parchment: var(--site-bg);
--ink-secondary: var(--site-muted);   --parchment-card: var(--site-panel);
--ink-muted: var(--site-faint);       --parchment-border: var(--site-line);
--ink-blue: var(--site-accent);       --parchment-hover: var(--site-raised);
```

内联动画与工具类：`@keyframes float / breathe`、`.float-animation`、`.breathe-animation`、`.card-hover`、`.glass-effect`、`.nav-blur`、`.nav-link`（下划线 hover）、`.kpi-value`（表格数字等宽）、`.font-serif`。

### 5.1.2 组件清单（关键类与函数说明）

| 组件 | 行区间 | props | 内部 hooks / 依赖 | 职责 |
| --- | --- | --- | --- | --- |
| `Card` | 157–194 | `children, className, delay` | `useRef` + `Motion.useInView` | 泛用卡片容器：进入视口时 `opacity/y/scale` 入场动画，hover 上浮，内部套 `.glass-effect` |
| `ImageCarousel` | 197–326 | `images` | `useState/useEffect/useRef`、`ReactDOM.createPortal` | 图片轮播：上一张/下一张、触摸滑动、键盘方向键、点击放大 lightbox（Portal 渲染到 body） |
| `HeroSection` | 327–452 | — | `motion.*` | 首屏：姓名/求职意向/学历（延边大学 211 · 市场营销）/自我介绍、滚动提示 |
| `BentoGrid` | 453–1737 | — | `Card`、`ImageCarousel`、`iconify-icon` | 主体内容网格（7 个区块，见下表），是页面最重的部分 |
| `Navigation` | 1740–1876 | — | `useState/useEffect`、`motion.nav` | 固定顶部导航：滚动 50px 后切换模糊态；`navItems` 锚点跳转；移动端汉堡菜单 |
| `App` | 1879–1885 | — | — | 组合 `Navigation` + `HeroSection` + `BentoGrid`，外层套 `bg-[var(--site-bg)]` |
| 挂载 | 1887–1889 | — | `ReactDOM.createRoot` | `root.render(<App/>)` |

### 5.1.3 页面区块（`BentoGrid` 内容）

| 锚点 id | 导航标签 | 主要内容 |
| --- | --- | --- |
| `#core` | 核心优势 | 定位描述："自带全盘经营视角的分析师"、"懂宏观商业周期，精微观数据落地" |
| `#work` | 工作轨迹 | 贝壳找房（HRSSC 数据分析专员 → 人力策略部高级策略专员 → 薪酬绩效部高级薪酬专员）、斗米优聘（区域销售运营专员）、有利网（业务数据分析专员）、`2022.07 - 至今` 咖啡店合伙人 · 金融投资人 |
| `#achievements` | 主要成绩 | 4 张成绩卡：降本提效（经纪人流失率 12.0% → 优化，节省 5400 万）、敏捷响应（薪酬绩效核算，覆盖 300 余人、提成无争议率）、数据治理（人力指标库规范化）、实体商业（"早咖夜酒"盈亏平衡模型）；配 `images/50–54.webp` 轮播 |
| `#skills` | 技术栈 | 数据清洗与自动化建模、BI 可视化、分析算法（生存分析预警 / 销售漏斗诊断 / A/B 测试）、AI 提效（模型选型 / Vibe Coding）、商业与管理素养 |
| `#portfolio` | 作品展示 | 作品集（MEWC2024 魔兽世界、MEWC2025 折纸、经纪人流失率项目、PowerBI 看板）+ **行业洞察**（两份报告 + 个人投资监控看板 GitHub 开源） |
| `#hobbies` | 个人爱好 | 骑行、技术探索（LeetCode / MEWC 竞赛）；配 `images/0–4.webp` 轮播 |
| `#contact` | 联系方式 | 邮箱、电话/微信、位置（成都 · 中国） |

### 5.1.4 对外链接（作品 → 报告页）

| 卡片标题 | 目标 | 副标题 |
| --- | --- | --- |
| 从手机到AI服务器：存储芯片为什么涨价？ | `./pages/memory_chip_price_analysis.html` | 2026.10 · 从内存与闪存入门，理解 AI 与消费电子涨价 |
| 2026中国手机市场观察 | `./pages/china_phone_market_analysis.html` | 十年演变 · RD周度观察 · 新机涨价分析 |
| 个人投资监控看板 | GitHub 开源外链 | GitHub 开源 · 自选股跟踪与机会雷达 |

页脚致谢："本网站以 Vibe Coding 方式构建，由 Claude、Trae 辅助编程完成。"

### 5.1.5 图片资源

| 文件 | 用途 |
| --- | --- |
| `images/0.webp`–`4.webp` | 个人爱好轮播（`#hobbies`）：骑行照片与骑行数据截图 |
| `images/50.webp`–`54.webp` | 主要成绩轮播（`#achievements`）：咖啡店出品照片 |

> 所有图片已压缩为 WebP（长边 ≤ 1800px，共约 2.2MB，原 28.1MB），并通过 `loading="lazy"`、`decoding="async"` 与具体 `alt` 文本加载；轮播由 `ImageCarousel` 的 `alts` 数组提供无障碍描述。

---

## 5.2 共享资源层 `assets/`

### 5.2.1 `theme.css` —— 主题令牌（替换皮肤只需改这一个文件）

| 分组 | 变量 | 说明 |
| --- | --- | --- |
| 基础色 | `--site-bg #f4f3ef`、`--site-panel #fff`、`--site-raised #eceef2`、`--site-line`、`--site-line-strong` | 浅色编辑风底/面/线 |
| 文本 | `--site-text`、`--site-muted`、`--site-faint` | 三级文字层级 |
| 强调 | `--site-accent #245ce2`、`--site-accent-hover`、`--site-on-accent`、`--site-accent-soft` | 蓝色主色与柔和底 |
| 语义 | `--site-positive #137668`、`--site-warning #b24c36` | 正/负向 |
| 字体 | `--site-font`（系统栈）、`--site-font-serif`、`--site-font-heading`、`--site-display-font` | 正文用系统无衬线，标题用宋体族 |
| **字号下限** | `--site-font-min: 14px`、`--site-font-body: 16px`、`--site-font-line-height: 1.8` | 全站可读性下限 |
| 图表语义色 | `--site-chart-dram / nand / hbm` | DRAM 蓝、NAND 绿、HBM 紫 |
| 品牌色 | `--site-brand-{apple,huawei,xiaomi,vivo,oppo,honor,unknown}` | 手机报告图表 `themeValue()` 读取 |
| 热力图 | `--site-heat-low-rgb`、`--site-heat-high-rgb`、`--site-heat-on-{high,low}` | 热力图颜色插值端点与文字对比色 |
| 混合条 | `--site-mix-first/second/third` | 首销机型构成条 |
| 几何/节奏 | `--site-radius-card 10px`、`--site-radius-feature 16px`、`--site-content-width 1264px`、`--site-header-height 80px`、`--site-space-card 28px` | 尺寸 |
| 动效 | `--site-motion-duration .35s`、`--site-motion-ease cubic-bezier(.2,.8,.2,1)` | `prefers-reduced-motion` 时置 0 |

同时含一条**可读性兜底规则**：把 Tailwind 的 `text-xs`、`text-[10px]`~`text-[13px]` 强制提升到 `--site-font-min`（`!important`），避免首页工具类突破 14px 下限。

### 5.2.2 `site.css` —— 共享组件与兼容适配

- 基础：`box-sizing`、`scroll-behavior`、`scroll-padding-top: 100px`、正文排版、`:focus-visible` 统一焦点环。
- 布局：`.site-container`（最大 1264px，两侧留白 112px）。
- 页头：`.site-header/.masthead`（sticky + 毛玻璃 + 下边框）、`.site-identity/.identity`、`.site-mark`、`nav`。
- 组件：`.site-card`、`.snapshot-panel`、`.site-button/.primary-link`、`.site-segmented/.segmented`（`aria-pressed` 驱动选中态）、`.site-table-wrap/.site-table`、`.site-footer`、`.skip-link`。
- **遗留兼容适配层**：把首页的旧类名（`.glass-effect`、`.nav-blur`、`.research-entry`、`.card.amber/.gray/.accent/.blue`、`.font-serif`、`.kpi-value`）映射到新令牌；并隐藏旧深色主题遗留元素（`.dynamic-bg`、`.gradient-overlay`、`.particle-canvas`）。
- 断点 `max-width: 800px`：容器与页头内边距收缩、隐藏首页回链、导航横向滚动、卡片内边距 22px、页脚纵向堆叠。
- `prefers-reduced-motion`：关闭平滑滚动与全部动画/过渡。
- `@media print`：页头改为静态、隐藏分段控件与按钮、卡片避免跨页断开。

### 5.2.3 `editorial.css` —— 编辑风细化与阅读系统

在 `site.css` 之上做"编辑排版"处理，并定义**共享阅读导航组件**：

| 类 | 作用 |
| --- | --- |
| `.site-dialog` + `::backdrop` | 全局弹窗样式（来源弹窗、阅读目录共用） |
| `.site-dialog-top`、`.site-icon-button`、`.site-dialog-actions` | 弹窗内头部/图标按钮/底部动作 |
| `.site-reading-current` | 移动端显示的"当前章节"指示（`display:none` → 800px 下显示） |
| `.site-reading-meter` + `i` | 页头底部 3px 阅读进度条，宽度由 `--reading-progress` 变量驱动（`transform: scaleX(var(--reading-progress,0))`） |
| `.site-reading-nav` | 阅读目录两列网格（800px 下单列），`a[aria-current="location"]` 高亮当前章节 |
| `.section-heading`、`.site-caption`、`.site-step-caption`、`.site-number`、`.site-figure-paper`、`.site-diagram-grid` | 章节标题、图注、大数字、图纸底纹 |
| 控件尺寸兜底 | 按钮/分段/滑块/`summary` 最小高度 44px（触控可达性） |

### 5.2.4 `reading.js` —— 长文阅读导航（渐进增强）

IIFE，无外部依赖。核心机制：

1. 收集所有 `[data-reading-title]` 章节，若缺少 `#readingDialog` 则直接退出（**无 JS 时正文完全可读**）。
2. 依据章节动态生成目录链接（序号 + 标题）到 `#readingNav`。
3. `update()`（`requestAnimationFrame` 节流）：
   - 计算滚动比例写入 CSS 变量 `--reading-progress`（驱动 `.site-reading-meter`）；
   - 视口 36% 线以上的最后一个章节判定为"当前章节"，更新 `#readingCurrent` 文案（如 `03 / 走进AI`）与 `aria-current="location"`；
   - 监听 `scroll`(passive)、`resize`、`toggle`(capture)，并用 `ResizeObserver` 观察 `<main>`。
4. 目录点击：关闭 `<dialog>`，给目标加 `tabindex=-1` 并 `focus({preventScroll:true})`（**焦点管理**）。
5. 打印：`beforeprint` 记录并展开全部 `<details>`，`afterprint` 还原（保证纸质版内容完整）。
6. `IntersectionObserver` 给 `.section-heading` 加 `.is-seen`（入场显露），并在观察后 `unobserve`。

> 该脚本**仅存储报告页引用**（手机报告未使用，另有自有进度条实现）。

---

## 5.3 存储芯片报告 `pages/memory-market/`

### 5.3.1 入口页 `pages/memory_chip_price_analysis.html`

- `<head>`：`theme.css` → `memory-market/report.css?v=20261002-editorial` → `site.css` → `editorial.css`；`defer` 加载 `assets/reading.js` 与 `memory-market/report.js`。
- 页头：`.site-header.report-chrome`，含 `#readingCurrent`、`#readingOpen`（目录按钮）、`.site-reading-meter`。
- **阅读区块（`data-reading-title`）**：

| 序号 | 标题 | id |
| --- | --- | --- |
| 01 | 身边的价格 | `reality` |
| 02 | 12GB与256GB | `basics` |
| 03 | 不同种类的存储 | `technology` |
| 04 | AI的数据旅程 | `ai` |
| 05 | 成本如何传导 | `capacity` |
| 06 | 季度价格数据 | `prices` |
| 07 | 技术实验室 | `deep` |
| 08 | 接下来观察什么 | `outlook` |
| — | 来源与方法 | `sources` |

- 其他重要容器 id：`heroHardware`/`heroPower`（断电实验）、`phoneSamples`/`phoneTable`、`contractTable`、`segmentGrid`、`signalGrid`、`domesticGrid`、`sourceIndex`、`sourceDialog`（来源弹窗）、`loadStatus`（加载状态）、页脚回链。
- `<noscript>` 提示：正文与来源可直接阅读，启用 JS 才显示价格样本与交互图解。

### 5.3.2 `report.js` —— 原生 DOM 渲染与交互

顶层状态：`selectedQuarter=3`、`priceView='both'`、`selectedBandwidth=0`、`albumStep=0`、`aiMode='inference'`、`routeMode='dram'`、`selectedCell=2`、`powerOff=false`。

| 函数 | 职责 |
| --- | --- |
| `$`、`esc`、`num`、`range`、`kinds`、`pressed(selector,value,key)` | 工具：DOM 短取、HTML 转义、本地化数字、区间格式化、来源类型中文标签、`aria-pressed` 批量同步 |
| `sourceAnchor(id,label)` | 生成带 `target=_blank rel=noopener` 的来源链接 |
| `showSource(id)` | 打开 `#sourceDialog`，填充标题/日期/证据/原文链接 |
| `renderHero()` | 用 `guide.openingPairs` 关联 `cost-analysis.pairs` 生成"同容量涨了多少"样本卡与全量价格表；用 `citation()` 生成 2025/2026 来源按钮 |
| `renderPower()` | 断电/复电教学开关：切换 `heroHardware.is-power-off`，改写 DRAM/NAND 状态文案（DRAM 清空、NAND 保留） |
| `renderPrices(rebuild)` | **季度合约价区间图**（纯 DOM 条形 + 刻度轴），区分 DRAM/NAND 双系列；`quarterControls` 选择季度；`quarterNotes[4]` 提供每季解读文案 |
| `renderMarket()` | 产业营收/份额堆叠条、`segmentGrid`（4 个细分场景卡）、`hbmOutlook`、`domesticGrid`（国产存储进展）、`contractTable` |
| `renderApplication(index)` | 应用场景（手机/电脑/显卡/AI 服务器）与 DRAM/NAND 芯片族高亮（DDR/LPDDR/GDDR/HBM、SSD/UFS） |
| `renderBandwidth()` | 带宽计算器：`rateGbps × widthBits × n ÷ 8 = GB/s`，并绘制 `n` 个并行接口示意 |
| `renderAlbum()` | 相册教学（5 步）：储物柜/工作台/处理器三资源高亮，说明"照片文件仍保留"与缓存回收 |
| `renderAI(reset)` | AI 数据旅程（推理/训练双模式，各 4 步）：SSD/DDR/HBM 资源高亮与数据块动画 |
| `renderRoute(reset)` | DRAM / NAND 两岸传导路线（各 4 步），`--series` 变量切换主题色 |
| `renderCost()` | 成本传导滑块：`additional = memory × increase% × pass%`，输出金额、占原售价比例与构成条 |
| `renderCells()` | NAND 单元实验：每单元 `bits` 与 `states = 2^bits`，密度 `16 × layers × bits`（教学示意） |
| `bindInteractions()` | 单一 `document` 委托 click，按 `dataset`（`priceView/quarter/rangeSource/source/application/album/aiMode/aiStep/routeMode/routeStep/cell`）分发；另绑定弹窗关闭（含点遮罩外关闭）、`change/input`、`hashchange` |
| `revealAnchor()` | 深链接：解析 `location.hash`，逐级展开祖先 `<details>`，再 `scrollIntoView({behavior:'instant'})` |
| `init()` | `fetch` 并行加载 `data.json`/`guide.json` → 再按 `meta.contractData`/`meta.phoneData` 加载合约价与手机证据 → 合并 `sources`（手机来源加 `phone_` 前缀）→ 依次渲染 → 写入 `documentElement.dataset.reportReady`；失败写入 `#loadStatus` 并 `console.error` |

要点：图表全部是 **DOM/CSS**（无 SVG、无第三方图表库）；来源弹窗数据统一来自合并后的 `sources` 映射。

### 5.3.3 `data.json` 结构

| 字段 | 结构 | 说明 |
| --- | --- | --- |
| `meta` | `verified, title, contractData, methodology, phoneData` | `contractData`/`phoneData` 是**跨目录引用路径**，保证唯一数据源 |
| `sources` | `{ id: { label, date/checked, url, evidence, kind } }` | 16 条来源索引；`kind` 取 `industry_estimate/forecast/technical_reference/manufacturer_spec/manufacturer_announcement/price_evidence` |
| `statistics` | `{ period, kind, revenueBillionUSD, revenueQoqPct, source, shares[] }` | 行业营收与份额；`shares[].basis='remainder'` 标识"计算余项" |
| `outlook` | `{ period, kind, hbmBlendedAspYoyPct, source, note }` | 2027 HBM 混合 ASP 预测 |
| `bandwidth` | `[{ id, name, unit, rateGbps, widthBits, maxUnits, defaultUnits, context, source }]` | DDR/GDDR/HBM 三族 |
| `cells` | `[{ name, bits, states }]` | SLC/TLC/QLC 等单元类型（`states` 必须等于 `2^bits`） |
| `segments` | `[{ family, pressure, reading, source }]` | 4 个细分场景（服务器内存/手机内存/企业级 SSD/消费 SSD） |
| `applications` | `[{ name, memory[], storage[] }]` | 应用场景与所用存储族 |
| `domestic` | `[{ company, title, value, label, description, source }]` | 国产存储厂商进展 |

### 5.3.4 `guide.json` 结构（教学示意，非真实性能数据）

| 字段 | 结构 | 说明 |
| --- | --- | --- |
| `openingPairs` | `["前代|容量", …]`（3 项） | 指向 `cost-analysis.json` 的 `pairs`，不复制价格 |
| `album` | `[{ label, storage, memory, text, active[], source }]`（5 步） | 相册教学；`active` 取值 ⊆ {memory, storage, compute} |
| `ai` | `{ inference, training }`，各含 `{ label, title, note, source, steps[4] }` | 每步 `active` ⊆ {cpu, gpu, storage} |
| `routes` | `{ dram, nand }`，各含 `{ label, title, note, source, steps[4] }` | 两条成本传导路线 |
| `signals` | `[{ title, text }]`（4 条） | "接下来观察什么"信号卡 |

### 5.3.5 `report.css`

存储报告专用布局（消费 `--site-*` 令牌，不自定义配色）：`.memory-hero`（两列首屏）、`.report-section`、`.section-heading`、`.price-row/.range-track/.range-mark`（区间条形图）、`.quarter-numbers`、`.segment-grid`、`.signal-grid`、`.resource`（相册/AI 资源卡）、`.history-wrap/.price-change-wrap` 横向滚动容器等。

---

## 5.4 中国手机市场报告 `pages/phone-market/`

### 5.4.1 入口页 `pages/china_phone_market_analysis.html`

- `<head>`：`theme.css` → `phone-market/report.css` → `site.css` → `editorial.css`；`defer` 加载 `phone-market/report.js`（**不引入 reading.js**）。
- 页头 `.masthead`：身份标记、章节导航（`#history`、`#competition`、`#models`、`#storage-cost`）、回链、`.reading-progress` 进度条。
- **章节（id）**：`hero` → `insights` → `history`（十年历史）→ `competition`（品牌竞争）→ `flagships`（六大系列）→ `models`（机型排名）→ `launches`（首销）→ `context`（背景核验）→ `storage-cost`（新机涨价）→ `prices`（价格）→ `methodology`（方法）→ `footer`。
- 主要挂载点 id：`raceBars`/`heroPlay`/`heroPeriod`/`heroMetrics`、`insightGrid`/`loadError`、`historyChart`/`historyYear`/`historyTable`/`historySources`、`shareChart`/`shareLegend`/`sharePeriod`/`shareInsight`/`shareTable`、`seriesGrid`/`scopeEvents`、`heatmap`/`modelSearch`/`rankBrand`/`rankSort`/`modelCount`/`rankSelection`/`expandModels`、`launchGrid`/`mixCharts`/`comparisonCharts`、`costSummary`/`priceChangeChart`/`contractChart`/`costPairTable`/`costPairScope`、`priceTable`/`priceModel`、`sourceDialog`/`closeDialog`、`auditSummary`/`auditList`。

### 5.4.2 `report.js` —— 原生 SVG/DOM 图表与交互

状态：`state = {mode:'weekly', view:'share', index:25, brand:null, expanded:false, timer:null}`、`historyState = {view:'volume', index:9}`。缓存：`themeCache`（CSS 变量读取缓存）。

| 函数 | 职责 |
| --- | --- |
| `$`、`esc`、`num`、`signed`、`date`、`periodText`、`periods`、`sourceURL`、`sourceAnchor` | 工具与格式化（`−` 号用 U+2212；数字按 zh-CN 千分位） |
| `themeValue(name)` | **读取 `--site-*` 计算值**，使图表配色由主题驱动（含品牌色、热力图端点、混合条） |
| `readableSvg(svg)` / `readableCharts()` | 依据 `getScreenCTM()` 计算实际缩放，将 SVG 文字字号补偿到 ≥ `--site-font-min`（14px），保证窄屏可读 |
| `showSource(title, desc, source, quote)` | 打开来源弹窗（原帖引用、发布时间、RD 原帖链接） |
| `stopPlayback()` / `setIndex(i)` | 时间线播放控制（`setInterval`：常规 750ms，`prefers-reduced-motion` 时 1100ms） |
| `renderRace(p)` | 首屏品牌排行条形（含并列名次计算、`aria-label` 播报） |
| `renderShareChart()` | **SVG 份额河流图**（堆叠面积，含"其他"余项）或**名次轨迹折线图**（`view='rank'`）；指针移动追踪、点击定位期间并弹出来源 |
| `applyHighlight()` | 品牌图例高亮/淡化（`.is-dim`） |
| `renderShareSelection()` | 当前期指标、子品牌占比条（iQOO 归 vivo、一加/realme 归 OPPO）、洞察文案与环比差值 |
| `renderShareTable()` | 份额数据表 |
| `initInsights()` | 首屏"先看三个事实"卡片 |
| `renderSeries()` | 6 个系列累计销量迷你折线图；**缺失值（W17 单位缺失）与成员变更周断开**，断点用大圆点标记；点击/回车弹来源 |
| `renderHeatmap()` | **DOM 热力图**：搜索/品牌/排序过滤，颜色由 `--site-heat-low-rgb → high-rgb` 插值，格内为排名数字（非销量），空周显示 `·` |
| `renderLaunches()` | 首销观察、机型构成混合条、代际对比条（比例基准 100%） |
| `renderPrices()` | 价格表（按型号筛选，标注价格类型如"国补到手价下限"） |
| `renderAudit()` | 审计说明与来源索引（按发布时间倒序） |
| `renderHistorySelection()` | 年度截面：总量、同比、TOP5、`shipmentsBasis` 口径说明（`share-estimate` 显示 `≈`） |
| `renderHistoryChart()` | **SVG 十年折线**：出货量视图或品牌份额轨迹视图；未进入 TOP5 的年份线段断开 |
| `initHistory()` | 历史章节文案生成（亿台换算、苹果份额与出货量对比、头部差距收窄）、两张数据表、年份滑块与视图切换绑定 |
| `showCostPair(index)` | 两代官方首发价对照弹窗（差额、增幅、来源清单） |
| `renderPriceChange()` | SVG 价格对照图（圆点=报价，可点击/回车弹窗） |
| `renderContracts()` | SVG 合约价预测区间图（DRAM/NAND 双色横条 + 发布日期来源） |
| `renderScenario()` | 成本传导演算：`delta = memory × increase% × pass%`，并折算为示例售价占比 |
| `initCosts()` | 涨价样本概览卡、样本表、来源索引、滑块联动 |
| `init()` | 并行加载 `data/history/cost-analysis.json` → 再按 `costData.contractData` 加载合约价并合并来源 → 注入品牌色映射（含子品牌别名）→ 绑定全部交互 → `ResizeObserver` 重算字号 → 深链接滚动 → 滚动进度条 → `IntersectionObserver` 章节显露；失败显示 `#loadError` 降级文案 |

### 5.4.3 `data.json`（RD 观测快照）

| 字段 | 结构 | 说明 |
| --- | --- | --- |
| `meta` | `updated, collectedThrough, posts, textRecords, ocrRecords, weeklyShareThrough, seriesThrough, sourceName, databaseHash` | `databaseHash` 为**导出时源库 SHA-256**，校验脚本据此断言源库未被改动 |
| `brands` | `[{ id, color, children[] }]`（6 个母品牌） | iQOO ∈ vivo；一加、realme ∈ OPPO |
| `shares` | `{ weekly[], monthly[] }` | 每期含 `period, values{brand:share}, records{brand:{id,source,quote}}, others, start, end` |
| `series` | `[{ brand, label, points[], changes[], scope }]` | 系列累计销量（W13–W37）；`points[].value=null` 表示单位缺失（附 `missingReason`）；`changes[]` 记录成员变更生效周 |
| `ranking` | `{ weeks[13..38], models[], sources, excluded[] }` | TOP30 排名；`points[w] = {rank, confidence, originalModel, originalBrand}`，**不含销量数值**；`sources[w]` 指向原帖 |
| `launch` / `mixes` / `comparisons` | 数组 | 首销观察、机型构成、代际比例（`ratio` 以对照产品为 100） |
| `prices` | `[{ model, sku, price, type, date, source, quote }]`（24 条） | 人工选择原帖明确价格或补贴下限 |
| `sources` | `{ mid: { url, published } }` | 全部指向 `https://weibo.com/7928198622/...` |
| `audit` | `directionFixes, rankCorrections, excludedMissingUnits, rankExcluded, normalizedWeekDates, note` | 审计记录（8 条环比方向校正、8 条 S60 元气版纠正、K100 Pro Max 纠正等） |

### 5.4.4 `history.json`（2016–2025 年度数据，唯一维护入口）

| 字段 | 说明 |
| --- | --- |
| `meta` | 标题、统计期、单位（百万台 / %）、来源名、选择策略 |
| `methodology` | 同比口径、品牌归并范围、`reportedShipments`（来源发布值）、`estimatedShipments`（按份额折算）、四舍五入、缺失品牌、并列名次规则 |
| `annual[10]` | 每年：`total`、`reportedYoY`、`brands[5]{brand,share,shipments,rank}`、`others{share,shipments}`、**`shipmentsBasis ∈ {reported, share-estimate}`**、`sourceIds`、`brandScope` |
| `sources` | 13 条 IDC 来源 |

**口径约定**：`share-estimate` 年份的出货量 = `total × share / 100` 四舍五入到 0.1 百万台，页面显示 `≈`；不新建同统计期的替代数列，也不把预测当作实现值。

### 5.4.5 `cost-analysis.json`（人工复核快照，不被导出脚本覆盖）

| 字段 | 结构 | 说明 |
| --- | --- | --- |
| `meta` | `verified, scope, limits` | 核对日期与适用范围/局限 |
| `sources` | `{ id: { label, date, url, evidence, … } }` | 覆盖 Apple / honor / vivo 官方页与 RD 原帖 |
| `pairs[6]` | `{ brand, previous, current, sku, oldPrice, newPrice, oldDate, newDate, oldSources[], newSources[], featured, type }` | 6 组同容量样本（苹果/荣耀/vivo） |
| `scenario` | `{ memoryCost, increase, passThrough, baselinePrice, status }` | 成本演算默认参数（校验脚本断言 `memoryCost×increase%×passThrough% == 200`、`baselinePrice == 4500`） |
| `contractData` | 相对路径字符串 | 指向 `../../assets/data/memory-contracts.json`（**不内嵌 `contracts`**） |

### 5.4.6 `report.css`

手机报告专用布局：`.history-wrap/.price-change-wrap/.contract-wrap`（横向滚动 + 最小宽度 1080px）、`.scenario-grid`（三滑块 + 结果）、`.mix-labels`、`.heatmap-*`、`.series-card`、`.launch-*`、`.comparison-*`、`.cost-summary`、`.reading-progress` 等。

---

## 5.5 第三方库 `vendor/`

| 文件 | 版本/来源 | 暴露的全局/接口 | 用途 |
| --- | --- | --- | --- |
| `react.production.min.js` | React 18（生产版，本地化） | `React`：`useState/useEffect/useRef` | 首页组件状态与生命周期 |
| `react-dom.production.min.js` | ReactDOM 18（生产版） | `ReactDOM.createRoot`、`createPortal` | 挂载与 lightbox Portal |
| `framer-motion.js` | UMD 构建（依赖 `react`） | `window.Motion`：`motion.*`、`useInView` | 入场/悬停动画、视口检测 |
| `tailwind.min.js` | Tailwind 浏览器构建（本地化） | 工具类系统 | 首页布局与间距类名 |
| `iconify-icon.min.js` | Iconify 自定义元素 | `<iconify-icon icon="…">` | 菜单/关闭/外链图标 |

> 首页脚本从全局解构：`const { useState, useEffect, useRef } = React;` 与 `const { motion, useInView } = Motion;`。

---

## 5.6 数据构建与校验脚本 `scripts/`

### 5.6.1 `build_phone_report_data.py`（导出，只读源库）

- **用法**：`python -X utf8 scripts/build_phone_report_data.py --db <路径>`；未传 `--db` 时依次读取环境变量 `RD_DB_PATH` 与本机默认路径。`check_phone_report.py` 同样支持 `--db`。
- **输入**：RD 的 SQLite 归档（`posts`、`so_records`、`so_records_ocr` 三张表）。
- **只读保证**：`file:…?mode=ro` + `PRAGMA query_only=ON` + `PRAGMA integrity_check == 'ok'`；导出前后各取一次 **SHA-256** 并在结尾断言"源库未变"。
- **主流程**：
  1. 解析周次（`2026 W\d+` → ISO 周起止日期）与月份；
  2. 汇总周/月度分品牌份额 → 计算 `others = 100 − Σ母品牌`，断言合计 ∈ [90, 100.2]，且**子品牌之和 ≤ 母品牌**；
  3. 按 6 个系列的别名匹配累计销量，**单位归一为万台**（`万=1`、`K台=0.1`、`亿=10000`），断言周次恰为 13–37；单位缺失（W17）置 `null` 并附 `missingReason`；
  4. 汇总 TOP30 排名（OCR 低置信度剔除、NFKC 归一化、跨品牌前缀补齐），并记录已人工核对的名称纠正（`560 元气版 → S60 元气版` 8 条、`K1000 Pro Max → K100 Pro Max`）；
  5. 首销/构成/对比/价格抽取（正则匹配 `配置 价格元`），并记录 8 条"原文写下降但被提取为正"的环比方向校正（只写审计，不改源库）；
  6. 输出 `pages/phone-market/data.json`（紧凑 JSON + 换行），并在 stdout 打印摘要统计。

### 5.6.2 `check_phone_report.py`（契约校验）

断言清单（节选）：

- 源库 SHA-256 与 `data.json → meta.databaseHash` 一致；
- 周份额期次恰为 13–38，月份额 3–8；每期六品牌 + 其他 = 100（±0.001）；
- 每个 `records` 记录可回溯到源库同一 `id`，`quote` 必须出现在对应原帖 `text_raw`；
- 系列周次恰为 13–37，单位缺失点必须 `value=null` 且含 `missingReason`；
- 排名每期恰含 1–30 名，且断言 `"value" not in p`（**排名不得当销量**），OCR 置信度 ∈ {high, medium}；
- 首销单位必须为 `K台` 且换算正确；构成占比合计 100；
- `prices` 恰 24 条、`directionFixes` 恰 8 条、`sources` 全部指向 `https://weibo.com/7928198622/` 前缀；
- **隐私断言**：序列化结果中不得出现 `cookie.txt`、`SUB=`、`C:\Users`、`D:\Projects`、`profile_image_url`、`following`；
- 十年数据：年份恰为 2016–2025，每年 5 个品牌、`share`/`shipments` 合计与 `total` 一致（±0.30001）、份额降序、`share-estimate` 年份出货量必须等于折算值、并列名次如 `[1,2,2,4,4]`；
- 成本样本：6 组、品牌集合为 {苹果, 荣耀, vivo}、发布日顺序合法、价格必须出现在来源证据文本中、来源域名限定 Apple/Honor/vivo 官方站；
- 页面结构：HTML `id` 唯一、锚点都能命中、CSS 字号 ≥ 14px、禁止词（`旧版/新版/旧表/新表/上一版/本版/待核/识别待确认`）不得出现。

### 5.6.3 `check_memory_report.py`（契约校验）

- 合约价契约：`statistic=publication_forecast`、`priceBasis=contract`、`unit=% QoQ`、DRAM 口径不含 HBM；季度序列与 DRAM/NAND 区间**逐项硬断言**；每季 `source` 归属且 `status` 含"预测"；
- 所有来源 URL 以 `https://` 开头、日期 ≤ `meta.verified`、`evidence` 非空；
- 行业统计：份额合计 = 100、最后一项 `basis='remainder'`、`outlook.note` 以"混合ASP包含"开头；
- **带宽数学**：断言 64-bit DDR5 双通道 = 102.4 GB/s（不得减半）、32 Gb/s GDDR × 12 = 1536（不重复乘编码系数）、HBM 单栈 2048 / 8 栈 16384；`cells[].states == 2^bits`；
- **唯一数据源**：`data.meta.contractData` 解析后必须等于 `assets/data/memory-contracts.json`；`cost-analysis.contractData` 指向同一文件；断言 `'contracts' not in phone_cost`；
- 教学示意语义：相册 5 步且"照片文件仍保留"、第 4 步含"回收/缓存"、第 5 步含"重新初始化"；AI 两模式各 4 步且含"提前加载"、"复用"、"检查点"；
- 成本情景：`memoryCost×increase%×passThrough% == 200`、`baselinePrice == 4500`、`status` 含"假设"；
- 页面集成：入口页 id 唯一、`report.js` 中所有 `$('…')` 目标 id 必须存在于 HTML、必需内容标记（`假设情景/GB是容量单位/推理/环比/TBW/DWPD`）齐全、**不得出现 `cdn.` 或 `Chart(`**、三个页面都必须引入 `assets/theme.css` 与 `assets/site.css` 且不得含 `research-dark`、所有 `report.css` 字号 ≥ 14px。

---

## 5.7 数据契约与单一数据源

| 契约 | 权威文件 | 消费方 | 保护机制 |
| --- | --- | --- | --- |
| 季度合约价预测 | `assets/data/memory-contracts.json` | 存储报告 `report.js`、手机报告 `report.js` | `data.meta.contractData` / `cost-analysis.contractData` 引用；断言"只能有一份副本" |
| 手机同容量首发价证据 | `pages/phone-market/cost-analysis.json` | 手机报告 `report.js`、存储报告 `report.js`（经 `meta.phoneData`，来源加 `phone_` 前缀） | 存储报告只导入被引用到的来源 ID |
| 十年年度市场数据 | `pages/phone-market/history.json` | 手机报告历史章节 | 只存"已采用"数据；禁止另建替代数列 |
| RD 观测快照 | `pages/phone-market/data.json` | 手机报告全部图表 | 由 `build_phone_report_data.py` 生成，`databaseHash` 锁定源库 |

`memory-contracts.json` 结构：

```
meta   : { verified, unit:"% QoQ", priceBasis:"contract",
           statistic:"publication_forecast",
           scope:{ dram:"传统DRAM，不含HBM", nand:"整体NAND Flash" }, methodology }
contracts[4] : { quarter:"2026 Q1..Q4", dram:[low,high], nand:[low,high], source, status:"…预测" }
sources   : { tf1..tf4: { label, date, url, evidence, kind:"forecast" } }
```

---

## 6. 关键约定与不变量

1. **可读性下限**：全站可见文字最小 14px，正文 16px；SVG 图表按实际缩放补偿字号；三个页面样式表与校验脚本共同保证。
2. **来源可追溯**：任何数字都要有 `url`（https）+ `date/checked` + `evidence`；不使用无来源数字，不把预测写成已实现值。
3. **口径不可混用**：`reported` 与 `share-estimate` 分列；份额"其他"为计算余项；`ranking` 只表示名次、不代表销量；环比方向校正只进审计、不改源库。
4. **数据/正文/视觉分离**：改主题只动 `assets/theme.css`；改数据只动 JSON；报告图表配色一律从 CSS 变量读取（`themeValue()`），类名不带硬编码色值。
5. **渐进增强、无 JS 可读**：`reading.js` 在缺 DOM 时直接退出；页面提供 `<noscript>` 提示；报告页有加载失败降级文案。
6. **可访问性**：分段控件用 `aria-pressed`，当前章节用 `aria-current="location"`，滑块用 `aria-valuetext`，图表点用 `tabindex` + 键盘 Enter/Space，弹窗用原生 `<dialog>` + 焦点管理，触控目标 ≥ 44px。
7. **主题安全**：`prefers-reduced-motion` 关闭动效；`@media print` 展开 `<details>`、隐藏交互控件。
8. **部署一致性**：不得再引入深色主题类（`research-dark`），三个页面必须同时引用 `theme.css` 与 `site.css`。

---

## 7. 维护与扩展指南

### 7.1 更新数据的标准流程

| 场景 | 步骤 |
| --- | --- |
| 更新手机周度/月度观测 | 1) 复核 RD 归档与新增周次 → 2) 修改 `build_phone_report_data.py` 中的已审阅窗口/别名/纠正项 → 3) 运行导出脚本 → 4) `python -X utf8 scripts/check_phone_report.py` → 5) `node --check pages/phone-market/report.js` |
| 更新十年年度数据 | 直接编辑 `history.json` 的 `annual` 与 `sourceIds`（唯一入口），再跑手机校验脚本 |
| 更新物料价格样本 | 编辑 `cost-analysis.json` 的 `pairs`，每组补齐 `oldSources/newSources` 与官方 URL，同时更新 `meta.verified` |
| 更新季度合约价预测 | 只改 `assets/data/memory-contracts.json`（会自动影响两个报告），再跑 `check_memory_report.py` 与 `check_phone_report.py` |
| 更新存储报告技术/来源 | 改 `memory-market/data.json` 或 `guide.json` → 跑 `check_memory_report.py` |

> 记忆口诀（见 `pages/*/README.md`）：**先核对原文，再改结构化数据与相关段落，最后跑校验脚本**。

### 7.2 新增一份报告页的推荐步骤

1. 新建 `pages/<name>/` 目录，放 `data.json`、`report.js`、`report.css`、可选 `guide.json`；
2. 入口 HTML 按顺序引入 `theme.css → <name>/report.css → site.css → editorial.css`，`defer` 加载 `report.js`（长文可再加 `reading.js` 并为章节加 `data-reading-title`）；
3. 复用共享类名（`.site-container/.site-card/.site-header/.site-dialog/.site-table`）而非自定义配色；
4. 加一个 `scripts/check_<name>_report.py`，把"口径一致性"写成断言；
5. 在首页 `#portfolio` 的"行业洞察"区块添加入口卡片。

### 7.3 替换视觉主题

只改 `assets/theme.css` 的令牌值；页面布局不动、数据不动。替换后按 `assets/README.md` 的检查清单验证：桌面与 390px/768px 布局、14px 下限、图表文字实际缩放、键盘焦点、来源弹窗。

---

## 8. 已知注意点与技术债

1. **Iconify 图标数据仍走公网 API**：`vendor/iconify-icon.min.js` 默认 `resources:["https://api.iconify.design"]`，首页图标按需从该域拉取；离线化打包留待站点重构完成后处理。
2. **首页与报告页技术栈不同**：首页是 React SPA（依赖 vendor），报告页是原生 JS（零依赖）。修改时不要互相套用模式（例如不要在报告页引入 React）。
3. **报告页必须 HTTP 预览**：`file://` 下 `fetch` 被阻断，交互动画不会渲染（有降级提示，正文仍可读）。
4. **未提交变更**：当前工作区中 `index.html` 与两个 `pages/*.html` 处于已修改状态，`assets/`、`scripts/`、`pages/memory-market/`、`pages/phone-market/` 为未跟踪目录——按当前状态推送会破坏报告页，提交前必须整目录入库。
5. **两份 `report.css` 相对独立**：手机与存储报告各有一份 `report.css`，均消费同一套 `--site-*` 令牌但布局类不同名，修改共享令牌时需同时回归两页。

---

## 9. 附录：完整文件清单

| 文件 | 规模 | 类型 | 说明 |
| --- | --- | --- | --- |
| `index.html` | 3727 行 | 入口 | 简历首页（React SPA） |
| `vendor/react.production.min.js` | 10.7 KB | 运行时 | React 18 |
| `vendor/react-dom.production.min.js` | 131.8 KB | 运行时 | ReactDOM 18 |
| `vendor/framer-motion.js` | 124.8 KB | 运行时 | 动画库（UMD） |
| `vendor/tailwind.min.js` | 407.3 KB | 运行时 | Tailwind 浏览器构建 |
| `vendor/iconify-icon.min.js` | 22.1 KB | 运行时 | Iconify 图标元素 |
| `assets/theme.css` | 62 行 | 样式 | 主题令牌 |
| `assets/site.css` | 60 行 | 样式 | 共享组件 |
| `assets/editorial.css` | 46 行 | 样式 | 编辑风与阅读系统 |
| `assets/reading.js` | 46 行 | 脚本 | 阅读导航与进度 |
| `assets/README.md` | — | 文档 | 视觉系统说明 |
| `assets/data/memory-contracts.json` | 2.6 KB | 数据 | 季度合约价预测（唯一权威） |
| `pages/memory_chip_price_analysis.html` | 92 行 | 入口 | 存储报告骨架 |
| `pages/china_phone_market_analysis.html` | 134 行 | 入口 | 手机报告骨架 |
| `pages/memory-market/data.json` | 13.0 KB | 数据 | 行业营收/份额/技术参数/来源 |
| `pages/memory-market/guide.json` | 9.5 KB | 数据 | 教学示意数据 |
| `pages/memory-market/report.js` | 206 行 | 脚本 | 存储报告渲染与交互 |
| `pages/memory-market/report.css` | 38.5 KB | 样式 | 存储报告布局 |
| `pages/memory-market/README.md` | — | 文档 | 口径与维护说明 |
| `pages/phone-market/data.json` | 158.1 KB | 数据 | RD 观测快照 |
| `pages/phone-market/history.json` | 15.2 KB | 数据 | 十年年度数据 |
| `pages/phone-market/cost-analysis.json` | 6.3 KB | 数据 | 涨价样本与成本情景 |
| `pages/phone-market/report.js` | 422 行 | 脚本 | 手机报告 SVG/DOM 图表与交互 |
| `pages/phone-market/report.css` | 33.4 KB | 样式 | 手机报告布局 |
| `pages/phone-market/README.md` | — | 文档 | 口径、核验与验收清单 |
| `scripts/build_phone_report_data.py` | 210 行 | 工具 | SQLite → data.json 只读导出 |
| `scripts/check_memory_report.py` | 96 行 | 工具 | 存储报告契约校验 |
| `scripts/check_phone_report.py` | 155 行 | 工具 | 手机报告契约校验 |
| `images/*` | 0–4、50–54 | 资源 | 首页轮播图（WebP，共 2.2MB） |
| `favicon.svg` | — | 资源 | 站点图标（LC 标记，三个页面共用） |
| `.claude/launch.json` | — | 配置 | 本地启动配置 |

---

## 10. 视觉重构方案（2026-10-21，待确认）

> 状态：本轮仅出方案，未改动页面代码与数据。方案经确认后再进入 P1。
> 目标：统一首页与两份报告的视觉语言；抽出共享组件；移除 Iconify 公网依赖；全程不改数据口径、不改 `scripts/` 现有断言。

### 10.1 现状判断

- 首页是 React + Tailwind 浏览器运行时 + framer-motion，视觉为彩色渐变 Bento；两份报告是原生 JS + 编辑排版。三页共用同一套 `--site-*` 令牌，但首页的粉彩卡片、渐变图标底、`rounded-3xl` 与报告的细线、宋体标题、克制留白不是同一种语言。
- 共享层偏薄：`theme.css` 62 行、`site.css` 60 行、`editorial.css` 46 行；两份 `report.css` 分别为 346 行与 65 行长行，类名交集只有 8 个（`.current/.dialog-top/.hero-actions/.hero-description/.report-section/.section-heading/.source-link/.two-column`）。页头、页脚、弹窗、进度条、卡片、按钮各自实现。
- 图标：首页 28 个 Material Symbols 图标全部走 `iconify-icon` 公网 API；报告页不用 Iconify，靠文字符号与 1 个内联 SVG。仓库唯一的运行时公网依赖就是图标。
- 数据与契约层是强项：6 个数据 JSON、3 个 Python 校验脚本、唯一数据源与口径断言都已存在。重构必须只动展示层。
- 当前工作区不干净：`assets/`、`scripts/`、`pages/*-market/` 未跟踪，`index.html` 与两个入口页已修改。动工前必须先建基线提交，否则无法回滚。

### 10.2 视觉方向（已选 B-lite）

2026-10-21 确认：采用 **B-lite**。它是 B 杂志感的排版语言 + A 的可读性约束：宋体只用于标题与数字，正文仍用系统无衬线 16px；所有可见文字不低于 14px；报告保持数据密度，不改成跨页画册。

方向稿：`design/b-lite-preview.html`；桌面/手机首屏截图 `design/preview-desktop.png`、`design/preview-mobile.png`。方向稿未改现有页面与数据。

样式契约：`design/b-lite-spec.md`；样式标本：`design/b-lite-styleguide.html`；共享样式：`design/b-lite.css`（方向稿与标本共用，已从方向稿的 `<style>` 抽出）。

| 方向 | 关键词 | 对 `theme.css` 的改动范围 | 状态/风险 |
| --- | --- | --- | --- |
| A 克制编辑风·精修 | 细线、宋体标题、系统无衬线正文、单一蓝强调、等宽数字 | 约 6 个令牌：`--site-radius-card 10→6`、`--site-radius-feature 16→10`、`--site-space-card 28→24`、`--site-shadow` 减淡；新增三级字号令牌与 `--site-font-mono` | 备选；变化最克制，首屏冲击不足 |
| B-lite 杂志感轻量版（已选） | 大字号宋体标题、暖纸底、发丝线、无圆角、一个强调色、等宽数字 | 约 12 个令牌：`--site-bg/panel/line/text/muted` 转暖；`--site-radius-*` 归零；增强 `--site-font-heading`；新增 `--site-font-mono` 与标题字距令牌 | 采用；首屏冲击与报告可读性平衡 |
| C 技术感 | 冷灰底、网格线、等宽眉题/数字/表头、数据优先 | 约 10 个令牌：`--site-bg/line/line-strong` 转冷；`--site-radius-card 4`、`--site-radius-feature 6`；新增 `--site-font-mono`；`--site-header-height 80→64` | 备选；更像仪表盘，个人简历温度下降 |

三案共同不动：`--site-brand-*`、`--site-chart-dram/nand/hbm`、`--site-heat-*`、`--site-mix-*`、`--site-font-min/body/line-height`、`--site-positive/warning`。图表配色仍由 `themeValue()` 读取 CSS 变量，保证口径语义不随皮肤漂移。

### 10.3 信息架构

**首页（锚点保持不变）**

| 顺序 | 区块 | 处理 |
| --- | --- | --- |
| 1 | 页头 | 身份 + 7 个锚点 + “研究”入口；移动端汉堡菜单 |
| 2 | Hero | 改为“姓名 + 方向 + 一句定位 + 3–4 个证明数字 + 主次 CTA”；去掉重复的“应聘人”与长段自述 |
| 3 | `#core` 核心优势 | 由 1 张长卡拆为 3 张短卡，每张一句结论 + 两行证据 |
| 4 | `#achievements` 主要成绩 | 4 张指标卡上移；长文收进 `<details>`；去掉与 `#core` 重复的数字块 |
| 5 | `#work` 工作轨迹 | 改为纵向时间线（时间/公司/职位/2 条职责），完整职责折叠 |
| 6 | `#skills` 技术栈 | 5 组标签，去掉多色粉彩；AI 提效单列一条 |
| 7 | `#portfolio` 作品与研究 | 两份报告升为 2 张大卡（标题 + 一句论点 + 1 个关键数字 + “阅读报告”）；4 个附件与 GitHub 看板降为紧凑列表 |
| 8 | `#hobbies` 个人爱好 | 收为 2 张紧凑卡，保留两个轮播 |
| 9 | `#contact` + 页脚 | 联系方式三行；页脚补两份报告、GitHub、版权 |

增：Hero 证明数字带、报告大卡、页脚研究入口。
删/并：重复自述、重复指标块、过量彩色胶囊、`gradient-text` 标题。
不改：所有现有 `id`，避免旧链接失效。

**存储报告**

| 顺序 | 区块 | 处理 |
| --- | --- | --- |
| 0 | 共享页头 | 统一 `.site-header`，保留章节目录、当前章节、阅读进度 |
| 1 | 封面 | 标题、导语、byline 保留；新增“先看三个结论”条（只用现有正文，不新增数字） |
| 2–9 | `#reality` → `#outlook` | 顺序不变；标题层级、图注、来源按钮统一 |
| 10 | `#sources` | 保留；新增“相关研究”卡（手机报告）+ 返回简历 |
| 11 | 页脚 | 统一 `.site-footer` |

不加章节、不删章节；`#bandwidth/#nand/#storage-specs/#implications` 等深链接全部保留。

**手机报告**

| 顺序 | 区块 | 处理 |
| --- | --- | --- |
| 0 | 共享页头 | 改用 `.site-header`；新增“目录”弹窗与 `[data-reading-title]`，与存储报告同一套 `reading.js` |
| 1 | Hero | 保留快照面板；文案与 CTA 统一 |
| 2 | `#insights` | 保留“先看三个事实”，作为摘要 |
| 3–11 | `#history` → `#methodology` | 顺序不变；`#context` 可并入 `#history` 作为“市场背景”子块（可选，保留锚点） |
| 12 | “相关研究” | 新增，链接存储报告 `#basics/#prices` |
| 13 | 页脚 | 统一 `.site-footer` |

**三页交叉导航**

| 从 | 到 | 位置 |
| --- | --- | --- |
| 首页 | 存储/手机报告 | `#portfolio` 大卡 + 页脚 |
| 存储报告 | 首页 / 手机报告 | 页头身份 / 页脚 / 文末“相关研究” |
| 手机报告 | 首页 / 存储报告 | 页头身份 / 页脚 / 文末“相关研究” |
| 报告内 | 章节 | 页头 4–5 个锚点 + 目录弹窗 + 阅读路线 |

站内链接同标签打开，外链（GitHub、腾讯文档、厂商原文）保持新标签；报告页始终保留“返回简历”。

### 10.4 共享组件抽取

无构建链意味着没有 HTML include。结论：**CSS 与 JS 抽到 `assets/`，HTML 结构保留三份但标准化，并用校验脚本锁住结构**。不引入 JS 注入页头/页脚（会破坏无 JS 可读与 SEO）。

| 组件 | 现状 | 目标 | 动作 |
| --- | --- | --- | --- |
| 页头 | 存储 `.site-header.report-chrome`；手机 `.masthead`；首页 React `Navigation` | `.site-header/.site-identity/.site-header nav` | 从两份 `report.css` 抽出重复样式；首页组件改用共享类 |
| 页脚 | 三页三种 | `.site-footer` + `.site-footer-links` | 统一类名与链接矩阵 |
| 卡片 | `.site-card` + `.chart-card/.analysis-card/.context-card/.snapshot-panel/.series-card/.launch-card/.subbrand-card` | `.site-card` 基础 + `--feature/--quiet/--data` 修饰 | 各页只保留布局修饰类 |
| 按钮/链接 | `.site-button/.primary-link/.quiet-link/.download-link/.text-button/.source-link/.play-button` | `.site-button`、`.site-button--quiet`、`.site-link`、`.site-icon-button` | 保留旧类别名一阶段，迁移后删除 |
| 分段控件 | `.site-segmented` 与 `.segmented` | `.site-segmented` | 去掉重复定义 |
| 标签 | 首页 Tailwind 彩色胶囊 + `.scope-badge/.teaching-badge/.price-type` | `.site-tag` + 语义变体 | 统一尺寸与对比度 |
| 表格 | `.site-table-wrap` 与 `.table-scroll` | `.site-table-wrap` | 统一横向滚动与焦点 |
| 图注/注释 | `.site-note/.chart-note/.site-caption` | 两级：正文注 + 图注 | 去掉 `.chart-note` 重复 |
| 来源弹窗 | 两份 `report.js` 各自 `showSource`，弹窗内部结构不同 | `dialog.site-dialog` + `[data-source-dialog]` | 行为抽到 `assets/site.js`，两页只传数据 |
| 阅读进度 | 存储 `reading.js`；手机 `report.js` 自写 `.reading-progress` | `.site-reading-meter` + `--reading-progress` | 手机删除自写进度，统一 `reading.js` |
| 章节标题 | 两份 `report.css` 各自 grid | `.section-heading` + `--split` | 只保留一套 |
| 图标 | Iconify 自定义元素 | `Icon`/`<svg><use>` | 见 10.5 |

明确从页面里抽出的内容：

- `pages/memory-market/report.css`：`.site-header` 覆盖、`.site-dialog`、`.site-reading-*`、`.site-card` 内边距覆盖、`.section-heading` 基础网格。
- `pages/phone-market/report.css`：`.masthead/.identity*/.home-link/.reading-progress/.skip-link/.container/.primary-link/.quiet-link/.segmented/.chart-note/.notice/.footer`。
- `pages/*/report.js`：`showSource`、弹窗关闭、手机端滚动进度与当前章节计算；图表绘制与 `readableCharts()` 保留在各页。
- `index.html`：`.glass-effect/.nav-blur/.card-hover/.kpi-value` 等遗留适配层，迁移到 `site.css` 后删除。

### 10.5 图标与内联

首页现有 28 个 Material Symbols：`menu/close/chevron-left/chevron-right/keyboard-arrow-down/open-in-new/bolt/storefront/apartment/bar-chart/payments/trending-down/handshake/hub/tune/group/auto-awesome/memory/smartphone/link/sports-esports/send/explore/monitoring/mail/call/location-on/pedal-bike`。报告页另有文字符号 `☰ × ↗ ↓ → ▶` 与 1 个电源内联 SVG；建议补 `play/printer/arrow-up` 三个图标，统一视觉。

方案：`assets/icons.svg` 作为图标源文件；每个页面在 `<body>` 顶部内联一个隐藏 `<svg>` sprite，只包含本页用到的 symbol；首页提供 `Icon` 组件，报告页用 `<svg class="site-icon"><use href="#i-xxx"/></svg>`。删除 `vendor/iconify-icon.min.js` 与所有 `<iconify-icon>`。尺寸用 CSS `1em` + `font-size` 控制，装饰图标 `aria-hidden="true"`，纯图标按钮补 `aria-label`。

优点：零网络请求、`file://` 下也显示、无构建。代价：三页各有一份 sprite；用 `scripts/check_site.py` 校验 `use` 目标存在、页面未再出现 `iconify`。图标许可（Material Symbols，Apache 2.0）写入 `assets/README.md`。

### 10.6 构建链结论

**不需要。** 继续零构建：无 `package.json`、无打包、无 CDN；首页 JSX 已是预编译 `React.createElement`；报告页原生 JS/CSS。新增的 Python 脚本只做校验或可选的图标片段生成，不参与运行时。若未来要做 HTML partial，需引入构建步骤，当前明确不做。

### 10.7 数据层边界

| 文件 | 允许改 | 禁止改 |
| --- | --- | --- |
| `assets/data/memory-contracts.json` | 本轮不改 | 季度、区间、单位、口径、`status`、来源 URL/日期 |
| `pages/memory-market/data.json` | 展示文案（`sources[].label`、`evidence`、`segments[].reading`、`outlook.note` 等） | 数值、单位、统计期、`kind`、`basis`、`source` 指向 |
| `pages/memory-market/guide.json` | 步骤标题/说明文案 | 5/4/4 步数、`active` 取值、校验关键词（回收/缓存/重新初始化/提前加载/复用/检查点） |
| `pages/phone-market/data.json` | 不手改；只由 `build_phone_report_data.py` 重新导出 | 任何手写数值、`databaseHash`、排名语义、`prices` 条数 |
| `pages/phone-market/history.json` | `methodology` 措辞 | 年度总量/份额/出货量、`shipmentsBasis`、并列名次、`sourceIds` |
| `pages/phone-market/cost-analysis.json` | `meta.limits` 措辞 | 6 组价格、日期、来源、`scenario` 默认值、`contractData` 路径、禁止内嵌 `contracts` |

HTML 文案可改，但不得新增未经验证的数字、日期、来源；不得出现校验脚本的禁词（旧版/新版/旧表/新表/上一版/本版/待核/识别待确认）。

校验补充（只加不减，不改现有断言）：

1. 新增 `scripts/check_site.py`：三页都引入 `theme/site/editorial`；无 `iconify`/`api.iconify.design`；所有 `<use href="#i-*">` 命中 sprite；所有 CSS（含内联 `<style>`）字号 ≥14px；所有 `href="#..."` 命中 id；页头/页脚包含首页与两份报告链接；手机报告不再有自写 `.reading-progress`。
2. 新增 `scripts/check_data_baseline.py` + `scripts/data-baseline.json`：对 6 个数据 JSON 做 SHA-256 基线；视觉改造期间数据必须逐字节不变；需要更新数据时显式跑 `--update` 并复核。
3. 扩展 `check_memory_report.py`：新增 `editorial.css`、`site.js`、`#readingDialog`、`data-reading-title` 章节、文末相关研究链接、图标 `use` 目标存在等断言。
4. 扩展 `check_phone_report.py`：新增 `data-reading-title`、`#readingDialog`、`site.js`、相关研究链接、无自写进度条、图标 `use` 目标存在等断言。
5. 任何 DOM id 变化，改 HTML 与 `report.js`，不改断言；`node --check` 三份 JS 继续跑。

### 10.8 分阶段执行与验收

| 阶段 | 内容 | 验收 |
| --- | --- | --- |
| P0 基线 | 新建 `design/2026-editorial-refresh` 分支；先把当前未跟踪目录与已修改文件整体提交；记录数据哈希与 1440/768/390 截图 | 工作区干净；现有两个校验脚本 PASS；基线哈希与截图入库 |
| P0.5 方向确认 | 审阅 `design/b-lite-preview.html`（1440/768/390），确认首屏 3 秒测试 | 首屏能回答“是谁/做什么/证据”；所有可见文字 ≥14px；无横向溢出；选定后再改正式页面 |
| P1 共享层 | 选中方向改 `theme.css`；扩充 `site.css`；`editorial.css`；新增 `assets/site.js`；迁移两报告的页头/页脚/弹窗/进度 | 两报告可正常加载；390/768/1440 无横向溢出；弹窗 Esc/焦点；打印；减少动效；校验 PASS |
| P2 图标 | 建 `assets/icons.svg` 与内联 sprite；首页 `Icon` 组件；移除 Iconify | 网络面板无 `api.iconify.design`；28+ 图标全部显示；`check_site.py` PASS |
| P3 首页 | Hero、证明数字、区块顺序、报告大卡、页脚 | 7 个锚点可达；移动菜单；站内链接同标签；无重复自述；控制台无错误 |
| P4 存储报告 | 共享组件、摘要条、相关研究、排版 | `check_memory_report.py` PASS；所有 `$('id')` 命中；深链接展开；来源弹窗；打印；数据零 diff |
| P5 手机报告 | 共享组件、阅读目录、相关研究、图表排版 | `check_phone_report.py` PASS；滑块/播放/热力图/价格筛选/弹窗；390 下 SVG 字号 ≥14；数据零 diff |
| P6 收尾 | 三页交叉导航矩阵、无障碍、`CODE_WIKI.md` 更新、分阶段提交 | 链接矩阵完整；三份 JS `node --check`；两脚本 PASS；Wiki 与实际一致 |

通用验收：可见文字 ≥14px、正文 16px；键盘可完成导航/分段/滑块/弹窗；`prefers-reduced-motion` 生效；打印隐藏交互控件并展开 `<details>`；无 404、无控制台错误、无水平滚动。

### 10.9 执行记录（2026-10-21）

- **P0 基线**：`112a451`，分支 `design/2026-editorial-refresh`；提交当前站点、数据、校验脚本与 B-lite 方向稿。
- **P1a token/共享样式**：`8a696c1`；`theme.css` 落 B-lite 暖纸底、近黑文字、方角、14px 下限；`site.css`/`editorial.css` 统一按钮、分段、表格、页脚、弹窗与进度样式。
- **P1b 共享行为**：`05db746`；手机报告改用 `.site-header` 与 `reading.js`，新增九章阅读目录，移除自写进度条；统一页脚与两份报告互链；`reading.js` 支持 `data-reading-label`。
- **校验**：`check_memory_report.py`、`check_phone_report.py`、`check_data_baseline.py` 全部 PASS；三份 JS `node --check` 通过；1440/390 截图无横向溢出、无控制台错误。
- **待办**：P2 图标内联；P3 首页信息架构；P4 存储报告结构；P5 手机报告结构；P6 `check_site.py`、交叉导航与文档收尾。
- **未纳入基线**：`.vite/` 缓存删除与 `.trae-html-share-packages/` 为工具产物，未提交。
