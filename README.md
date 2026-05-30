# DeckCraft

AI-generated, client-ready presentation decks for consultants, analysts and independent advisors. Paste a report, document or notes; DeckCraft produces a clean, structured deck you can edit inline and export as an editable PowerPoint (`.pptx`) or PDF.

> 完整的产品定位、架构、数据契约与路线图见 [`CLAUDE.md`](./CLAUDE.md)。Next.js 16 的版本约定见 [`AGENTS.md`](./AGENTS.md)。

## 技术栈

- **Next.js 16**(App Router)+ **React 19** + **TypeScript**(strict)
- **Tailwind CSS v4**(CSS 变量主题,token 在 `src/app/globals.css`)
- 包管理 **npm**,路径别名 `@/*` → `./src/*`

后续阶段接入:Anthropic SDK(AI 生成)、Supabase(认证/持久化)、pptxgenjs(导出)、Stripe(订阅)。

## 本地开发

```bash
npm install        # 安装依赖
npm run dev        # 启动开发服务器(默认 http://localhost:3000)
npm run build      # 生产构建(含类型检查)
npm run lint       # ESLint
```

## 环境变量

复制 `.env.example` 为 `.env.local` 并按阶段填入真实值(`.env.local` 不入库):

- Phase 2:`ANTHROPIC_API_KEY`、`ANTHROPIC_MODEL`
- Phase 4:`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`
- Phase 6:`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`、`STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET`

## 目录结构

```
src/
  app/                 # 路由(App Router)
    api/               # 占位 API 路由(generate / export / stripe)
    app/               # 工作台、新建、deck 预览
    pricing/           # 定价
  components/          # UI 组件(Nav、Footer,后续含 slides/)
  types/               # deck.ts —— 全局唯一的 Deck JSON 契约
```
