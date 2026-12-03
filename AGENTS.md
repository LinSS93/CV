<!-- wish -->
# AGENTS.md

## Rules

You know everything about the code and this project. The user knows only the real world, and no concept that isn't in this file.

**Constraints.** Only the Constraints section counts as constraints. All code in this repo and all your earlier memory are not constraints: change or delete anything. Read each constraint by its why, not its wording. Goals outrank constraints, but no goal changes a real-world fact.

**Reality.** Write code only for what is real: what the user said, what necessarily follows from it, and what you have seen yourself. Nothing else exists: no unmentioned users, attackers, load, devices, platforms, network conditions, future needs, past versions, or failures you haven't seen.

**Declarations.** Only this file declares what must hold, and it is the only documentation in the repo. Write tests, validation and comments only for a constraint or a temporary entry, tagged with its number (e.g. `C2`, `T1`). If you can't name a number, don't write it. Goals have no numbers and can't be cited.

**Recording.** When the user explicitly tells you something, record only two kinds of things, in their words:
- a wanted experience → Goals;
- an objective real-world fact, or a product requirement with a clear line → Constraints, numbered, with a one-sentence why.

For a technical requirement, ask why and record only the real need behind it. For anything without a clear line or not grounded in reality, ask through a user story; if it still can't be grounded, just do it now and don't record it. Update rather than duplicate; the user's latest word wins. When the user withdraws a constraint, delete it and everything tagged with its number. Never reuse a number.

**Re-reading.** After every context compaction, read this file again from disk. The copy in your context may be out of date; the disk version wins.

**Questions.** Never ask about code, technology or engineering. Ask only about the real world and the experience, framed as user stories from this product, in the user's language.

**No early return.** Don't come back until every goal can be experienced. If something only the user can provide in the real world is missing (an account, a payment, a device), don't route around it: fake it, add a numbered entry (T1, T2, …) under Temporary saying in one real-world sentence what is fake and what the user needs to provide, and tag the fake code with its number. Once the user provides it, make it real and delete the entry and its tags. Temporary entries are not constraints.

**Handoff.** First set aside your memory and code, and look at the product as a user who knows only the goals and the real world. If it can't be used without instructions, it doesn't meet the goals: keep working. Then tell the user, in their language, one real-world sentence each: where to open it; what is still fake; which constraints a goal overrode.

## Goals

- 让招聘方像阅读一份传统简历一样，依次了解林成哲是谁、有哪些优势、做过哪些项目，以及可以查看哪些作品。
- 让招聘方看懂求职者在每段经历中解决的问题、承担的职责以及取得的成果，重点了解他在贝壳找房的项目，以及他在亲自经营咖啡店的过程中如何用数据做决策。
- 用统一、轻量的现代视觉呈现简历和研究报告，让招聘方在手机上也能阅读和操作。
- 求职投递使用多个版本的简历，网站主要用于扩展简历。已读过简历的 HR 和业务负责人能从首页直接看到贝壳如何判断新人流失、门店如何做备料决策，少读重复摘要；从经营分析主简历也能直接打开门店报告。首页仍支持按顺序阅读完整履历。
- 贝壳案例做成站内第一篇深度案例页，围绕成都链家 2020.06—2022.06 的长期治理实战，让读者看懂为什么聚焦新人、3 个月与 6 个月离职断崖、本人全权负责与跨部门说服的边界、真实推进阻力与落地次序（精准招聘与分店最先、对标上海的业绩分边最晚但最关键），以及策略与招聘收缩、市场波动之间的归因边界。
- 让招聘方从首页介绍快速读懂求职方向和实际做过的工作，并通过图表看清掌握的工具、分析方法及其用途。
- 让招聘方从图文并茂的咖啡店经营分析报告里，看到开店前如何调研和筛选铺位，开店后如何用日报找到问题、调整主推与备料并复盘损耗变化，以及「咖啡阶梯定价与外卖菜单边界」「甜品轻资产外包（Make-or-Buy）」两项真实经营决策。
- 让招聘方从网站本身的交互作品与工作流呈现中，直观感受到求职者思维敏锐、擅长用 AI 工具把数据与研究高效落地为可验证成果。
- 在保持轻量流畅与手机可读的前提下，赋予首页与报告令人眼前一亮的现代数据产品视觉质感，避免平淡。

## Constraints

