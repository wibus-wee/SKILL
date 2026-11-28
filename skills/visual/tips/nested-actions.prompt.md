你正在实现一个整行/整卡可点击，同时内部还有 secondary action 的组件。不要用视觉层级假装解决嵌套交互问题。

规则：
1. 主 hit area 与嵌套 action hit area 必须在几何上明确分离；嵌套 action 的 padding 要扩大自身命中区域，而不是只靠小图标。
2. pointer/keyboard/touch 的 focus model 必须一致：用户能预测 Enter/Space/click 会触发哪一层。
3. 文本截断不能挤压或覆盖嵌套 action；需要为 action 保留稳定空间。
4. hover 主区域时，嵌套 action 的 hover/focus 状态仍要能独立表达。
5. 如果语义上确实需要 nested buttons，必须确认可访问性模型；否则拆成复合 widget 或使用更合适的 ARIA pattern。

验证：长文本、窄宽度、touch target 44px 附近、键盘操作、screen reader semantics 都可预测。