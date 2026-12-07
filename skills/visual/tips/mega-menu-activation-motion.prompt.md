---
title: Mega Menu Activation Motion
description: "你正在实现顶部导航 mega menu：Products/Solutions/Resources 等触发项共享一个面板，hover 或 focus 在触发项之间切换时，需要处理 pill、chevron、面板内容和 hover intent 的运动关系。"
keywords:
  - mega menu
  - navigation menu
  - active pill motion
  - menu crossfade
  - chevron rotation
  - hover activation
  - shared indicator
---
你正在实现顶部导航 mega menu：`Products` / `Solutions` / `Resources` 等触发项共享一个面板，hover 或 focus 在触发项之间切换时，需要处理 pill、chevron、面板内容和 hover intent 的运动关系。不要把每个菜单项做成立即变色、内容瞬切的一组独立按钮；你要维护的是一个连续的状态机：意图何时确认、激活指示如何迁移、面板内容何时替换。

## 先分清三件事

mega menu 的常见问题，是把三类逻辑混在一个 `onMouseEnter` 里：

| 问题 | 负责回答 | 归属 |
| --- | --- | --- |
| 意图判定 | 用户是路过、扫向面板，还是明确要切换？ | safe polygon / hysteresis |
| 激活状态 | 哪个 trigger 当前拥有面板？ | 菜单状态机 |
| 运动表达 | pill、chevron、内容如何迁移？ | 本篇 |

safe triangle / safe polygon 的几何构造不在这里重复：级联菜单见 [cascade-menu-geometry.prompt.md](./cascade-menu-geometry.prompt.md)，trigger → 二维 panel 见 [hover-card-menu.prompt.md](./hover-card-menu.prompt.md)，时间迟滞见 [hover-intent-hysteresis.prompt.md](./hover-intent-hysteresis.prompt.md)。本篇假设这些意图规则已经存在，专注它们确认之后，界面如何动。

## 激活不是即时换色

pointer 到达某个 trigger，不等于用户已经确认要切换菜单。尤其是在横向扫过导航时，中间项不应连环激活。激活应有节制，但节制不能退化成迟钝。

可用模型：

1. pointer 进入候选 trigger；
2. 候选进入 `pending` 状态，接受很短的 dwell/方向确认；
3. 如果用户在安全通道内继续移向 panel 或其他明确目标，不切换；
4. 如果用户停留或明确移回 trigger，候选变为 active；
5. 激活后才迁移 pill、旋转 chevron、替换内容。

关键原则：延迟来自意图证据，不是固定 timeout 的迷信。几何与时间的组合规则以 hover intent 相关篇为准。

## 运动所有权

| 元素 | 应该怎么动 | 不应该怎么动 |
| --- | --- | --- |
| 导航外壳 | 静止 | 随菜单内容缩放、漂移 |
| active pill | 作为共享元素滑动并改变宽度 | 每个 trigger 各自淡入淡出背景 |
| chevron | 逐帧旋转，反映展开方向 | 立即替换上下两个图标 |
| 面板容器 | 位置稳定；尺寸尽量稳定或受控变化 | 每次切换跳动 |
| 面板内容 | 原地 crossfade，无位移 | 旧内容滑出、新内容滑入造成多余方向语义 |
| trigger 文本 | 保持位置和基线稳定 | 因 active 字重/字号变化而位移 |
| debug safe polygon | 实时反映真实判定几何 | 用一张装饰贴图假装安全区 |

## pill 是同一个对象

active pill 表达的是"当前激活项"这一状态，而不是某个 trigger 自己拥有的背景。因此它应该是一个共享元素，在不同 trigger 之间连续迁移。

实现要点：

- 菜单容器内只渲染一个 pill 层，位于 trigger 文本之下；
- active 改变时测量旧 trigger 与新 trigger 的位置、宽度；
- pill 从旧 rect 插值到新 rect；宽度随目标变化，而不是先消失再出现；
- 迁移途中 pill 可以短暂覆盖两个标签的一部分，这正是连续性的证据；
- 不要用 `scaleX` 粗暴拉伸圆角 pill，圆角会被非均匀变形；绝对定位的 pill 插值 `left/width` 或使用能保留圆角几何的 mask/clip 方案更合适；
- trigger 文本本身不应因 active 而改变宽度。若需要字重变化，必须避免字形宽度造成布局位移，或干脆不用字重作主要编码。

## chevron 是方向信号，不是状态贴纸

展开项的 chevron 可以从向下旋转到向上，收起时反向旋转。正确做法是同一个图形元素逐帧旋转，而不是两枚不同图标硬切。旋转幅度不大，但它给"这个 trigger 当前连接着打开的面板"一个低成本方向信号。

