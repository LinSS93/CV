> **历史方案。** 本文和同目录的 B-lite 预览、样式标本及旧截图记录早期设计。现行样式和组件说明见 [全站视觉系统](../assets/README.md)。

# B-lite 视觉规范（Style Spec）

> 版本：0.1 · 2026-10-21
> 状态：方向已确认，待 P0 基线 / P1 落地
> 参考实现：[`b-lite-preview.html`](./b-lite-preview.html) + [`b-lite.css`](./b-lite.css)
> 样式标本：[`b-lite-styleguide.html`](./b-lite-styleguide.html)

---

## 1. 目标与边界

B-lite = 杂志感的排版语言 + 编辑风的克制。首屏要有冲击，长报告要保持数据密度与可读性。

**只约束展示层。** 不改数据、来源、单位、统计期、口径与 `scripts/` 现有断言；不引入构建链、CDN、Iconify 或第三方 UI 库。

**文案可替换。** 规范固定的是容器、字号、间距、颜色与组件行为；文字只是容器里的内容。改文案不应改变页面结构。

---

## 2. 设计原则

1. **首屏 3 秒**：只回答“你是谁、你能做什么、证据是什么”。标题、证明数字、CTA 必须在第一屏可见。
2. **宋体只做标题与数字**：正文用系统无衬线 16px；中文长文不用宋体正文。
3. **一个强调色**：蓝色只给关键词、链接、关键数字与进度；不用于大面积底色。
4. **发丝线代替阴影**：1px 边框、留白与字号层级分层；不用投影、装饰性渐变、玻璃拟态（数据图的网格线除外）。
5. **文案可换，结构不换**：不把正文写进 CSS `content:` 或 SVG `<text>`；不用图片承载正文。
6. **14px 下限**：所有可见文字不低于 14px；不用 9–13px 的“微排版”换精致感。

---

## 3. Tokens

### 3.1 颜色

| Token | Value | 用途 |
| --- | --- | --- |
| `--paper` | `#F6F2EA` | 页面底色 |
| `--paper-deep` | `#EFE8DC` | 报告预览/次级区块底色 |
| `--white` | `#FFFDF8` | 卡片、弹窗、表格底 |
| `--ink` | `#16130F` | 主文字、深色研究卡、主按钮 |
| `--muted` | `#5F584D` | 正文次级、说明 |
| `--faint` | `#8B8275` | 标签、图注、页脚 |
| `--line` | `#D9D0C1` | 常规发丝线 |
| `--line-strong` | `#1B1712` | 章节头、关键分隔、页头底边 |
| `--accent` | `#245CE2` | 强调、链接、关键数字 |
| `--accent-light` | `#9DB6F5` | 深色底上的强调 |
| `--accent-soft` | `#E8EDFA` | 选中/柔和底（少量） |

**不改**：`--site-brand-*`、`--site-chart-dram/nand/hbm`、`--site-heat-*`、`--site-mix-*`、`--site-positive/warning`。图表的语义色不随皮肤漂移。

### 3.2 字体

| Token | Stack |
| --- | --- |
| `--serif` | `"Source Han Serif SC","Noto Serif CJK SC","STZhongsong","Songti SC","SimSun",Georgia,serif` |
| `--sans` | `-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif` |
| `--mono` | `"SFMono-Regular","Cascadia Mono","Consolas","Liberation Mono",monospace` |

### 3.3 几何与动效

| Token | Value | 说明 |
| --- | --- | --- |
| `--max` | `1280px` | 内容最大宽度 |
| `--gutter` | `clamp(20px,5vw,72px)` | 两侧留白 |
| Radius | `0` | 卡片/按钮/标签/弹窗；上限 2px |
| Shadow | `none` | 不用投影 |
| Border | `1px solid --line` / `--line-strong` | 发丝线 |
| Hover motion | `.25s ease` | 颜色/位移/背景 |
| Hero entrance | `.7s cubic-bezier(.2,.7,.2,1)` | 一次性上浮 14px；不循环 |

---

## 4. 字号阶梯

| 角色 | 字体 | 字号 | 行高 | 字距 | 字重 | 用途 |
| --- | --- | --- | --- | --- | --- | --- |
| Display | serif | `clamp(50px,8vw,110px)` | `1.0` | `-.035em` | 600 | 首页 Hero H1 |
| H2 | serif | `clamp(34px,4.8vw,62px)` | `1.1` | `-.03em` | 600 | 章节标题 |
| H3 | serif | `25px`（卡片）/ `22px`（成绩行）/ `21px`（时间线） | `1.25–1.3` | `-.015em ~ -.02em` | 600 | 卡片与列表标题 |
| Body | sans | `16px` | `1.75–1.9` | `0` | 400 | 长文正文 |
| Lead | sans | `clamp(17px,1.35vw,20px)` | `1.8` | `0` | 400 | Hero 导语 |
| Note | sans | `14px` | `1.8` | `0` | 400 | 注释、图注、来源 |
| Mono label | mono | `14px` | `1.6` | `.06–.12em` | 500–600 | 眉题、标签、表头 |
| Number | serif | `28–46px` | `1.05–1.2` | `-.03 ~ -.04em` | 600 | 关键数字；`tabular-nums` |

