---
title: Diff Reel Animation
description: "你正在实现数字、时间、命令、版本号或状态字符串的局部更新动画：计时器、构建耗时、日志读数、CLI 命令行，只有一部分字符或一行值发生变化。"
keywords:
  - diff reel
  - digit roll
  - number roll
  - odometer animation
  - line roll
  - monospace animation
  - text diff animation
---
你正在实现数字、时间、命令、版本号或状态字符串的局部更新动画：计时器、构建耗时、日志读数、CLI 命令行，只有一部分字符或一行值发生变化。不要把整串文本当成一个整体滚动或淡换；reel 的价值在于把 diff 可视化——哪一位变了、变了多少、什么没有变，都要能从动画本身读出来。

## 核心判断

**reel 是 diff renderer，不是数字 ticker。**

`45s 904ms → 45s 905ms` 的正确动画是：只有个位数字 `4 → 5` 滚动；`45s`、`90`、`ms` 和说明文字完全静止。若整串都滚动，用户只能看到"有东西变了"，看不到变化量级。若标签也动，用户甚至会怀疑字段身份变了。

## 先选对滚动粒度

| 粒度 | 适用 | 例子 | 不动部分 |
| --- | --- | --- | --- |
| 数字位 | 等宽数字、固定格式时间、计数器 | `904ms → 905ms` | 单位、标签、未变化数字 |
| token | 语义分段明确的字符串 | `v1.2.0 → v1.2.1` | 前缀、分隔符、未变化段 |
| 整行值 | 值作为整体被替换 | 旧构建命令 → 新构建命令 | 行标签、图标、分隔线、相邻行 |
| 内容块 | 整个类别都换了 | Products 菜单内容 → Solutions 菜单内容 | 面板容器、导航外壳 |

不要用大块粒度表达小 diff。反过来也不要把天然整体的替换拆成字符乱滚——`pnpm clean && pnpm tsx build.ts` 替换成另一条命令时，它就是一条新值，应作为整行滚动。

## 数字位 reel 的实现前提

逐位滚动不是单纯动画问题，它依赖排版结构。

1. **数字必须等宽。** 使用 monospace，或至少 `font-variant-numeric: tabular-nums`。比例数字会让列位置随内容漂移，逐位滚动立即失效。
2. **列位必须稳定。** 小数点、单位、前缀、后缀分别占据固定位置。不要让 `999ms` 变成 `1s` 时长宽突然变化；格式策略必须先统一。
3. **每一位一个 mask。** 需要滚动的数字列有独立的单行 overflow mask；未变化数字可以是普通静态文本。
4. **整串语义仍是一个值。** 视觉上拆成列，不等于 accessibility tree 也拆成一堆孤立数字。用 visually-hidden 文本暴露完整值，视觉动画层整体 `aria-hidden`；不要依赖 generic `span` 上的 `aria-label`，它在不同辅助技术中不一定可靠。

一个典型结构是：

```html
<span class="timing">
  <span class="sr-only">45 seconds 905 milliseconds since start</span>
  <span aria-hidden="true" class="timing-visual">
    <span class="static">45s&nbsp;90</span>
    <span class="digit-mask">
      <span class="digit-reel">
        <span class="digit-old">4</span>
        <span class="digit-new">5</span>
      </span>
    </span>
    <span class="static">ms&nbsp;since&nbsp;start</span>
  </span>
</span>
```

重点是这个例子里的分工：静态部分不参与运动，只有 diff 列在 mask 内滚动；`digit-old`/`digit-new` 是竖向 strip 的两帧。

### 最小实现路径

1. 把格式化后的值拆成带稳定 key 的 token：`literal`（单位、前缀、小数点）与 `digit[position]`（第 N 位数字）。token 的 key 必须来自格式位置，不要来自字符值；否则 `4 → 5` 会被当成删除 4、插入 5。
2. 对比旧 token 流和新 token 流。literal 相同则直接渲染静态文本；digit 值变化时，为该列生成一个包含旧值和新值的竖向 strip。
3. strip 初始显示旧值，下一帧用 `transform` 移到新值；transition 结束后提交静态新值并移除 strip。不要在每帧里持续重建 DOM。
4. 多位同时变化时使用同一时长、同一曲线、同一方向。它们是同一次数据更新，不应变成先后乱跳的 cascade。
5. 新更新在动画中途到达时，直接以当前视觉值为旧值接管，或跳到最新值；不要把中间过期值排队播完。

mask/strip 的 CSS 只需要保证三件事：单行高度、overflow 裁切、transform 运动。例如：

```css
.digit-mask {
  display: inline-block;
  height: 1em;
  line-height: 1em;
  overflow: hidden;
  vertical-align: baseline;
}

.digit-reel {
  display: inline-flex;
  flex-direction: column;
  transform: translateY(0);
  transition: transform 180ms ease-out;
}

.digit-reel[data-shift="up"] {
  transform: translateY(-1em);
}
```