注意：chevron 的旋转应服从激活状态，而不是 pointer 短暂经过。否则扫过导航时会出现一排 chevron 抖动。

## 内容切换：原地 crossfade

Products/Solutions/Resources 的内容通常不是同一对象的连续变形；它们是不同类别的菜单内容。因此共享元素飞行并不适用，纯 opacity crossfade 反而更诚实。

规则：

1. 面板容器位置不变，尺寸尽量不变；
2. 旧内容原地淡出，新内容原地淡入；
3. 两层内容都不位移，除非位移有明确导航方向语义；
4. crossfade 时长保持短，一般 150–250ms；
5. 如果不同内容高度不同，高度变化要滞后于或平滑叠加在 crossfade 之后，不能让面板跳变；
6. 内容替换只在激活确认后发生，不因 pointer 路过候选项而预演。

这类切换和行级 reel 不同：行级 reel 表达同一字段的值替换，mega menu crossfade 表达整个内容类别替换。粒度不要混用。字段级规则见 [diff-reel-animation.prompt.md](./diff-reel-animation.prompt.md)。

## 状态机比动画队列重要

至少要能表达这些状态：

```text
closed
opening
open(activeItem)
switching(fromItem, toItem)
closing
```

以及这些事实：

- 当前 active trigger；
- 候选 trigger 及候选开始时间；
- pointer 是否在 panel/trigger/safe polygon 内；
- 当前 panel 是否可交互；
- 动画进行到哪个阶段。

不要在 mouseenter/mouseleave 里直接启动一串互相覆盖的 timeout。状态机的意义是让中途反向、快速扫过、进入 panel、键盘 focus 等事件都有确定结果。

## debug 可视化必须同源

如果为了设计审查或开发调试显示 hover 安全区多边形，它必须渲染真实判定几何：顶点来自最近 pointer 位置，底边/边段来自真实 panel/trigger 几何，随 pointermove 重建。它不是蓝色装饰多边形。

生产界面通常不显示这个多边形；它更像 debug layer。显示与否都可以，但真假不可妥协。假几何会让设计审查失去意义。

## 键盘与触屏

- 键盘 focus 不应套用 pointer safe polygon；方向键、Enter、Escape 有独立语义。
- focus 切换 trigger 时，pill 与内容可以复用同一运动语言，但激活时机由 focus/keyboard 操作决定。
- 触屏没有 hover 路径。tap 展开、tap 切换、外部 tap 关闭即可；不要模拟不存在的 hover intent。
- screen reader 中菜单展开状态、当前项、面板内容结构必须正确；pill 和 chevron 只是视觉冗余，不是唯一语义。

## 常见失败模式

- pointer 一碰到 trigger 就激活。后果：横向扫过导航时菜单连环切换，panel 内容烟花式闪烁。
- 每项自己的背景各自淡入。后果：激活态被感知成多个独立装饰，而不是同一个状态在迁移。
- pill 瞬移。后果：用户看不出激活从 Products 移到了 Solutions，只能重新解析导航。
- 内容滑动切换。后果：产生了"左右导航/分页"的错误方向语义；实际上只是类别替换。
- 面板高度随每项内容瞬时跳动。后果：用户刚要点击的链接在脚下移动。
- chevron 硬切或路过即转。后果：方向信号变成噪声。
- 用 timeout 代替几何。后果：手慢用户进不了 panel，手快用户被延迟拖住；斜向路径问题仍未解决。
- debug polygon 与真实命中逻辑不同源。后果：审查看到的是理想状态，用户实际遇到的是另一套行为。

## 验证要求

- 横向快速扫过多个 trigger：不连环激活，chevron 不抖动，内容不烟花式 crossfade。
- 从 active trigger 斜向移入 panel：panel 保持打开；明确移向其他内容时立即关闭或按规则切换。
- 慢放 pill 迁移：它是连续滑动并变宽，不是消失后重现在新位置；圆角不因 scaleX 变形。
- chevron 慢放：逐帧旋转，不发生图标硬切。
- 内容 crossfade：两层内容均无位移；面板外框位置稳定；高度变化无跳点。
- 动画中途反向：从 Products → Solutions 迁移中回到 Products，状态机可平滑接管，不播完旧队列。
- 键盘全程操作：focus、展开、关闭、Esc 行为正确，无 pointer 几何污染。
- reduced motion：pill 可以即时迁移或简化为状态变化，但 active 项、chevron 状态和内容归属仍清晰。
