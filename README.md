# Polaris

一个浏览器内的 AI 代码编辑器——类 Cursor 体验，开箱即用的全栈开发环境。

## 架构总览

```
用户浏览器
  │
  ├── Clerk (认证) ──► Convex (实时数据库)
  │                      ├── projects / files
  │                      ├── conversations / messages
  │                      └── _storage (二进制文件)
  │
  ├── Next.js 16 (App Router)
  │     ├── Route Handlers ──► Inngest (异步编排)
  │     │                        ├── process-message (AI Agent 处理)
  │     │                        ├── github import/export
  │     │                        └── Sentry middleware
  │     └── Server Actions / RSC
  │
  ├── WebContainer ──► 浏览器内 Node.js 运行时 + xterm.js 终端
  │
  └── AI SDK ──► Anthropic / DeepSeek / Google (多模型路由)
           + Agent Kit ──► 文件操作工具集 + Firecrawl (网页抓取)
```

## 技术栈

| 层级 | 选型 |
|------|------|
| 框架 | Next.js 16 (App Router) / React 19 / TypeScript |
| 样式 | Tailwind v4 / Radix UI / motion |
| 编辑器 | CodeMirror 6 (自定义扩展：AI 补全、Quick Edit、Minimap) |
| 运行时 | @webcontainer/api + xterm.js |
| 后端 | Convex (实时 BaaS) |
| 认证 | Clerk |
| AI | Vercel AI SDK · 多模型 (Anthropic / DeepSeek / Google) |
| Agent | Inngest + @inngest/agent-kit · 工具集: 文件 CRUD / Firecrawl 网页抓取 |
| 集成 | GitHub (Octokit) · Import / Export 仓库 |
| 可观测性 | Sentry (Source Map 上传 / Tunnel 绕过广告拦截 / Vercel Cron Monitor) |
| 测试 | Vitest · Playwright · Testing Library |
| 部署 | Vercel (COOP/COEP 跨域隔离) · GitHub Actions → Deploy Hook |

## 目录结构

```
src/
├── app/                    # Next.js App Router
│   ├── api/                # Route Handlers (messages / github / inngest / suggestion ...)
│   └── layout.tsx / page.tsx
├── features/               # 功能模块 (FSD)
│   ├── auth/               # Clerk 认证态视图
│   ├── conversations/      # 对话管理 + Inngest 异步处理 + Agent Tools
│   ├── editor/             # CodeMirror 编辑器 + AI 扩展
│   ├── preview/            # WebContainer 预览 + 终端
│   └── projects/           # 项目/文件管理 + GitHub Import/Export
├── components/             # 通用 UI (shadcn 风格) + AI 渲染元素
├── convex/                 # Convex schema
├── inngest/                # Inngest client / functions
└── lib/                    # 基础工具
```

## 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量 (.env.local)
#    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
#    CLERK_SECRET_KEY
#    NEXT_PUBLIC_CONVEX_URL
#    CONVEX_DEPLOYMENT
#    OPENAI/ANTHROPIC/DEEPSEEK/GOOGLE_API_KEY (按需)
#    SENTRY_AUTH_TOKEN (可选)

# 3. 启动 Convex (另一个终端)
npx convex dev

# 4. 启动应用
npm run dev
```

## CI/CD 流水线

```
pull_request ──────► ci (lint → typecheck → vitest → build)
                           │
                  ┌────────┴─────────┐
                  │ CodeRabbit AI    │  ← PR 自动 AI 代码审查 (中文)
                  │ 并行审查         │     .coderabbit.yaml 已配置 language: zh-CN
                  └────────┬─────────┘
                           │
push main ──────► ci ──────┤
                           ▼
                      ci 通过后
                           │
                           ▼
push main ──────► deploy ──► curl Vercel Deploy Hook ──► 生产环境
                 (needs: ci)
```

| 阶段 | 触发条件 | 节点 | 说明 |
|------|----------|------|------|
| CI | PR + push main | Lint (`eslint`) | 强制代码风格，阻断 ESLint error |
| | | Type Check (`tsc --noEmit`) | 提前捕获类型错误，避免运行时崩 |
| | | Unit Test (`vitest run`) | 核心业务逻辑单测 |
| | | Build (`next build`) | 验证生产构建可通过 |
| CodeRabbit | PR（并行） | AI 代码审查 | 自动 Review Diff、Bug 检测、代码建议、中文输出（`.coderabbit.yaml`） |
| CD | 仅 push main（CI 绿灯后） | Vercel Deploy Hook | 零配置触发 Vercel 生产部署 |

**GitHub Secrets**（需在仓库 Settings → Secrets and variables → Actions 中配置）：

| Secret | 用途 |
|--------|------|
| `VERCEL_DEPLOY_HOOK` | Vercel Settings → Git → Deploy Hooks 创建 |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Build 时注入 |
| `CLERK_SECRET_KEY` | Build 时注入 |
| `NEXT_PUBLIC_CONVEX_URL` | Build 时注入 |
| `CONVEX_DEPLOYMENT` | Build 时注入 |

## 部署架构

- **Vercel**：COOP/COEP headers 已在 `next.config.ts` 配置，为 WebContainer 提供跨域隔离
- **Sentry**：生产构建自动上传 Source Map，浏览器端通过 `/monitoring` tunnel 上报绕过广告拦截

## 关键设计决策

- **实时协作数据层**：Convex 替代自建后端，schema-as-code + 端到端类型安全 + 实时订阅，单开发者无需维护数据库运维
- **异步任务编排**：Inngest 负责 AI Agent 处理、GitHub 导入导出等长耗时流程，自带重试/超时/状态持久化，避免 Vercel 10s Serverless 超时
- **浏览器即开发环境**：WebContainer 在沙箱内运行 `npm install && npm run dev`，无需用户本地安装 Node
- **可观测性优先**：Sentry Tunnel Route 绕过广告拦截 + Source Map 精确定位 + Inngest Sentry Middleware 串联 Agent 链路
- **CI/CD 门禁前置**：PR 阶段即跑 lint + typecheck + test + build，不让有问题的代码合入 main；CD 依赖 CI 通过，坏代码永远到不了生产
- **CodeRabbit 辅助审查**：GitHub App 机器人在每个 PR 上自动跑 AI Review（`.coderabbit.yaml` 配置中文输出），与人审并行——捕捉 CI 静态分析漏掉的逻辑缺陷、并发问题、性能隐患，PR 阶段形成 CI 绿灯 + AI 审查 + 人工 review 三重关卡
- **Deploy Hook 而非 Vercel CLI**：少配 3 个 env（VERCEL_TOKEN / VERCEL_ORG_ID / VERCEL_PROJECT_ID），对 Next.js + Vercel 项目 Deploy Hook 完全够用
