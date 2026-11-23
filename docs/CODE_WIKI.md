# Code Wiki · 林成哲的简历与研究站

本站使用静态 HTML、CSS 和原生 JavaScript。报告由原生 SVG、DOM 和静态 JSON 渲染。

## 入口与本地预览

| 页面 | 入口 | 专用资源 |
| --- | --- | --- |
| 简历、履历与作品 | `index.html` | `assets/home.css`、`assets/home.js` |
| 存储芯片涨价溯源 | `pages/memory_chip_price_analysis.html` | `pages/memory-market/` |
| 中国手机市场观察 | `pages/china_phone_market_analysis.html` | `pages/phone-market/` |

从仓库根目录启动 HTTP 服务，访问对应入口。

```powershell
python -m http.server 8766 --bind 127.0.0.1
```

报告通过 `fetch()` 请求本地 JSON，日常预览使用 HTTP。用 `file://` 打开报告时，浏览器通常会限制这些请求，静态正文与资源加载反馈仍由页面提供。静态部署以仓库根目录为站点根，保持目录层级和相对链接。

## 页面和交互

- 首页将姓名、履历、成绩、技能、研究作品、个人爱好和联系方式组织在同一页。旧公开锚点 `#core`、`#achievements`、`#work`、`#skills`、`#portfolio`、`#hobbies`、`#contact` 继续使用。
- 首页轮播图片来自 `images/0.webp`–`4.webp`（骑行）及 `images/50.webp`–`54.webp`（咖啡店）。`home.js` 管理轮播、灯箱和移动菜单。
- 报告各自的 `report.js` 加载资料，渲染图表、控件与来源弹窗。章节的 `id` 和 `data-reading-title` 供 `assets/reading.js` 生成完整目录。该脚本缓存章节位置，布局变动后重测，滚动时更新进度和当前项。打印会暂时展开报告正文的折叠内容。
- 首页和两篇报告的页脚互相链接。内联 SVG 图标以本页 `<symbol>` 和 `<use>` 关联，图标源见 `assets/icons.svg`。
- 简历事实由 `resume/林成哲-数据分析-经营分析-主简历.docx` 维护。首页下载的是 `resume/lin-chengzhe-data-analysis.pdf`。更新事实时同时复核投递变体和首页文案。

## 样式系统

[全站视觉系统](../assets/README.md) 记录令牌、公共组件和回退方式。三个入口依序加载 `assets/theme.css`、`assets/site.css`、`assets/editorial.css`，再加载专用样式。轻入场由 `assets/reveal.js` 观察静态标记为 `data-reveal` 的元素。

[历史 B-lite 规范](../design/b-lite-spec.md) 及 `design/` 中的旧原型、PNG/WebP 截图供方案回溯。

## 数据与证据

| 资料 | 维护位置 |
| --- | --- |
| 季度传统 DRAM 和整体 NAND 合约价预测 | `assets/data/memory-contracts.json`，两个报告共同读取 |
| 存储行业、技术参数和来源 | `pages/memory-market/data.json` |
| 存储教学示意 | `pages/memory-market/guide.json` |
| 手机 RD 观测快照 | `pages/phone-market/data.json`，由 `scripts/build_phone_report_data.py` 从 SQLite 只读导出 |
| 2016–2025 中国手机年度数据 | `pages/phone-market/history.json` |
| 新机价格证据与成本情景 | `pages/phone-market/cost-analysis.json`，存储报告也引用相关价格 |

- 更新研究数字时一并核对统计期、来源、单位和证据性质。季度合约价保留发布时预测口径，手机年度品牌数据以 `shipmentsBasis` 区分披露出货量与按份额估算。
- `data.json` 中的 `meta.databaseHash` 记录手机 RD 源库的导出时哈希。`scripts/data-baseline.json` 记录六个研究 JSON 的哈希，数据更新后按实际核对结果维护。
- 细节见 [存储报告维护](../pages/memory-market/README.md) 和 [手机报告维护](../pages/phone-market/README.md)。

## 检查

```powershell
python -X utf8 scripts/check_site.py
python -X utf8 scripts/check_data_baseline.py
python -X utf8 scripts/check_memory_report.py
python -X utf8 scripts/check_phone_report.py
node --check assets/home.js
node --check assets/reading.js
node --check assets/reveal.js
node --check pages/memory-market/report.js
node --check pages/phone-market/report.js
```

结构检查覆盖三个页面的共享资源、本地 SVG、页内和跨页锚点、字号下限、入场标记和页脚链接。报告数据检查验证各自数据口径和来源引用。再用 390 / 768 / 1440px 浏览器视图检查布局、键盘操作、图表标签与打印。
