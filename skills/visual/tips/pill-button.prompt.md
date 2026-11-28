# Pill Button Optical Spacing Pattern Prompt

你正在实现或审查一个“胶囊按钮”（pill button）。不要只看数值 padding 是否相等；目标是让文字、图标和胶囊边缘之间呈现一致的视觉间距。遵循以下模式：

## 适用边界

- 按钮是单行内容：文字 label、图标，或二者组合。
- 图标尺寸与文字行盒对齐，使用 `1lh`。
- 需要支持四种形态：纯文字、图标在开头、图标在结尾、纯图标。
- 使用 logical properties，保证 RTL/LTR 都正确。

## 核心原则

1. 胶囊圆端会“偷走”文字旁的视觉空间：即使水平 padding 是 16px，弧形边缘造成的平均视觉空间可能只有约 12px。
2. 图标应与圆形端帽同心，而不是只按水平 padding 放置。
3. 不要用 `999px` 参与光学补偿计算。浏览器会把视觉 radius clamp 到按钮高度的一半，但 `calc()` 中的 `999px` 不会自动等于 clamp 后的值。应该把实际 radius 定义为可计算的 `--pill`。
4. 边缘补偿不是写死在某一种 child 上；每种内容自己声明 `--edge`，首尾 child 统一消费它。

## 实现配方

```css
button {
  --py: 0.5em;
  --px: 1em;
  --pill: calc(var(--py) + 0.5lh);
  --r: var(--pill);

  display: inline-flex;
  align-items: center;
  padding: var(--py) var(--px);
  gap: max(var(--py), var(--px) - (1lh - 1cap) / 2);
  border-radius: var(--r);
}

.icon {
  width: 1lh;
  height: 1lh;

  /* 让图标与圆形端帽同心；通常为负 margin。 */
  --edge: calc(var(--py) - var(--px));
}

.label {
  /*
   * 补偿弧形端帽造成的平均视觉空间损失。
   * 几何含义：两个圆角缺失面积 / 按钮高度。
   * 当 r = pill 时，系数约为 0.2146 * pill。
   */
  --edge: calc(
    var(--r) * (1 - pi / 4) * var(--r) / var(--pill)
  );
}

button > :first-child {
  margin-inline-start: var(--edge);
}

button > :last-child {
  margin-inline-end: var(--edge);
}
```

## 为什么

- `--pill` 是单行按钮高度的一半：`vertical padding + line-height / 2`。
- `1lh - 1cap` 表示文字行盒与字形视觉高度之间的差；`gap` 公式用它修正图标与文字之间的视觉间距，并用 `max()` 防止间距小于垂直 padding。
- 圆端缺失面积来自正方形角区与四分之一圆面积差：`r² × (1 - π/4)`。两个角合计后除以按钮高度 `2 × pill`，化简为配方中的：
  `r × (1 - π/4) × r / pill`。
- 对图标使用 `py - px`：当水平 padding 大于垂直 padding 时产生负 margin，把图标拉向端帽中心；纯图标按钮也会自然变成正圆。

## 验证要求

实现后必须检查：

- 纯文字：两端视觉空间等于目标 `--px`，而不是被圆端压缩。
- 开头图标：图标与左端帽同心，四周视觉距离为 `--py`。
- 结尾图标：同样同心，不因为方向切换而偏移。
- 纯图标：按钮应为圆形，不是椭圆。
- 修改 `--py`、`--px`、字体大小、line-height 和 `--r` 后仍然成立。
- RTL 下首尾补偿仍然落在正确一侧。

不要通过硬编码像素、按具体文案调整、或只针对某一种图标位置写特例来“修复”；必须使用这套可组合的数学模型。
