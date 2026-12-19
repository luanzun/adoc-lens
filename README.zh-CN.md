# adoc-lens

[![License](https://img.shields.io/badge/license-PolyForm%20Noncommercial%201.0.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.1.1-green.svg)](CHANGELOG.md)
[![CI](https://github.com/luanzun/adoc-lens/actions/workflows/ci.yml/badge.svg)](https://github.com/luanzun/adoc-lens/actions/workflows/ci.yml)
[![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)](#安装)
[![Asciidoctor.js](https://img.shields.io/badge/engine-Asciidoctor.js-red.svg)](https://github.com/asciidoctor/asciidoctor.js)
[![Bun](https://img.shields.io/badge/built%20with-Bun-black.svg)](https://bun.sh)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933.svg)](https://nodejs.org)
[![MCP](https://img.shields.io/badge/MCP-stdio-purple.svg)](https://modelcontextprotocol.io)

[English](README.md) | 简体中文

面向 AI 编程工具的单文件 AsciiDoc 预览器与写作技能。

AI 工具擅长写 Markdown，但终端和对话式 agent 通常无法把 AsciiDoc（`.adoc`）
渲染成带样式的输出。`adoc-lens` 可以把 `.adoc` 文件转成带样式的 HTML 页面，
并在系统浏览器中打开。它以内嵌 Asciidoctor 引擎的单个可执行文件分发，
运行时不需要 Ruby 或 Node.js。

## 功能特性

- 一条命令在系统浏览器中预览 `.adoc` 文件
- 使用 `--out` 导出完整的独立 HTML
- 使用 `--portable` 和 `adoc-lens.js` 运行时实现改名即预览的便携模式
- 通过官方 Asciidoctor.js 引擎支持官方 AsciiDoc 语法
- `include::` 按文档目录解析，并限制在文档所在目录内
- 内嵌默认 Asciidoctor 样式表，不发起网络请求
- 提供 stdio MCP 服务器，暴露 `adoc_preview` 工具
- 在 `skills/asciidoc/SKILL.md` 中提供 AI 写作与预览技能

## 安装

### 下载发布版可执行文件

发布产物包含各平台的单个可执行文件：

| 平台 | 文件 |
|---|---|
| Windows x64 | `adoc-lens-windows-x64.exe` |
| Linux x64 | `adoc-lens-linux-x64` |
| macOS arm64 | `adoc-lens-macos-arm64` |
| 浏览器运行时 | `adoc-lens.js` |

将可执行文件放入 `PATH` 中的目录，Unix 平台需添加执行权限：

```bash
chmod +x adoc-lens-linux-x64
```

每次发布还包含 `LICENSE`、`THIRD_PARTY_NOTICES.md` 和 `SHA256SUMS.txt`。
可使用 `sha256sum -c SHA256SUMS.txt` 校验下载文件。

发布版二进制未做代码签名。Windows SmartScreen/Defender 或 macOS Gatekeeper
可能弹出警告；确认信任后校验 SHA-256 并允许运行。macOS 复制二进制后需要移除隔离标记：

```bash
xattr -d com.apple.quarantine adoc-lens-macos-arm64
```

请将 `adoc-lens.js` 放在可执行文件旁边，供 `--portable` 复制到文档目录。
也可以通过环境变量 `ADOC_LENS_RUNTIME` 指定其他位置。

### 从源码构建

需要 Node.js 24+ 和 npm。Bun 作为开发依赖安装，用于构建浏览器运行时和独立可执行文件。

```bash
npm ci
npm run build
# Windows: dist/adoc-lens.exe + dist/adoc-lens.js
# macOS / Linux: dist/adoc-lens + dist/adoc-lens.js
```

## 使用方法

```bash
adoc-lens report.adoc                      # 渲染并在浏览器中打开
adoc-lens report.adoc --no-open            # 只写入临时预览 HTML（打印路径）
adoc-lens --out report.html report.adoc    # 导出完整 HTML（不打开浏览器）
adoc-lens --portable report.adoc           # 添加改名标记行并复制 adoc-lens.js
adoc-lens mcp                              # 运行 stdio MCP 服务器
adoc-lens --version
adoc-lens --help
```

预览 HTML 写入 `<temp>/adoc-lens/`。重复渲染同一源文件会覆盖同一个预览文件。

### 便携改名模式

`adoc-lens --portable report.adoc` 会在 `.adoc` 文件首行写入下面这行标记，
并把 `adoc-lens.js` 复制到同一目录：

```html
<script src="adoc-lens.js" data-adoc-lens-runtime></script><textarea hidden data-adoc-lens-source>
```

将 `report.adoc` 改名为 `report.html` 并在浏览器中打开：运行时会使用内嵌样式表
渲染 AsciiDoc 源码并替换页面。该模式可离线工作。限制：

- 仅支持单文件文档：浏览器模式不支持 `include::`
- `adoc-lens.js` 必须与改名后的 `.html` 位于同一目录
- 普通 `adoc-lens` 预览与 `--out` 会自动剥离该标记行
- HTML 留在文档目录内，因此相对路径图片仍可正常显示

## 接入 AI 工具

### 支持技能和 shell 的工具

把 `skills/asciidoc/` 复制到工具的 skills 目录，然后让 agent 编写 `.adoc`
文档。技能会指示 agent 在编写或修改文档后运行 `adoc-lens <file>`。

常见 skills 目录示例：

| 工具 | 建议位置 |
|---|---|
| OpenCode | `~/.config/opencode/skills/asciidoc/` |
| Claude Code | `~/.claude/skills/asciidoc/` |
| Codex | `~/.codex/skills/asciidoc/` |

具体路径请以对应工具的文档为准。

### MCP 客户端

将安装好的可执行文件配置为 MCP 服务器。DeepSeek Harness（Cordis YAML）示例：

```yaml
plugins:
  - name: '@deepseek-ai/dsh-mcp-client'
    config:
      serverName: adoc-lens
      transport: stdio
      command: C:\path\to\adoc-lens.exe
      args: ['mcp']
```

JSON 风格 `mcpServers` 客户端示例：

```json
{
  "mcpServers": {
    "adoc-lens": {
      "command": "C:\\path\\to\\adoc-lens.exe",
      "args": ["mcp"]
    }
  }
}
```

连接后，agent 可以使用工具 `adoc_preview`，参数为
`{ "path": "path/to/document.adoc" }`。该工具会渲染 HTML、打开浏览器并返回预览路径。

## 开发

```bash
npm ci
npm run typecheck
npm test
npm run build
```

- `npm run dev -- <file.adoc> --no-open` 直接运行 TypeScript 源码中的 CLI。
- `npm run check` 运行类型检查与测试。

贡献指南见 [CONTRIBUTING.md](CONTRIBUTING.md)，版本历史见 [CHANGELOG.md](CHANGELOG.md)。

## 许可证

本项目基于 PolyForm Noncommercial License 1.0.0 源码开放，并附带输出例外：
由 adoc-lens 生成的文档（例如由 `.adoc` 输入渲染出的 HTML）可用于任何用途，
包括商业用途。adoc-lens 本身的商业使用需要单独的商业许可。
详见 [LICENSE](LICENSE)。本许可证不是 OSI 认可的开源许可证。

第三方组件见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
