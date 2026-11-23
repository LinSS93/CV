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
- 让招聘方看懂求职者在每段经历中解决的问题、承担的职责以及取得的成果，并看到他在亲自经营门店的过程中怎样进一步锻炼数据分析能力。
- 用统一、轻量的现代视觉呈现简历和研究报告，让招聘方在手机上也能阅读和操作。
- 让首页体现网页的优势。招聘方可以按兴趣探索能力、对应项目和作品，也能像读传统简历一样按顺序读完。

## Constraints

- C1. 履历、项目及经营数字以求职者提供的简历与作品为依据，研究数据保留来源、观察期和统计口径。招聘方需要能核对结果的含义和来历。
- C2. 首页依次呈现个人资料、核心优势、工作经历与项目、作品。每段经历保留职责、做法和本段成果，方便招聘方判断本人做过什么。
- C3. 首页与报告使用同一套设计，在手机及性能较弱的设备上仍可阅读和使用；动效应轻量。招聘方可能在这些设备上打开网站。
- C4. 用简洁准确的中文，研究中保留影响结论的限定，删去重复的免责与防御性说明。招聘方需要快速抓住要点。
- C5. 招聘方能从首页查看作品、打开研究报告、取得联系方式并下载主简历，以便核实案例和联系求职者。
- C6. 项目说明与现有实现冲突时以实际实现为准，并在交付时列出发现的差异，让维护者知道网站的真实状态。
- C7. 本次求职方向为数据分析和经营分析，首屏视觉围绕分析工作展开。求职者这次不再寻找咖啡行业岗位。

## Temporary
