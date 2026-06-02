# Mind Harbor

Mind Harbor 是一个本地优先的个人第二大脑，用来管理笔记、待办和彼此关联的想法。

它从第一版开始就尽量像一个可用的工作台，而不是空白 demo。应用内置示例内容，支持创建和编辑笔记，并用浏览器 `localStorage` 保存工作区数据。

![Mind Harbor 工作区截图](docs/screenshots/mind-harbor-desktop.png)

英文版请见 [README.md](./README.md)。

## 当前包含

- 快速收集到 inbox
- 可搜索的笔记卡片
- 标签、筛选、归档和置顶
- 从正文中提取待办
- 双向链接和关联笔记
- 轻量活动记录
- 可编辑的笔记元数据和笔记类型
- 用于导入导出设计的 sample vault

## 为什么做它

很多个人知识工具要么一开始太空，要么在工作流还没稳定前就太重。Mind Harbor 探索的是一个更小的本地优先工作区，让笔记、任务、来源链接和项目想法可以先在一个地方流动起来。

当前版本刻意保持简单：

- 没有账号系统
- 没有服务端
- 默认不做网络同步
- 默认不调用外部 AI
- 只使用浏览器本地持久化

## 使用场景

- 快速捕捉零散想法
- 带待办的项目笔记
- 能链接回相关材料的 review notes
- 轻量每日/每周回顾
- 在文件型 vault 之前先验证 local-first 工作流

## 运行

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

## 文档

- [架构说明](docs/architecture.md)
- [产品使用场景](docs/product-use-cases.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Sample vault](examples/sample-vault.json)

## 项目状态

Mind Harbor 是一个早期开源应用原型。当前版本聚焦可用的本地优先工作区和清晰的产品方向。后续会继续推进 Markdown 导入导出、文件型 vault、更丰富的 backlinks、附件，以及在保留本地控制默认值前提下的可选 AI 辅助整理。

## 后续方向

- Markdown 导入和导出
- 更完整的 backlink 图谱视图
- 截图和 PDF 附件支持
- 更聪明的待办提取
- 会议纪要、灵感、项目计划模板
- 每日回顾和项目状态筛选视图
