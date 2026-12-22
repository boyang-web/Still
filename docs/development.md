# 开发与构建

版本以根目录 package.json 的 version 为准。两种外壳共享同一份离线界面。主窗口负责写入，统计窗口只接收记录快照，修改成功状态时通知主窗口持久化。

| 路径 | 责任 |
| --- | --- |
| ui/demo.html | 准备、计时、回顾、设置和书签动画 |
| ui/timer.js | 计时阶段、暂停分段与统计口径 |
| ui/stats.html | 日时间轴、周趋势、月热力图及状态修改 |
| ui/fonts | 随包分发的字体和许可 |
| macos/main.swift | AppKit、WKWebView、菜单栏、顶栏拖动、系统登录项 |
| windows/main.cjs、preload.cjs | Electron 主进程、沙盒桥接、托盘和登录项 |
| assets、scripts | 已生成的应用图标与可选的再生成脚本 |
| tests | Node 内置测试运行器的回归用例 |

## macOS

安装 Xcode Command Line Tools 和 Python 3。从仓库根目录运行以下命令。脚本使用 Swift 编译器分别构建 arm64 和 x86_64，再用 lipo 合并。应用标识沿用早期版本，避免切断本地数据访问。

```sh
./macos/build.command
open dist/Still.app
```

DMG 在 dist 下生成。运行脚本会执行本地签名、签名验证和磁盘镜像校验。测试登录项前应将应用复制到 /Applications，避免多个同标识副本同时运行。可用 python3 scripts/icons.py 从羽毛 SVG 重新生成平台图标。

## Windows x64

使用 Node.js 24 和 npm，在 Windows 上运行。首次获取依赖和打包辅助工具需要联网。

```powershell
npm ci
npm test
npm start
npm run dist:win
```

从系统托盘退出开发版后再打包。electron-builder 生成面向当前用户的 NSIS 安装程序。安装版使用独立用户目录执行 --smoke-test 时会模拟一次专注，检查设置、统计窗口和热力图，随后退出。

## 验收和发布

1. 修改 package.json 的版本，同时更新 package-lock.json、README 下载链接、CHANGELOG 和发布说明。
2. 运行 npm test。手工检查快速移入移出、小点和顶栏拖拽、点击输入、中文组词、回车换行、存档、重启恢复、成功状态更正与登录项开关。检查暂停间隔、跨日记录和倒计时归零。
3. 推送 main，等待 Build 工作流两个任务通过。核对 Windows 安装后启动测试和 macOS 镜像校验结果。
4. 从同一个提交的构建下载两个产物，生成 SHA256SUMS.txt，先创建 GitHub Release 草稿。核对版本、目标提交和文件，再正式发布。工作流不会自动对外发布。
5. 本地签名不提供开发者身份认证。发布者证书、Apple 公证和自动更新暂未接入。

可在 Actions 手动运行 Prepare release draft，输入 main 当前提交已成功的 Build 运行编号。工作流会验证提交、生成校验清单和发布草稿，正式发布仍需单独操作。
