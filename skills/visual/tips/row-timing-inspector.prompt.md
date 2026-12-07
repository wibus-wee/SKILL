---
title: Row Timing Inspector
description: "你正在实现日志、trace、构建输出、表格或时间线行的 hover/focus inspector：指针扫过某一行时显示相对开始、相对上一行或其他真实测量值。"
keywords:
  - timing inspector
  - log viewer
  - build log
  - trace row
  - hover inspector
  - relative time
  - row highlight
---
你正在实现日志、trace、构建输出、表格或时间线行的 hover/focus inspector：指针扫过某一行时显示相对开始、相对上一行或其他真实测量值。不要把它做成每行重新弹出的装饰性 tooltip；它应该是一个连续存在的检查器，锚定当前行，回答"时间到底花在哪一行"。

## 它不是普通 tooltip

普通 tooltip 的语义是"解释这个控件是什么"。行级 timing inspector 的语义是"正在测量当前行"。差别决定了行为：

- tooltip 可以随目标出现、消失；
- inspector 应该在扫描过程中持续存在，只更新锚点和读数；
- tooltip 的内容通常是静态文案；
- inspector 的内容必须由当前行数据实时计算。

如果用户连续扫过十行，看到的应该是一个稳定仪器在更新，而不是十个相继冒出来的气泡。

## 信息模型

双读数通常比单一时间戳更有诊断价值：

| 读数 | 回答的问题 | 计算方式 |
| --- | --- | --- |
| `since start` | 这一行距离任务开始多久？ | `row.timestamp - task.startTimestamp` |
| `since previous line` | 上一行到这一行之间卡了多久？ | `row.timestamp - previousRow.timestamp` |
| 原始时间戳 | 绝对时间是什么？ | 数据本身，通常小权重显示或按需展开 |

`since start` 负责定位全局进度，`since previous line` 负责定位间隙。构建日志排查的真实痛点往往是后者：两行时间戳几乎相同，说明没有卡顿；相邻两行差 `199ms`，说明耗时发生在这两行之间。

同毫秒行必须显示 `0ms`。这不是特殊情况，而是证明读数真实的最好场景：它说明界面没有为了好看而回避零值。

## 行为契约

1. **行高亮淡入，不是瞬时点亮。** 100–180ms 的 opacity/background 过渡足够；过慢会拖住扫描，过快则像闪烁。
2. **inspector 锚定行。** 指针换行时，inspector 沿垂直方向移动到新行；水平位置保持稳定，让用户不必重新瞄准读数。
3. **值原位更新。** 浮层位置变化与数值更新可以同时进行，但不要销毁重建整个浮层。标签 `since start` / `since previous line` 应固定，只有数字部分变化。
4. **数字更新服从 diff。** 如果只有个位毫秒变化，只滚动个位数字；单位和未变化数字不动。具体实现见 [diff-reel-animation.prompt.md](./diff-reel-animation.prompt.md)。
5. **错误行不依赖 hover 才可见。** 错误/警告行应有独立的低明度语义底色和文本层级；inspector 是补充诊断，不是唯一信号。
6. **终端/日志行保持机器形态。** 长行可横向滚动或硬裁切，不要为了浮层好看而换行重排日志。

## 视觉层级

inspector 是测量仪器，不是主角。视觉上应满足：

- 背景足够实，能在日志文本上保持可读，但不要大面积遮挡相邻行；
- 标签低亮度，数值高对比；用户扫读的是数字，不是 `since` 文案；
- 宽度由最长稳定格式决定，不要每次数值变化都抖动；
- 与行之间有小偏移，避免遮住正在阅读的行内容；
- 在密集日志中不应产生强阴影或厚重边框，1px hairline 与一级亮度差通常足够。

## 数据正确性

inspector 的信任来自每个值都能被审计。实现时把计算放在数据层，而不是渲染层临时猜：