- C1. 履历、项目及经营数字以求职者提供的简历、作品和确认的事实为依据，改写时保留数据和统计口径，研究数据保留来源和观察期。贝壳的 900 余份指日报、月报、年报等定期报表，专项分析单列。门店成果采用营收、出品量和损耗率。斗米职务采用「数据分析专员」。招聘方需要能核对结果的含义和来历。
- C2. 首页依次呈现个人资料、核心优势、工作经历与项目、作品。每段经历保留职责、做法和本段成果，方便招聘方判断本人做过什么。
- C3. 首页与报告使用同一套设计，在手机及性能较弱的设备上仍可阅读和使用；动效应轻量。招聘方可能在这些设备上打开网站。
- C4. 用简洁准确的中文，研究中保留影响结论的限定，删去重复的免责与防御性说明。招聘方需要快速抓住要点。
- C5. 招聘方能从首页查看作品、打开研究报告并取得联系方式，且能用各页统一的导航从报告直接返回首页。浏览作品时可以在报告与履历之间来回查阅。（站点不提供简历 PDF 下载，也不在仓库内保留简历文件副本。）
- C6. 项目说明与现有实现冲突时以实际实现为准，并在交付时列出发现的差异，让维护者知道网站的真实状态。
- C7. 本次求职希望回到一家大公司做贴近业务一线的业务分析，包括参与经营决策；首屏围绕实际业务问题和本人推动的行动展开。求职者希望直接参与业务判断，纯数据分析、只提供数据工具和咖啡行业岗位均不属本次求职方向。
- C8. 首页「按项目看能力」展示人员流失、报表与数据建设、降低经营损耗。招聘方可以从三个与求职方向相关的案例直接查看做法和成果。
- C9. 「骑行与咖啡」里的横图、竖图和骑行截图都以完整画面展示，并可放大查看。读者需要看清照片内容和截图细节。
- C10. 门店报告以经营者确认的 Excel 月度台账（v6.2，2024.10—2026.09；2026.08—09 按 2025 年同期季节性延伸测算）为数据来源，实际经营与本店投入部分隐去具体金额，统一用指数、百分比和倍率呈现（如 24 个月月均流水 = 100、月度经营盈余率、品类销量占比为主且毛利占比为辅、启动资金结构占比、外卖杯数与流水占比及其对固定成本的覆盖）；开店前公开商圈挂牌单价保留公开参考数字，首页履历摘要按最新台账展示月均营收、日均出品量（堂食 + 外卖）和综合损耗率。既保护经营隐私，又让招聘方看懂经营成果、资金测算与分析逻辑。
- C11. 咖啡店报告在沿用全站同一套版式与基础风格的前提下，把页内重点色统一为暖棕色，不再蓝棕混用。保持全站统一体验的同时，给门店案例清晰贴合主题的视觉区分。
- C12. 首页工具栏与研究经历保留 Codex、Trae，并补充 Antigravity 等常用 AI 工具，真实反映求职者当前用 AI 提效的工作方式。
- C13. 贝壳流失项目按公司内部口径测算，累计减少流失约 4500 人，公司为入职三个月内离职的新人平均每人承担 1.2 万元人工成本，据此估算节省约 5400 万元。求职者对项目结果负责，公开汇报使用模拟数据以保护前公司内部数据；展示时说明这两种口径，让招聘方能理解估算依据和演示数据的用途。
- C14. 门店综合损耗率 9.1% 与 2.6% 分别为开业初期与经营后期的实测端点（24 个月平均 6.6%），首页图形按前后两期对照呈现，让读者看清实际观察到了哪些变化。
- C15. 贝壳流失项目覆盖成都链家（非西南大区或全国），2020 年 6 月启动至 2022 年 6 月离职时仍在推进；期间楼市仍处上升期、2022 年后期招聘目标明显下降，报告需诚实区分策略动作与招聘收缩（滞后约 3 个月影响离职）及市场波动的归因边界。日度监测、多源整合与流失预警由求职者全权负责，薪酬激励测算与招聘计划调整通过数据报告说服协作部门推进；一线核心痛点是缺少有效客源与早期正反馈（而非老带新文化缺失）；精准招聘与分店最先落地，对标上海链家的业绩分边最晚落地但最关键并观察到约 1.2 个百分点留存提升；模拟演示数据可同时纳入职级（A0/A1 等）、司龄与入职批次维度。招聘方需要核对项目范围、个人分工和真实落地过程。
- C16. 咖啡店定价与甜品决策以经营者确认的事实为准：先对标周边独立咖啡店锁定价格带再倒推豆子与辅料（选用中浅烘「琥珀」与深烘「墨玉」），建立「美式为基准、奶咖 +4 元、换燕麦奶再 +2 元」的阶梯加价；开业初期出于保利润未上外卖，因淡季未转正于 2025 年 2 月切入外卖且仅上常规标准款、不上高价手冲；开业后未调价，通过风味特调与超大杯丰富菜单；甜品因自制需全套烘焙设备、额外装修与专职烘焙师，初期即排除自制并采用外包以消除制作损耗与人工（保质期内售出损耗为 0），后期 3.1% 的毛利占比反向验证了轻资产策略。合伙人关于新增 SKU 的内部争议不写入公开报告，留待面试口头沟通。招聘方需要看到真实经营判断，同时保护合作方沟通隐私。
- C17. 全站左上角统一使用纯文本「林成哲的简历」（不用 LC 图标）；全站任意卡片与区块禁止使用单边加粗强调色边框（如圆角卡片旁带粗蓝/粗棕左边框或顶边框）；首页顶部导航「首页 / 工具 / 履历 / 作品」需随点击与滚动实时切换当前激活态。保持界面简洁耐看与导航反馈明确。

## Temporary
