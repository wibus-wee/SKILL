你正在实现颜色系统、selected state、badge、chart 或 syntax highlight。不要把同一个颜色值在所有背景上视为同一种视觉颜色。

规则：
1. 同一颜色在不同背景上会显得更亮/更暗、更饱和/更灰；必须按背景层级补偿。
2. WCAG contrast 是底线，不是视觉和谐；满足 3:1/4.5:1 后仍可能显得生硬或浑浊。
3. 深色主题不是浅色主题简单反转；surface、border、shadow、accent 都需要重新调谐。
4. 彩色元素周围的 neutral surface 会改变它的感知强度；相邻颜色必须一起审查。
5. alpha 叠色会继承背景影响；关键状态不能只靠透明叠加碰运气。
6. forced colors / high contrast mode 需要独立语义，不要把视觉调谐当成可访问性替代。

验证：浅色、深色、dimmed、elevated surface、品牌色背景、disabled、selected、high contrast 下层次仍清晰。