```ts
const sinceStartMs = row.timestampMs - session.startTimestampMs;
const sincePreviousMs = previousRow
  ? row.timestampMs - previousRow.timestampMs
  : null;
```

注意几条纪律：

- 第一行没有 `previous` 时，应明确隐藏、显示 `—`，或显示定义的初始语义；不要伪造 `0ms`。
- 乱序、重复时间戳、跨时钟源的数据要先规范化；界面不应假装数据比实际更精确。
- 毫秒以下的精度只有确实可得时才显示；否则只是噪声。
- 流式日志中，新行插入可能改变"上一行"含义；已显示的 inspector 应随当前数据更新，而不是缓存过期差值。
- 如果行被虚拟滚动回收，inspector 与行数据的绑定必须随之清理；不要把 inspector 留在错误行上。

## 交互输入

### Pointer

pointer 移动时，inspector 跟随最近的有效行，而不是严格只在字形上方才激活。行是目标，不是字符；行间空隙接近某行时可以用最近行或垂直 hit-testing，但不能让高亮高频抖动。

### Keyboard

日志行如果可 focus，inspector 必须在 focus 时等价出现。键盘用户不能依赖像素级 hover。上下移动 focus 时，inspector 行为与 pointer 扫描一致。

### Touch

触屏没有持续 hover。可用 tap 选中某行并 pin 住 inspector，再提供关闭或切换行的方式；不要假装触屏上存在 hover 扫描路径。

### Assistive technology

inspector 不能只服务视觉扫描。对 keyboard/screen reader 用户，可以把当前行的 timing breakdown 作为 row 的 accessible description、可展开详情，或一个明确的"inspect row"操作暴露。不要把每次 pointermove 都丢进 live region——那会造成朗读洪水；语义等价不等于把视觉扫描原样播报。

## 性能与渲染

- 行高亮和 inspector 移动用 `transform`/`opacity`；不要用 `top` 逐帧触发布局。
- 虚拟列表中 inspector 应是列表层级的独立覆盖层，根据当前行 rect 定位，而不是每行各渲染一个隐藏 tooltip。
- pointermove 高频触发时，用 rAF 合帧更新；数据计算本身极轻，真正的风险是频繁 DOM 写入。
- inspector 的宽度、字体、tabular number 应在首次渲染时确定，避免值更新引发 layout shift。

## 常见失败模式

- 每行一个 tooltip，hover 时重新弹出。后果：扫描变成一连串出现/消失事件，读数无法比较。
- 数值是装饰数字。后果：用户用 inspector 诊断问题时被错误数据误导，信任归零。
- 浮层水平跟随指针漂移。后果：每行读数位置不同，扫读成本翻倍。
- 整串时间一起滚动。后果：无法看出 `1ms` 与 `199ms` 的差异来自哪一位。
- 第一行伪造 `0ms since previous line`。后果：缺失数据被表达成真实测量值。
- 错误行只有 hover 时才变红。后果：用户不扫日志就看不到最关键的失败位置。

## 验证要求

- 构造相邻两行同毫秒：确认显示 `0ms since previous line`，而不是空白或伪造值。
- 构造 `500ms → 699ms` 的相邻差值：确认读数严格等于两行时间戳差。
- 快速扫过多行：inspector 连续存在，水平位置稳定，无反复重建闪烁。
- 慢速检查数字更新：只有变化数字位滚动；标签、单位、未变化数字不动。
- 第一行、最后一行、乱序行、缺失 timestamp：语义明确，无伪造精确度。
- 虚拟滚动：inspector 不滞留到错误行，滚动时锚定或隐藏规则清晰。
- 键盘 focus 可完整使用；touch 有独立 pin/select 模型。
- screen reader 走查：当前行 timing breakdown 有可理解入口，且不会因高频 pointer/focus 移动产生朗读洪水。
- reduced motion：可以取消移动动画，但行锚定和读数仍准确可读。
