<div align="center">

<img src="assets/Still.png" alt="Still." width="88">

# Still.

**不必填满时间，只需投入此刻。**

[![构建状态](https://github.com/boyang-web/Still/actions/workflows/build.yml/badge.svg)](https://github.com/boyang-web/Still/actions/workflows/build.yml)
[![最新版本](https://img.shields.io/github/v/release/boyang-web/Still?label=Still.&color=a64c34)](https://github.com/boyang-web/Still/releases/latest)

[Windows 安装包](https://github.com/boyang-web/Still/releases/latest/download/Still-1.0.0-Windows-x64-Setup.exe)　·　[macOS 安装镜像](https://github.com/boyang-web/Still/releases/latest/download/Still-1.0.0-macOS-Universal.dmg)　·　[使用指南](docs/guide.md)　·　[更新记录](CHANGELOG.md)

</div>

Still. 是挂在屏幕上沿的一枚专注书签。写下要做的事，按回车开始。结束时用几句话留下成果，日后可以按日期和分类回顾。

![书签的准备、专注和收起状态](docs/images/paper-preview.png)

## 从屏幕上沿开始

**准备。** 鼠标碰到书签露出的小边，它就会滑下来。标题必填，分类可选。需要挪位置时，拖动左上角六个小点或顶栏空白处即可横向移动。

**专注。** 可以自由正计时、设定倒计时，或用番茄钟交替工作和休息。表盘每隔一段时间轻轻亮起，提醒你最初想做的事。提醒间隔、置顶和透明度都可调。

**回顾。** 移入书签，点击「结束」。感想可以留空，回车换行，点「保存」才会提交。保存后书签轻闪一次，空闲时收回屏幕上沿。

## 时间去了哪里

点击「统计」打开独立窗口。一天的投入沿时间轴展开，手动暂停留白。点击色段能找到对应成果，也可以随时更正记录的成功状态。

![日视图与专注成果](docs/images/stats-preview.png)

周视图比较每天的投入。月视图上方汇总所选月，下方用六个月的方格图呈现长期节奏。点击柱子或方格回到那一天。

![六个月的专注热力图](docs/images/stats-2.png)

<details>
<summary>查看周视图</summary>

![周统计](docs/images/stats-1.png)
</details>

截图使用示例数据。应用首次启动时没有预置记录。

## 安装 v1.0.0

| 平台 | 下载和安装 |
| --- | --- |
| Windows 10/11 x64 | 下载 [Setup.exe](https://github.com/boyang-web/Still/releases/download/v1.0.0/Still-1.0.0-Windows-x64-Setup.exe)，双击安装。使用任务栏通知区域的羽毛图标打开菜单。 |
| macOS 13 及以上，Apple Silicon 和 Intel | 打开 [Universal.dmg](https://github.com/boyang-web/Still/releases/download/v1.0.0/Still-1.0.0-macOS-Universal.dmg)，将 Still 拖入「应用程序」。从菜单栏 Still. 打开菜单。 |

Windows 安装包未做发布者签名，macOS 使用本地签名，未经 Apple 公证。系统可能提示无法验证开发者。请从 [GitHub Releases](https://github.com/boyang-web/Still/releases/latest) 下载并对照 SHA256SUMS.txt。登录时自动启动默认关闭，可在偏好设置中启用。

## 数据和开发

核心功能离线运行，无需账号。标题、感想、计时状态和偏好保存在本机。可在「统计 → 数据管理」导出 CSV 或 JSON，暂不支持导入和云同步，请在清理应用数据前查看[数据说明](docs/privacy.md)。

[开发与构建](docs/development.md) · [贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [第三方许可](THIRD_PARTY_NOTICES.md) · [报告问题](https://github.com/boyang-web/Still/issues/new/choose)
