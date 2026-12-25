# AI 进阶实验室 · 互动讲义版

30 课中文 AI 进阶学习网站：从大语言模型、Token、上下文与提示词，到 Agent、Skills、MCP、API、RAG、GitHub、Spec、工作流和独立项目实战。

在线学习：https://zzhhch571.github.io/ai-learning-lab/

## 简版

首页从一句生活化的问题开始，点击两个选项对照示例。提示词默认折叠。简版单独记住上次打开的课，不改变详细版的完成记录、笔记和分数。

- [简版第一课](https://zzhhch571.github.io/ai-learning-lab/#lesson-1)
- [详细版第一课](https://zzhhch571.github.io/ai-learning-lab/#deep-1)
- [详细课程目录](https://zzhhch571.github.io/ai-learning-lab/#overview)

## 详细版学习方式
- 全中文图文课程，适合具备 AI 应用经验、希望理解技术原理并独立完成项目的学习者；无需音频。
- 每课包含学习目标、基础讲解、深入技术原理、流程图解、概念对比、完整实际案例、4 步实操、可复制提示词、参考结果、知识回顾、术语、测试与延伸阅读。
- 共 184 道随堂测试题，提交后自动评分并展示答案解析。每课都有一个可直接操作的主题实验，第 1、2 课还保留拓展模拟器。
- 先预测、再操作、读结果、换场景自测。实验在浏览器本地运行，不调用真实模型或外部账户。切换主课实验或重新加载后会重置实验中的临时数据。
- 实操勾选、学习进度、测验成绩及个人笔记保存在当前设备的浏览器中，不上传到服务器、不跨设备同步。可复制、导出 Markdown 笔记。
- 沿用原版进度存储键；旧版成绩仍保留显示，但新版平均分只统计使用新题库提交的成绩。

## 本地运行

直接打开 `docs/index.html`，或在仓库根目录运行：

```bash
python3 -m http.server 8000 --directory docs
```

然后访问 http://localhost:8000/。

## 验证

```bash
node --check docs/course.js
node --check docs/deepen.js
node --check docs/tutorial.js
node --check docs/labs.js
node --check docs/easy.js
node --check docs/app.js
node tests/check-curriculum.cjs
node tests/check-render.cjs
node tests/check-labs.cjs
```

## GitHub Pages

Settings → Pages → Source: Deploy from a branch → Branch: main → /docs。

## 目录结构

- `docs/index.html`：网站入口
- `docs/style.css`：自适应页面样式
- `docs/course.js`：基础课程、模块、原题库
- `docs/deepen.js`：30 课的深度课程数据、案例实操、追加题库与参考资料
- `docs/tutorial.js`：逐课主讲稿、实验预测、结果解读与迁移问题
- `docs/labs.js`：30 个主题实验及本地交互逻辑
- `docs/easy.js`：30 课简明讲解及手写对照示例
- `docs/app.js`：导航、实验、测验、学习进度与笔记
- `tests/`：无依赖的数据验证与渲染逻辑测试
- `AGENTS.md`：项目开发规则

## 注意

项目不需要在线模型 API 或 API key；实操涉及的 AI 工具、API 或外部服务应按对应工具文档配置并使用测试数据。课程并非实时官方文档，工具版本与规范请以每课延伸阅读为准。浏览器清除站点数据会重置个人学习记录。
