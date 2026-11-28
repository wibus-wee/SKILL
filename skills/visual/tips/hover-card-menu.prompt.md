你正在实现 hover card、hover menu、tooltip 或 flyout。不要使用 hide delay 掩盖 pointer 路径问题，也不要只实现静态 safe triangle。实现动态 safe pentagon / safe polygon。

目标：用户从 trigger 移向 floating panel 时，即使斜向移动、穿过二者之间的空白，也不会意外关闭；但用户明确移向其他内容时，必须立即关闭。

规则：
1. 根据 trigger 边缘、floating panel 边缘、pointer 当前位置和移动方向动态构造安全区域。
2. 安全区域不是固定三角形；应至少形成能覆盖 trigger 有效出口边和 panel 入口边的 pentagon/polygon。
3. pointer 在 polygon 内移动时保持打开；离开 polygon 才关闭。
4. polygon 随 pointer 移动和 panel 位置更新，不是一次计算后永久存在。
5. 不得依赖 timeout 猜测用户意图；timeout 只能作为极端边界保护，不能是主要机制。
6. 键盘 focus 和 touch 行为独立于 hover polygon，不要把 pointer 逻辑误套到非 pointer 输入。
7. 如果 panel 可交互，用户必须能把 pointer 移入 panel；如果 panel 只是 tooltip，也要考虑屏幕放大工具会跟随 cursor。

验证：
- 斜线从 trigger 移到 panel 不关闭。
- 横向/纵向绕过 panel 时立即关闭。
- 快速移动、慢速移动、跨过多行 inline trigger 时行为稳定。
- 相邻 trigger 不会被安全区域误遮挡或误激活。