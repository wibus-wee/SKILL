你正在实现嵌套卡片、按钮、输入框、图片或选中态背景。检查内外圆角是否真正同心，不要盲目使用相同 radius，也不要机械套用 concentric radius。

当内层形状与外层形状平行嵌套、且间距一致时，使用：
innerRadius = max(0, outerRadius - insetDistance)

规则：
1. 每个角分别计算，不要假设所有角 radius 相同。
2. insetDistance 是该方向上外层边界到内层边界的距离；padding、border、outline 都可能影响它。
3. 视觉连续性比 token 一致性更重要：相同 token 不保证同心。
4. 当 innerRadius 计算结果接近 0 或为 0，不要为了“同心”制造尖锐内角；重新评估 outer radius 或 inset 是否过大。
5. 不要在这些场景机械套用同心圆角：
   - 内层内容故意 full-bleed 或贴边；
   - 内层是独立控件，视觉重心需要对齐内容而不是外框；
   - 外层 radius 是装饰性的，内层采用不同形状语言；
   - 嵌套间距本身不一致。
6. radius 动效必须同步插值 outer/inner/inset，避免动画中间态出现偏心或边缘断裂。

验证：改变 padding、border width、radius token、density scale 后，内外曲线仍要么同心，要么有明确、可解释的独立性。