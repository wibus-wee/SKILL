你正在实现横向滚动 tabs 或 chip list。不要简单地隐藏 scrollbar；隐藏 scrollbar 不等于隐藏 overflow。

规则：
1. touch 设备可以没有持续可见 scrollbar，但必须用视觉线索表明两侧还有内容，例如 edge fade/mask。
2. edge fade 必须只在对应方向真的还有内容时出现；scroll 到底后必须消失。
3. desktop 可以条件渲染 chevron/scroll button，但不能让它们突然出现导致误点底层内容。
4. chevron 到边后应保持 disabled/low-opacity 状态直到 pointer 离开，再移除；不要在用户点击瞬间消失。
5. 键盘 focus 必须能进入被遮挡的 tab；使用 `scroll-padding` 保证 focus 不会被 chevron 或 fade 区域遮住。
6. chevron 本身不应抢走正常的 tab 键盘导航顺序。
7. mask/fade 是 affordance，不是装饰；它必须准确反映 scroll state。

验证：鼠标 wheel、trackpad、touch、keyboard、窄宽度、首尾位置、RTL 下，用户都能理解“哪里还能滚动”以及“当前是否到底”。