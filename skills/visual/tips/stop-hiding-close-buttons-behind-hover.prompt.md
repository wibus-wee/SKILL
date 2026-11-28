你正在实现 tab close、列表删除、卡片 dismiss 或其他 destructive action。不要把 destructive action 默认藏在 hover 后面。

原因：hover reveal 会让按钮出现在 pointer 当前位置附近；用户可能只是移动经过，却在按钮刚出现几百毫秒内点击，造成误删/误关闭。

规则：
1. destructive action 必须始终可见，或始终有稳定、可预期的位置。
2. 给 label/主点击区域足够 `min-width`，让“选择对象”的命中区域明显大于“删除对象”的命中区域。
3. 主操作和 destructive 操作必须有清晰分离的 hit target；不要用视觉间距替代实际 hit area。
4. hover reveal 只适合不会直接造成破坏的入口，例如打开 menu；真正 Delete/Rename/Duplicate 应在 menu 内再次明确选择。
5. hover 出现/消失不能改变相邻元素位置，除非布局变化本身是稳定且可预测的。
6. keyboard focus 下可见性规则必须与 hover 等价，不能只服务鼠标用户。

验证：
- pointer 从相邻元素移动到目标元素并立即点击，不会误触 destructive action。
- 连续扫过多个项目时，不出现“按钮追着 cursor 出现”的不稳定区域。
- focus-visible、touch、小屏幕下都有等价可达路径。