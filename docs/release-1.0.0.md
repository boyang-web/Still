# Still. 1.0.0

第一版桌面专注书签。移入屏幕上沿开始一次专注，结束后手动保存成果，在独立统计窗口回顾。

## 下载与安装

- **Windows 10 / 11 x64**　下载 `Still-1.0.0-Windows-x64-Setup.exe`，双击安装。托盘中的羽毛图标可以打开书签、统计和偏好设置。
- **macOS 13+**　下载 `Still-1.0.0-macOS-Universal.dmg`，打开后将 Still 拖到「应用程序」。包含 Apple Silicon 和 Intel 两种架构。
- **校验文件**　`SHA256SUMS.txt` 列出两个安装包的 SHA-256。Windows 可用 Get-FileHash，macOS 可用 shasum -a 256 核对。

Windows 包没有发布者签名，macOS 包仅作本地签名，未经 Apple 公证。系统可能提示无法验证开发者。

## 本版亮点

- 六点拖动提示与整条顶栏拖动。空闲自动收起，鼠标触碰小边即可展开。
- 正计时、倒计时、番茄钟，支持置顶、透明度和登录时自动启动。
- 分类、多行感想、未成功标记，以及按日、周、月回顾。
- 独立设置字标、计时数字和中文字体。数据留在本机。

## 使用提示

合盖前请手动暂停。支持 CSV 和 JSON 导出，暂不支持导入和云同步。删除单次记录和清空历史都需要两次确认。旧版记录缺少暂停明细时按结束日汇总。

[使用指南](https://github.com/boyang-web/Still/blob/v1.0.0/docs/guide.md) · [反馈问题](https://github.com/boyang-web/Still/issues/new/choose)
