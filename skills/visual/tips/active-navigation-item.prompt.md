你正在实现侧边栏或导航列表的 active state。不要只用低对比背景或只改变 font weight。

规则：
1. active state 必须有冗余视觉编码：背景、字重/颜色、独立 indicator 至少组合使用，而不能只依赖一种弱信号。
2. 对比度必须足以让低视力用户识别；不要依赖几乎不可察觉的 font-weight 变化。
3. 如果使用侧边 indicator bar，要考虑环境边界：
   - 放在外侧可能被屏幕/bezel 或容器边缘吞掉；
   - 放在内侧可能与 scrollbar、内容或分割线竞争。
4. indicator 两侧都需要 breathing room，让它被感知为“属于 item 的状态”，而不是容器边框或 scrollbar。
5. active item 的几何位置不能因为状态变化而移动文本或图标；状态变化不得破坏空间记忆。
6. hover、active、focus-visible、selected 必须是可区分但协调的状态，不要互相覆盖。

验证：灰度/低对比环境、窄 sidebar、有 scrollbar、RTL、键盘 focus、长文本截断时仍能识别 active item。