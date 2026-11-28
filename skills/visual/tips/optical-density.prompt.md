你正在审查组件密度。相同 spacing token 在不同方向上不一定产生相同视觉间距。

检查：
1. 文字 line box 的 half-leading 会增加垂直视觉留白。
2. 圆角端帽会减少水平视觉留白。
3. 图标 artboard 内部留白会让数值尺寸大于视觉尺寸。
4. border、outline、shadow 会改变感知厚度。
5. 深色/浅色背景下，相同 contrast 和 blur 的视觉重量不同。

实现时必须把 token 值、字体度量和形状几何分开。允许最终视觉间距不是同一个 token；不允许因为“设计系统写了 16px”就接受视觉上明显不等。