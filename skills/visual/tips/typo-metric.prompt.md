你正在处理文字与图标、按钮、输入框或卡片边缘的对齐。不要把 font-size、line-height、content box 当成字形本身的视觉边界。

必须区分：
- em：字体设计尺度；
- lh：line box 高度；
- cap height：大写字母视觉高度；
- x-height：小写字母主体高度；
- ascender/descender：上下出头；
- glyph bounding box：具体字形的实际视觉边界；
- half-leading：line-height 中上下分配的额外空白。

规则：
1. 垂直居中文字时，不要默认数学中心就是视觉中心；按字体的 cap/x-height 和 half-leading 修正。
2. 与图标对齐时，优先对齐第一行文字的视觉中心，而不是整个文本块中心。
3. 全大写、小写、数字混排可能需要不同补偿；不要把一种修正套用到所有文字样式。
4. 如果字体本身度量质量差，优先修正字体选择/度量输入，而不是到处写魔法 translateY。
5. 所有修正必须使用 lh、cap、ex、em 等相对单位表达。

验证：不同字体、字号、字重、语言、大小写、数字混排、line-height 下，视觉中心仍稳定。