**硬规则**：所有可见文字 ≥14px；不使用的字号：9/10/11/12/13px。层级靠 `muted/faint` 颜色、字号差与留白，而不是缩小字号。

---

## 5. 布局与节奏

| 项 | 规则 |
| --- | --- |
| 页面容器 | `max-width:1280px`；`padding-inline:clamp(20px,5vw,72px)` |
| 章节间距 | `padding-top:clamp(72px,10vh,124px)` |
| 章节头 | `1.25fr / .75fr`；`gap:clamp(24px,5vw,80px)`；底线 `1px solid --line-strong`；`padding-bottom:26px` |
| Hero | `min-height:calc(100vh - 76px)`；meta 行 → H1 → 下部两栏 → 底线 |
| Hero 下部 | `1.15fr / .85fr`；`align-items:start`；上边框 `--line` |
| 证明数字 | 2×2 网格；`1px` 线；数字 clamp(34,3.2vw,46) |
| 三栏 | `repeat(3,1fr)`；列间 `1px solid --line`；移动端纵向 |
| 成绩行 | `48px / 1fr / 276px / 20px`；`26px 0`；底部发丝线 |
| 时间线 | `168px / 1fr / auto`；`26px 0`；底部发丝线 |
| 研究卡 | `1fr 1fr`；上/下 `--line-strong`；中间 `--line`；`min-height:456px` |
| 报告封面 | `1.15fr / .85fr`；标题 clamp(42,6vw,78) |
| 页脚 | 顶部 `--line-strong`；等宽 14px；移动端纵向 |

**断点**：`960px`、`640px`。具体见 §8。

---

## 6. 组件契约

| 组件 | Class | 关键规则 |
| --- | --- | --- |
| 页头 | `.head` / `.head-inner` / `.brand` / `.nav` / `.head-link` | sticky；`76px`（手机 `68px`）；底色 94% paper + blur；底部 1px line |
| 移动菜单 | `.mobile-menu` | `<details>`；`<=960px` 显示；菜单面板 `--white` + `--line-strong`，无阴影 |
| Hero | `.hero` / `.hero-meta` / `.hero-main` / `.hero-lower` / `.proof-grid` / `.proof` / `.hero-foot` | H1 只放 3–4 行；首屏含 CTA 与证明数字 |
| 章节头 | `.section` / `.section-head` / `.section-intro` | 标题与右侧 intro 底部对齐；移动端单列 |
| 三栏 | `.three-col` / `.index` | 每栏一个序号 + H3 + 14px 说明 |
| 成绩行 | `.metric-list` / `.metric-row` / `.metric-index` / `.metric-figure` | 数字右对齐；移动端数字落到正文下方、左对齐 |
| 时间线 | `.timeline` / `.timeline-row` / `.period` / `.tag` | 手机隐藏 tag，改为单列 |
| 图片带 | `.field-notes` | 两列 4:3；`saturate(.85)`；图注 14px；手机单列 |
| 研究卡 | `.research-grid` / `.research-card` / `.research-card--dark` | 浅/深两态；标题、论点、关键数字、简图；点击整卡 |
| 报告封面 | `.report-preview` / `.report-inner` / `.report-cover` / `.report-deck` / `.byline` | 报告标题可带一个强调词；byline 用等宽 |
| 数据图 | `.data-plate` / `.plate-head` / `.range-chart` / `.range-row` / `.range-track` / `.range-key` | HTML 区间条，不用小字号 SVG 文本；图注 14px |
| 正文 | `.article` / `.article-stats` | 正文最大 760px；统计条三列，手机单列 |
| 按钮 | `.btn` / `.btn.site-button--quiet` / `.text-link` / `.site-icon-button` | 主按钮深底；次按钮描边；最小高度 44–50px |
| 标签 | `.tag` / `.site-tag` / `.site-tag--accent` / `.site-tag--ink` | 等宽 14px；1px 边框；不堆多色 |
| 分段控件 | `.site-segmented` | `aria-pressed` 驱动；选中深底白字；按钮 ≥44px |
| 表格 | `.site-table-wrap` / `.site-table` | 外层横向滚动；表头等宽；数字 `tabular-nums` |
| 弹窗 | `.site-dialog` / `.site-dialog-top` / `.site-icon-button` | 原生 `<dialog>`；Esc/遮罩/关闭；焦点管理 |
| 阅读进度 | `.site-reading-meter` / `--reading-progress` | 3px；`scaleX`；由脚本写变量 |
| 注释 | `.site-note` / `.site-caption` | 14px；注释最大 68ch；图注上下发丝线 |
| 图标 | `.icon` / `.site-icon` | 16/20/24/28px；`1em` 跟随字号；装饰图标 `aria-hidden` |

---

## 7. 文案编辑规则

### 可以改

- 标题、段落、按钮文案、标签文字。
- `alt`、`aria-label`、图注、注释。
- JSON 中的 `label`、`evidence`、`reading`、`note`（保持原意与来源）。
- 章节顺序与折叠状态（必须同步锚点、目录与校验脚本）。

