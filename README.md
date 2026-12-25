# AI 进阶实验室 · 深度版

30 课中文 AI 进阶学习网站：从大语言模型、Token、上下文与提示词，到 Agent、Skills、MCP、API、RAG、GitHub、Spec、工作流和独立项目实战。

在线学习：https://zzhhch571.github.io/ai-learning-lab/

## 学习方式
- 全中文图文课程，适合具备 AI 应用经验、希望理解技术原理并独立完成项目的学习者；无需音频。
- 每课包含学习目标、基础讲解、深入技术原理、流程图解、概念对比、完整实际案例、4 步实操、可复制提示词、参考结果、知识回顾、术语、测试与延伸阅读。
- 共 184 道随堂测试题，提交后自动评分并展示答案解析。第 1、2 课包含交互模拟器；模拟数据仅用于教学。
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
node --check docs/app.js
node tests/check-curriculum.cjs
node tests/check-render.cjs
```

## GitHub Pages

Settings → Pages → Source: Deploy from a branch → Branch: main → /docs。

## 目录结构

- `docs/index.html`：网站入口
- `docs/style.css`：自适应页面样式
- `docs/course.js`：基础课程、模块、原题库
- `docs/deepen.js`：30 课的深度课程数据、案例实操、追加题库与参考资料
- `docs/app.js`：导航、实验、测验、学习进度与笔记
- `tests/`：无依赖的数据验证与渲染逻辑测试
- `AGENTS.md`：项目开发规则

## 注意

项目不需要在线模型 API 或 API key；实操涉及的 AI 工具、API 或外部服务应按对应工具文档配置并使用测试数据。课程并非实时官方文档，工具版本与规范请以每课延伸阅读为准。浏览器清除站点数据会重置个人学习记录。
