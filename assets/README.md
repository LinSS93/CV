# 全站视觉系统

以浅雾冰蓝为底，使用近黑系统无衬线中文和深钴蓝主操作。卡片通过浅色渐变、细边线和轻投影形成层次。正文基准 16px，注释、表头和图表标签至少 14px。

| 文件 | 职责 |
| --- | --- |
| `theme.css` | 颜色、字体、圆角、尺寸、表面与动效令牌 |
| `site.css` | 全站页头、身份标记、导航、卡片、按钮、分段控件、表格、页脚与焦点 |
| `editorial.css` | 阅读目录、进度、对话框、图注、入场规则与打印 |
| `reveal.js` | 为 `[data-reveal]` 提供一次性轻入场，内容默认可见 |
| `reading.js` | 两篇报告共用的目录、滚动进度、跳转聚焦与打印展开 |
| `home.css` / `home.js` | 首页专用布局、轮播、灯箱与移动菜单 |
| `icons.svg` | 内联 Material Symbols 图标源，采用 Apache 2.0 许可 |
| `data/memory-contracts.json` | 两篇报告共同读取的季度存储合约价预测 |

## 组件与回退

- 页面依序加载 `theme.css`、`site.css`、`editorial.css` 与页面专用 CSS。优先复用 `.site-header`、`.site-identity`、`.site-mark`、`.site-button`、`.site-icon-button` 和 `.site-dialog`。
- 普通卡、重点卡和控件的圆角分别使用 `--site-radius-card`、`--site-radius-feature`、`--site-radius-control`。使用 `--site-panel-frost`、`--site-elevation` 和 `--site-hero-bg` 以继承纯色回退。
- 页头实底为默认值。支持 `backdrop-filter` 的细指针桌面设备可启用 8px 模糊。800px 及以下、减少动态或降低透明度的模式使用实色表面。
- 入场适用于独立标题、小型卡片等局部内容。减少动态、节省流量、低规格设备或缺少观察器时直接显示。初始锚点、键盘焦点和打印也保持可见。
- 数据图形沿用主题中品牌、类别及区间语义色。切换主题时核对图表标签对比度、缩放、图例和预测属性。
- 桌面与 390px、768px 布局都要检查标题折行、页面横向溢出、锚点、键盘焦点、移动目录和来源弹窗。打印预览核对折叠正文、表格和来源。

[历史 B-lite 方向稿与规范](../design/b-lite-spec.md)
