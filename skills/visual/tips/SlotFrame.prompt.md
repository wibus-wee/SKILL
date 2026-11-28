你正在实现一个包含图标/avatar/dot 和多行文字的提示框、按钮或列表项。不要使用 `align-items: center` 作为默认答案，因为它会把图标对齐到整个文本块，而不是第一行文字。

目标：让 slot（图标、avatar、checkbox、radio、dot 等）、第一行文字以及容器边缘在任意尺寸下都共享同一套视觉中心线。

规则：
1. flex 主轴交叉轴默认从顶部对齐：`align-items: start`，让 slot 跟随第一行，而不是跟随整个多行文本块。
2. slot 必须相对于第一行 line box 垂直居中：使用 `calc((1lh - var(--size)) / 2)` 作为 block 方向补偿。
3. 文字的实际视觉高度不是 `1lh`，而是接近 `1cap`；计算容器边缘和 slot 间距时，必须补偿 half-leading：`(1lh - 1cap) / 2`。
4. slot 与文字之间的视觉间距也要根据 slot 的实际视觉尺寸修正：`calc((1cap - var(--size)) / 2)`。
5. `--size` 必须是视觉尺寸，不是 SVG 文件盒尺寸；如果图标内部有留白，要先修正 viewBox/artboard。
6. 这个 primitive 不应只服务 icon；同一套 slot 几何必须能复用于 avatar、checkbox、radio、status dot。

验证矩阵：
- 单行文本、两行文本、窄宽度换行。
- 多种 icon size、padding、font size、line-height。
- icon、avatar、dot 混排时，它们的第一行中心线一致。
- 容器边缘到 slot、slot 到文字、文字 baseline/cap height 的间距在视觉上都成立。