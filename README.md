# AI 进阶实验室

30 课中文 AI 进阶学习网站：从大语言模型、Token、上下文与提示词，到 Agent、Skills、MCP、API、RAG、GitHub、Spec、工作流和独立项目实战。

## 学习方式
- 全中文图文课程，适合具备 AI 应用经验、希望系统进阶的学习者；无需音频。
- 每课包含原理讲解、流程示意、案例、练习、术语与测验（目前共 64 题）。
- 第 1、2 课包含交互模拟器；模拟数据仅用于教学。
- 学习进度、测验成绩及个人笔记保存在当前设备的浏览器中，不上传到服务器、不跨设备同步。可以导出 Markdown 笔记。

## 本地运行

直接打开 `docs/index.html`，也可在仓库根目录运行：

```bash
python3 -m http.server 8000 --directory docs
```

然后访问 http://localhost:8000/。

## GitHub Pages

选择 Settings → Pages → Source: Deploy from a branch → Branch: main → /docs，保存即可部署静态站点。

## 目录结构

- `docs/index.html`：网站入口
- `docs/style.css`：自适应页面样式
- `docs/course.js`：课程数据与题库
- `docs/app.js`：导航、实验、测验、学习进度与笔记
- `AGENTS.md`：项目开发规则

## 注意

本项目不需要在线模型 API 或 API key。课程是应用进阶教程，不是模型接口的实时官方文档；工具版本及使用方法请以相应官方资料为准。浏览器清除站点数据会重置个人学习记录。
