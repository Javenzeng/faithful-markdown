# Current state — 2026-11-29

## 版本与事实

- 产品：Faithful Markdown；RELEASED；GitHub Javenzeng/faithful-markdown，main。
- 最新发布：v2.14.1，https://github.com/Javenzeng/faithful-markdown/releases/tag/v2.14.1 。
- 发布源码：646f3593728b55599e2d9cea9559eb49b1713693；远端 tag 已核对。
- 本地 EXE：D:\Projects\faithful-markdown\releases\v2.14.1\FaithfulMarkdown.exe。
- 产物：13,368,884 bytes；SHA-256 19AEE30A2398EFF8CC93FD1509BF413D86BF9C44E117C7F740553B530962F41F；已与 GitHub 公开资产核对。
- 最新验证：32 项 Python 测试、Edge 模拟 bridge 交互测试和隔离构建通过。自动操作打包版打开临时 Markdown、验证分隔行末尾回车进入正文、第三列中文录入、末行续行、撤销、保存回读及新表自带空白正文行，均通过。Human 打包版体验待反馈。

## 当前方向与授权

已发布 v2.14.1 表格续行修复，等待实际使用反馈。

目录归并：旧目录 44 个文件中，31 个已由当前仓库或可达 Git 历史保存并清理；13 个独有历史文件（含两个旧 EXE）迁入本机 records/local-history/，不进入 Git、不作为当前指令或构建入口。旧目录已无文件，空目录因同步盘权限错误及自动审批策略拒绝未删。

Human 已确认将应用项目目录指向 D:\Projects\faithful-markdown。旧 session 的执行器默认路径未刷新，已显式使用正式仓库；新 session 只需核对默认路径，无需重复搬迁文件。

## 验收边界与待观察项

- 历史明确 Human 验收：V2.1 内容保真、v2.7 Windows identity；见 MILESTONES 路由。
- Human 曾报告个人使用 v2.9 没问题；不是全部后续版本的完整验收。聊天暂无 bug 报告，不等于零缺陷证明。
- v2.10 实际原生剪贴板图片保存/预览通过；打包版图片选择、Explorer 文件粘贴仍未记录完整 Human 验收。
- v2.11 浏览器 PDF 生成通过；打包版原生打印窗口仍未记录 Human 验收。
- v2.12 菜单打包版等待测试人员反馈。不得因此启动泛化测试工程。
- EXE 未付费签名；旧 Defender 误报申请已被 Human 取消，不自行恢复提交。
- V2.5 大文件专项暂缓；V3 重写无授权；行号、Word 和多格式导出无授权。

## 接手下一步

等待真实使用反馈。
