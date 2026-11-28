你正在实现 tab 与 panel、popover 与 anchor、菜单与 trigger 相连的形状。不要让两个圆角矩形只是“靠近”；它们应该在接缝处形成连续轮廓。

规则：
1. 如果 active tab 与 panel 相连，接缝处的 bottom radius 应归零或过渡为 0，使轮廓合并。
2. 非 active tab 可以保持独立圆角，但 active 状态必须有明确的几何连接。
3. radius transition 不能与位置 transition 脱节；动画中间态不能露出缝隙、重叠或断裂。
4. border、background、shadow 必须在接缝处统一处理，不能出现双线或阴影泄漏。
5. popover/menu 如果视觉上从 anchor 生长，radius、offset、anchor pointing element 也必须遵循同一中心线。

验证：active tab 切换动画中逐帧检查接缝；不同 border width、radius、缩放比例、RTL 下没有 1px 缝隙或双重边缘。