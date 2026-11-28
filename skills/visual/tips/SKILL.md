---
name: tips
description: Implement or review UI details without trusting numeric equality as visual equality. Use when implementing or auditing interface components and interactions — buttons, pills, navigation active states, sidebars, tabs, scrollable lists, hover cards, tooltips, menus, popovers, nested actions, forms, typography, icons, spacing, density, colors, themes, layout animations, destructive actions — and routing to one focused tip that pairs design-perception rules with concrete verification requirements.
---

# UI Implementation Tips

A collection of focused implementation prompts for the visual and interaction
details that decide whether a UI feels correct. Each tip is a self-contained
prompt file: it states the scene you are in, the anti-pattern to reject, the
rules that govern the technique, and the verification matrix the result must
pass.

## How to use this skill

1. Identify which tip matches the work you are about to do — implementing or
   reviewing. The index below lists every tip with the scene it applies to.
2. Read the full tip file before writing or changing code. The index table
   is a routing index, not a substitute for the rules inside the file.
3. Apply the tip's verification matrix as part of your definition of done.
   A tip is not applied unless its verification requirements were checked.
4. When several tips apply, read all of them. They are designed to compose:
   for example, pill button spacing depends on typography metrics and optical
   density, and a hover menu's geometry depends on shape continuity.
5. Do not treat numeric token equality as the goal. Across these tips the
   recurring rule is that visual equality is what matters, and it usually
   requires compensating font metrics, shape geometry, and context.

## Tips index

| Technique | File | Applies when you are |
| --- | --- | --- |
| Active Navigation Item | [active-navigation-item.prompt.md](./active-navigation-item.prompt.md) | 实现侧边栏或导航列表的 active state |
| Concentric Border Radius | [concentric-border-radius.prompt.md](./concentric-border-radius.prompt.md) | 实现嵌套卡片、按钮、输入框、图片或选中态背景 |
| Editing Discipline | [editing-discipline.prompt.md](./editing-discipline.prompt.md) | 审查 UI 文案、说明文字、错误信息和文档 |
| Figure Ground | [figure-ground.prompt.md](./figure-ground.prompt.md) | 审查信息分组、卡片、浮层、分割线和背景层级 |
| Hanging Punctuation | [hanging-punctuation.prompt.md](./hanging-punctuation.prompt.md) | 实现左对齐/右对齐文本、引用块、列表、表格或标题 |
| Hover Card Menu | [hover-card-menu.prompt.md](./hover-card-menu.prompt.md) | 实现 hover card、hover menu、tooltip 或 flyout |
| Nested Actions | [nested-actions.prompt.md](./nested-actions.prompt.md) | 实现一个整行/整卡可点击，同时内部还有 secondary action 的组件 |
| Optical Density | [optical-density.prompt.md](./optical-density.prompt.md) | 审查组件密度 |
| Pill Button | [pill-button.prompt.md](./pill-button.prompt.md) | 实现或审查一个“胶囊按钮”（pill button） |
| Progressive Disclosure | [progressive-disclosure.prompt.md](./progressive-disclosure.prompt.md) | 设计复杂表单、设置页、开发工具或仪表盘 |
| Scrollable UI | [scrollable-ui.prompt.md](./scrollable-ui.prompt.md) | 实现横向滚动 tabs 或 chip list |
| Shape Continuity | [shape-continuity.prompt.md](./shape-continuity.prompt.md) | 实现 tab 与 panel、popover 与 anchor、菜单与 trigger 相连的形状 |
| Sidebar Toggle Stability | [sidebar-toggle-stability.prompt.md](./sidebar-toggle-stability.prompt.md) | 实现可折叠 sidebar、app shell、动态 tabs 或面板宽度动画 |
| Simultaneous Contrast | [simultaneous-contrast.prompt.md](./simultaneous-contrast.prompt.md) | 实现颜色系统、selected state、badge、chart 或 syntax highlight |
| Slot Frame | [slot-frame.prompt.md](./slot-frame.prompt.md) | 实现一个包含图标/avatar/dot 和多行文字的提示框、按钮或列表项 |
| Spatial Constancy | [spatial-constancy.prompt.md](./spatial-constancy.prompt.md) | 实现布局动画、展开收起、删除插入、tab 切换或拖拽排序 |
| Stop Hiding Close Buttons Behind Hover | [stop-hiding-close-buttons-behind-hover.prompt.md](./stop-hiding-close-buttons-behind-hover.prompt.md) | 实现 tab close、列表删除、卡片 dismiss 或其他 destructive action |
| Typo Metric | [typo-metric.prompt.md](./typo-metric.prompt.md) | 处理文字与图标、按钮、输入框或卡片边缘的对齐 |
| Visual Center | [visual-center.prompt.md](./visual-center.prompt.md) | 居中三角形播放键、箭头、图标、数字、圆形按钮或容器内容 |
| Visual Weight | [visual-weight.prompt.md](./visual-weight.prompt.md) | 平衡页面或组件构图 |
| White Space As Structure | [white-space-as-structure.prompt.md](./white-space-as-structure.prompt.md) | 审查页面密度和层级 |

## Adding a tip

1. Create `<slug>.prompt.md` in this directory. The slug is lowercase
   kebab-case and becomes the technique name.
2. Write the first content line as the trigger statement in the established
   form: `你正在<场景>。` It routes users to the tip, so name the concrete
   components or situations it governs. An optional `# Title` heading may
   precede it.
3. Write the body in the established shape: the anti-pattern to reject,
   numbered rules, and a verification matrix. Include implementation math or
   code when the technique has one correct geometric model.
4. Regenerate this file: `node scripts/generate-skill.mjs`. Commit the tip
   and the regenerated SKILL.md together. Do not edit the index or the
   frontmatter description by hand.
