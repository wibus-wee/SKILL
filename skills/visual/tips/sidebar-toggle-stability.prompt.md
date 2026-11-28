你正在实现可折叠 sidebar、app shell、动态 tabs 或面板宽度动画。控制按钮不能因为布局变化而跳动。

规则：
1. toggle 的视觉中心和 hit target 必须在 collapsed/expanded 两种状态下保持稳定，或有明确连续的动画路径。
2. sidebar 宽度变化不应把 toggle 推到另一个屏幕区域；用户连续点击时不应需要重新瞄准。
3. 如果 toggle 必须移动，移动必须是状态语义的一部分，而不是布局副作用。
4. 动画期间 hit target 不得与视觉位置分离。
5. collapsed/expanded 的 icon 方向、label、tooltip 和 aria-expanded 必须同步。
6. dynamic tabs 或内容宽度变化不能让 sidebar controls 发生连锁位移。

验证：快速连续点击、动画中途点击、不同 viewport、不同 sidebar 宽度、RTL、键盘 focus 下，toggle 都可预测。