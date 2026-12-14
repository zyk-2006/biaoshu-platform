# 标书智能编制平台 · 前端

面向招投标场景的标书编制工具：**解析招标文件 → AI 生成目录与正文 → 在线编辑 → 导出 DOCX / PDF**。

> 本仓库为前端实现（Vue 3）。配套后端负责文档解析、大模型生成与资产/项目接口，由团队其他成员维护；
> 前端依赖的接口契约见 `src/api/`，按此对接即可运行。

---

## 功能模块

| 模块 | 能力 | 主要位置 |
| --- | --- | --- |
| 招标文件解析 | 上传招标文件 → 触发解析 → 轮询任务状态 → 结构化展示解析结果 → 关联标书项目 | `src/views/RfpParser` |
| AI 标书生成 | 一次生成全文；或先生成目录、人工确认后逐章生成；任务轮询 + SSE 进度推送 | `src/api/aiGeneration.js`、`src/api/sse.js` |
| 标书项目管理 | 创建、编辑、提交审批、通过与驳回、章节内容增删 | `src/views/BidCreate`、`src/views/BidEdit` |
| 在线富文本编辑 | 大纲树联动、自动保存、占位符填充、版本 Diff、并发冲突检测 | `src/views/Editor` |
| 企业资产库 | 资质 / 业绩 / 证书管理，编辑标书时按条件检索引用 | `src/views/Asset`、`src/components/AssetSelector` |
| 权限体系 | 4 类角色、页面级 + 按钮级权限、多工作区隔离 | `src/permissions`、`src/directives/permission.js` |
| 文档导出 | 浏览器内直接生成 DOCX / PDF，不依赖后端 | `src/utils/docxExport.js`、`src/utils/pdfExport.js` |

## 技术栈

Vue 3（`<script setup>`）+ Vite + Vue Router + Pinia + Element Plus + Axios + SSE + Sass。

## 快速开始

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

后端地址在 `vite.config.js` 的 `server.proxy` 中配置，默认指向 `http://127.0.0.1:8080`；
可用环境变量覆盖：

```bash
VITE_API_TARGET=http://127.0.0.1:8080 npm run dev
```

> 未启动后端时，登录页与静态页面可正常打开，但列表与生成类功能没有数据。

## 目录结构

```
src/
├─ api/            # 接口封装：招标解析、标书项目、AI 生成、资产、工作区、SSE
├─ components/     # 资产选择器、流式状态、导出面板、工作区/成员组件
├─ composables/    # useAutoSave 自动保存
├─ directives/     # v-permission 按钮级权限
├─ permissions/    # 角色、权限映射、菜单配置
├─ stores/         # Pinia：用户、工作区
├─ utils/          # request 封装、SSE、DOCX / PDF 前端导出、事务
└─ views/          # 登录、封面、工作区大盘、招标解析、标书创建/编辑、编辑器、资产、设置
```

## 几个实现细节

- **导出零依赖**：DOCX 由 `htmlToWordXml` 把富文本节点映射为 WordprocessingML 后打包成 zip；
  PDF 走打印视口方案。两者都不调用后端，也不引入第三方导出库。
- **流式进度**：AI 长文生成按章节拆分，任务状态轮询之外另有 SSE 通道，
  页面用 `StreamStatus` 组件展示实时进度，避免长任务期间界面假死。
- **编辑冲突**：编辑器在保存前检测版本号变更，命中冲突时进入 Diff 视图，
  由使用者决定保留本地还是远端内容。
- **权限分层**：路由守卫负责页面级拦截，`v-permission` 负责按钮级拦截，
  两者共用 `src/permissions/index.js` 的同一份判定逻辑。

## 说明

本项目为课程实训中的前端分工，后端与算法部分不在本仓库。
