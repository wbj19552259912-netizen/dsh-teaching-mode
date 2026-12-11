# dsh-teaching-quiz —— 正文里的可点击题卡

## 它解决什么

教师模式原先靠 `ask_user_question` 出题：工具调用会占掉一条消息的正文，模型只要调工具，讲解文字就可能被吞进思考通道，学生看到的是一条「没有正文、只有卡片」的消息。

这个插件把题卡变成**正文的一部分**：模型在回复正文里写一段 `teaching-quiz` 代码块，客户端直接把它渲染成可点击的选项卡。正文照常显示，题卡紧跟在讲解下面，两者在同一条消息里，不需要任何工具调用。

## 用法（模型侧）

在正文里写：

````
```teaching-quiz
{"id":"q1","question":"题干文字","options":["选项A","选项B","选项C","选项D"]}
```
````

规则：

- 代码块内容必须是合法 JSON，`options` 至少两项；解析失败时自动回退显示原始代码块，不会白屏。
- `id` 可选，用于定位这一题；`answer` 可选，不渲染在卡片上，只作数据保留。
- 点击选项后，客户端用一条普通用户消息把「卡片作答[q1]：B．选项文字」发回会话，Agent 继续批改。
- 流式输出期间显示代码原文，整段结束后才替换成卡片。

## 安装

方式一：npm（推荐）

```powershell
npm i dsh-teaching-quiz
```

装好后由 Agent 调 `plugin_manager` 的 `install_bundle`，target 填 `dsh-teaching-quiz`；安装后刷新 Web 页面即可。

方式二：本机开发目录

```powershell
dsh plugin install "D:\new dsh\教师模式插件\03-产出\dsh-teaching-quiz"
```

两种方式装完都需要刷新 Web 页面（这是纯客户端插件，不用重启桌面端）。

## 卸载

`plugin_manager` 的 `remove_bundle`，target 为 `dsh-teaching-quiz`。

## 结构

| 文件 | 作用 |
| --- | --- |
| `package.json` | 包声明；`dsh.bundle.patch` 指向 cordis 补丁，`dsh.client` 声明浏览器入口 |
| `cordis.patch.yml` | 往 profile 里插入 `teaching-quiz` 这一行 |
| `index.js` | Host 半边，空实现（本插件只做客户端渲染） |
| `client.js` | 浏览器半边：向 `conversation.chat.markdown.fence` 槽注册 `teaching-quiz` 层 |

## 已知限制

- 客户端插件一旦语法或导出不符，Web 端会在启动阶段卡在 `loading`；改代码后先 `node --check client.js` 再装。
- 点击提交依赖 `ctx.remote.session.prompt`；若当前 DSH 版本不暴露该远端方法，卡片会显示「提交失败」，不影响应用启动。

## 自检（2026-12-09）

`02-中间产物/smoke-quiz.cjs`，用 React 替身直接执行 `client.js`，17 项全过：

| 检查项 | 结果 |
| --- | --- |
| 模块注册、id 等于包名、inject 含 slots/remote | 通过 |
| 注册到 `conversation.chat.markdown.fence`，key=`teaching-quiz` | 通过 |
| streaming 时回退原始代码块 | 通过 |
| 非法 JSON、选项不足两项时回退原始代码块 | 通过 |
| 合法 JSON 渲染出 4 个选项按钮 | 通过 |
| 连点两次只提交一次 | 通过 |
| 提交文本为 `卡片作答[q1]：A．选项一`，带 sessionId、requestId、mode=queue | 通过 |

首轮检查抓到一处会直接崩页面的 bug：`badgeStyle` 里引用了作用域外的 `index`，React 渲染时会抛 `ReferenceError`，整条对话白屏。已改成按索引返回样式的函数，并补了对应冒烟用例。

## 回滚

```powershell
# 由 Agent 执行：plugin_manager remove_bundle target=dsh-teaching-quiz
# 或手动恢复安装前备份
Copy-Item "C:\Users\jun19\.dsh\profiles\desktop\cordis.patch.yml.bak-quiz-20261209182502" "C:\Users\jun19\.dsh\profiles\desktop\cordis.patch.yml" -Force
```