### 不要改

- `id`、`class`、`data-*`、`href`、`aria-controls`、`aria-labelledby`。
- 数字、单位、统计期、来源 URL/日期、`kind`、`basis`、`shipmentsBasis`、`databaseHash`。
- `theme.css` 的 token 值；要改先改本 spec。
- 不要把正文写进 CSS `content:` 或 SVG `<text>`；不要用图片承载正文。
- 新增数字必须有来源；没有来源就留空或删掉。

### 改完检查

1. 390 / 768 / 1440 三个宽度无横向滚动。
2. 标题不出现单字孤行；按钮不换行；证明数字不溢出。
3. 所有可见文字 ≥14px。
4. 锚点、目录、来源弹窗仍可用。

---

## 8. 响应式规则

### `<=960px`

- `.nav` 隐藏，`.mobile-menu` 显示。
- Hero 改为单列；`min-height:auto`。
- 章节头单列；三栏改纵向；成绩行 `40px / 1fr / 220px / 16px`。
- 时间线 `150px / 1fr`，隐藏 `.tag`。
- 研究卡单列；报告封面单列；notes 单列。

### `<=640px`

- 页头 `68px`；隐藏品牌副标题。
- Hero H1 `clamp(40px,11.2vw,54px)`；`.mobile-break` 生效（标题断行）。
- Hero 主区 `padding-top:32px`；导语下边距 `20px`；证明卡 padding `12px 14px 14px`；数字 `30px`。
- 成绩行 `32px / 1fr`；数字落到第二列下方。
- 时间线单列；图片带单列；统计条单列；页脚纵向。

---

## 9. 可访问性与打印

- 焦点环：`2px solid --accent`，`outline-offset:4px`。
- 触控目标 ≥44px（按钮、分段、滑块、目录）。
- 分段控件用 `aria-pressed`；当前章节用 `aria-current="location"`；装饰图标 `aria-hidden="true"`；纯图标按钮必须有 `aria-label`。
- `prefers-reduced-motion: reduce` 时关闭动画与平滑滚动。
- 打印：隐藏页头、按钮、交互控件与预览说明；展开 `<details>`；保留正文、表格与来源；避免卡片跨页断开。
- 弹窗：Esc、遮罩点击、关闭按钮都可用；关闭后焦点回到触发按钮。

---

## 10. 验收清单

- [ ] 1440 / 768 / 390 截图通过；`scrollWidth == clientWidth`。
- [ ] 首屏 3 秒测试：能回答“是谁 / 做什么 / 最强证据”。
- [ ] 所有可见文字 ≥14px；正文 16px。
- [ ] 页面中没有硬编码颜色（除 `b-lite.css` 的 token 定义）。
- [ ] 没有 Iconify / CDN / 第三方 UI 库。
- [ ] 键盘可完成导航、分段、滑块、弹窗；Esc 关闭。
- [ ] `prefers-reduced-motion` 生效；打印不丢正文。
- [ ] 数据 JSON 哈希未变；`check_memory_report.py`、`check_phone_report.py` PASS。
- [ ] 改文案后 390px 不出现孤字、按钮换行、横向滚动。

---

## 11. P1 落地映射

| 方向稿 | 生产层 | 动作 |
| --- | --- | --- |
| `--paper` | `--site-bg` | 替换 |
| `--paper-deep` | 新增 `--site-bg-deep` | 新增 |
| `--white` | `--site-panel` | 替换 |
| `--ink` | `--site-text` | 替换 |
| `--muted` | `--site-muted` | 替换 |
| `--faint` | `--site-faint` | 替换 |
| `--line` | `--site-line` | 替换 |
| `--line-strong` | `--site-line-strong` | 替换 |
| `--accent` | `--site-accent` | 替换 |
| `--accent-light` | 新增 `--site-accent-light` | 新增 |
| `--accent-soft` | `--site-accent-soft` | 替换 |
| `.head` | `.site-header` | 合并 |
| `.brand` / `.brand-mark` | `.site-identity` / `.site-mark` | 合并 |
| `.btn` | `.site-button` | 合并 |
| `.text-link` | `.site-link` | 合并 |
| `.research-card` | `.site-card--feature` | 新增修饰类 |
| `.metric-row` | `.site-metric-row` | 新增 |
| `.site-dialog` | `assets/editorial.css` | 迁移 |
| `.site-reading-meter` | `assets/editorial.css` | 迁移 |
| `.site-table` | `assets/site.css` | 迁移 |
| 弹窗/进度行为 | 新增 `assets/site.js` | 抽取 |

**不改**：任何 `id`、数据字段、来源 URL、校验断言。P1 只改样式与共享行为，P3–P5 才改页面结构。

---

## 12. 非目标

- 不改研究数据、口径、来源与结论。
- 不引入构建链、包管理器、CDN、Iconify。
- 不做全站深色模式。
- 不把报告改成整页杂志画册；报告优先保证数据密度与可读性。
- 不为“视觉冲击”牺牲 14px 下限、键盘可用性或打印完整性。
