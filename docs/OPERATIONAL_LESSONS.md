# Operational lessons

## 2026-11-29 — 隔离构建回退到旧版 pythonnet

- v2.13 首次安装依赖时 pip 回退到 pythonnet 2.5.2，随后 NuGet 自更新失败。已验证本机 Python 3.13 x64 可使用 pythonnet 3.2.1、clr_loader 0.3.1、cffi 2.1.1 的 wheel。仅在再次出现相同回退时，先确认对应 wheel 可获取，再用临时 PIP_FIND_LINKS 和这三个包的 PIP_ONLY_BINARY 运行原隔离构建。解释器或依赖版本变化时重新核对。

## 2026-10-09 — GitHub 网络与系统代理

- 来源：Human 转述后，本项目多次单次 Git 代理推送成功。2026-10-18 代理端口未监听时上传失败，改走直连后成功；不能永久固定代理。
- 现象：浏览器可访问外网，Git push / Node fetch 仍超时。不能据浏览器正常就认定脚本网络正常。
- 下次 GitHub 推送超时时，先检查 Windows 系统代理配置及其端口是否监听。其他项目当时使用 `127.0.0.1:15556`；使用时读取当前配置，不固定该端口。
- 代理可用时，优先单次 `git -c http.proxy=http://127.0.0.1:<当前端口> push`；不擅自修改全局 Git 配置。
- Node 需按实际版本确认环境代理支持；其他项目以 `HTTPS_PROXY` + `NODE_USE_ENV_PROXY=1` 解决。仅相关任务需要时设置，并通过 `NO_PROXY` 排除 localhost / 127.0.0.1，避免影响本地服务。
- 复查触发：推送/抓取连接超时、代理端口或 Node 版本变化。代理端口未监听时，不强制走失效代理。
- gh 资产上传与 Git 是不同进程；需要时仅为当前进程设置 HTTPS_PROXY。上传失败先查看 Release 的草稿/资产状态，复用已有草稿，不新建重复 Release。重试前检查代理监听；不改全局代理配置。
