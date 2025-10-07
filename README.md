# Disable Callout Click

一个 Obsidian 插件，用于禁用 callout 的点击进入编辑模式功能，防止误触编辑。

## 功能

- 禁用 callout 内容区域的点击事件，防止意外进入编辑模式
- 保留 callout 标题的点击功能
- 隐藏编辑按钮
- 支持剪贴板文字定位功能（点击标题时）

## 安装

1. 下载此插件的文件 (main.js、manifest.json)
2. 将文件复制到 Obsidian 插件目录：`{VaultFolder}/.obsidian/plugins/disable-callout-click/`
3. 在 Obsidian 设置中启用该插件

## 使用

安装并启用插件后，callout 的点击进入编辑模式功能将被禁用。您仍然可以：
- 点击 callout 标题
- 选择和复制 callout 中的文本
- 通过其他方式（如命令面板）进入编辑模式

## 开发

此插件基于 Obsidian API 开发，主要文件：
- `main.js` - 插件主要逻辑
- `manifest.json` - 插件配置信息

## 许可证

MIT License

## 作者

nilmarko