这里的 `1em` 只是结构单位；实际项目应根据字体的 line box 或测量结果校准。真正不能妥协的是：mask 之外不可见，静态列不移动，transition 结束后 DOM 回到简单静态文本。

## 行级 reel 的实现前提

行级滚动用于"身份不变、值整体替换"的字段。例如 `Building` 标签不动，后面的命令从旧值换成新值。

行盒必须满足：

- 单行高度固定；
- `overflow: hidden`，上下缘硬裁切；
- 旧值和新值位于同一垂直轨道；
- 行标签、折叠图标、分隔线、相邻行不参与动画；
- 滚动期间不触发邻近行 reflow。

典型运动是旧值向上滚出，新值从下方滚入。方向要一致并有语义：如果向上代表"替换为更新值"，不要在同类组件里随机反向。动画时长大约 180–300ms；超过这个范围，命令行更新会显得阻滞。

一个可靠的行级结构是两行高的临时 track 外套一行高的 mask：

```html
<span class="line-mask">
  <span class="line-track is-replacing">
    <span class="line-old">@vercel/otel-internal@1.2.0 build /vercel/path0/packages/otel</span>
    <span class="line-new">pnpm clean && pnpm tsx build.ts</span>
  </span>
</span>
```

mask 高度等于单行 line box，track 从 `translateY(0)` 移到负一行高度。transition 结束后把静态值替换成新命令并移除旧节点。这样滚动中的字形自然被上下缘裁切，也不需要维护长期脱离文档流的 absolute 层。

## diff 算法不要求通用文本 diff

这里的 diff 是结构化 diff，不是把两个字符串交给通用 diff 库。先理解字段格式：

- 固定宽度时间：按列比较；
- 版本号：按语义段比较；
- 命令行：整值替换；
- 数字长度变化：进位本身就是变化内容，不能假装没发生。

`999ms → 1000ms` 时，新增一位会破坏原有列宽。可选策略只有两种：

1. 预留最大宽度，所有列位保持稳定；
2. 允许一次明确的宽度重排，但让标签和其他列按可预测路径移动。

不要在中途逐帧改变布局宽度，让周边内容抖动。

## 数值语义比动画方向更重要

如果滚动的对象是测量值，动画必须服从真实数据：

- `since previous line` 应等于当前行时间戳与上一行时间戳之差；
- 同毫秒的两行应显示 `0ms`；
- 不确定或缺失的值不要动画成看似精确的 `0ms`；
- 异步更新到达时，不应用动画把过期值伪装成实时值。

reel 可以吸引注意力，但不能修正错误数据。先保证值真实，再谈滚动。

## 边缘情况

- **进位/借位**：`999 → 1000` 或倒计时 `1000 → 999` 涉及宽度策略，必须单独测试。
- **小数点对齐**：小数位变化时，整数位和小数点不得漂移。
- **本地化**：千分位、decimal separator、单位和数字顺序会随 locale 改变；不要按英文格式硬编码列。
- **频繁更新**：输入比动画快时，直接接管当前位置或跳过中间值；不要排队播放一串过期动画。
- **减少 motion**：可以瞬时替换值，但最终状态、单位、标签仍要稳定。
- **RTL**：数字本身通常仍按数字排版规则处理，但周围文本方向变化时，标签和单位位置要随布局镜像验证。

## 常见失败模式

- 整串数字一起滚。后果：`1ms` 和 `199ms` 的差异在视觉上无法分辨，动画失去量化信息。
- 单位跟着滚。后果：`ms` 每秒都在漂移，用户无法建立稳定参照。
- 行标签跟着命令滚。后果：`Building` 被误读成也发生了替换。
- 滚动溢出相邻行。后果：行盒边界失效，用户看到上下行被污染。
- 省略号替换真实截断。后果：CLI/日志的机器形态被伪装成"完整信息"，用户不知道右侧仍有内容。
- 动画队列积压。后果：实时数据已经到 10s，界面还在从 3s 逐次滚到 10s。

## 验证要求

- 构造 `904ms → 905ms`：录屏逐帧确认只有个位数字列滚动，其余数字、单位、标签像素级静止。
- 构造 `0ms → 1ms` 与 `500ms → 699ms`：变化位数不同，运动范围应肉眼可区分。
- 构造 `999ms → 1000ms`：进位不引起周边内容抖动，或抖动有明确一次性重排。
- 行级替换时慢放：旧值在行盒上缘被裁切，新值从下方进入；任何帧都不溢出上下行。
- 高频更新：每秒多次变更值，动画不排队积压、不错乱、不遮挡最新值。
- accessibility tree：完整值可读，拆列动画不产出一串无意义数字；live region 更新频率合理。
- reduced motion：值仍准确更新，布局不依赖滚动才能理解。
