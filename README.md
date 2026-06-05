# DeckCraft

AI-generated, client-ready presentation decks for consultants, analysts and independent advisors. Paste a report, document or notes; DeckCraft produces a clean, structured deck you can edit inline and export as an editable PowerPoint (`.pptx`) or PDF.

> 完整的产品定位、架构、数据契约与路线图见 [`CLAUDE.md`](./CLAUDE.md)。Next.js 16 的版本约定见 [`AGENTS.md`](./AGENTS.md)。

## 技术栈

- **Next.js 16**(App Router)+ **React 19** + **TypeScript**(strict)
- **Tailwind CSS v4**(CSS 变量主题,token 在 `src/app/globals.css`)
- 包管理 **npm**,路径别名 `@/*` → `./src/*`

已接入:DeepSeek / Anthropic(AI 生成)、Supabase(认证/持久化)、pptxgenjs(导出)、Stripe(订阅)、mammoth(.docx 文本抽取)。

## 本地开发

```bash
npm install        # 安装依赖
npm run dev        # 启动开发服务器(默认 http://localhost:3000)
npm run build      # 生产构建(含类型检查)
npm run lint       # ESLint
```

## 环境变量

复制 `.env.example` 为 `.env.local` 并按阶段填入真实值(`.env.local` 不入库):

- Phase 2:`LLM_PROVIDER`、`DEEPSEEK_API_KEY`、`DEEPSEEK_MODEL`、`DEEPSEEK_BASE_URL`;可选备用 `ANTHROPIC_API_KEY`、`ANTHROPIC_MODEL`
- Phase 4:`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`、`SUPABASE_SECRET_KEY`
- Phase 6:`STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET`、`STRIPE_PRICE_ID`
- 可选:`NEXT_PUBLIC_SITE_URL`(线上 canonical / sitemap / robots / OG URL、Stripe 回跳根地址;可填 `https://deckcraft.app` 或 `deckcraft.app`)

## 目录结构

```
src/
  app/                 # 路由(App Router)
    api/               # generate / extract / export / brand / stripe
    app/               # 工作台、新建、品牌设置、deck 编辑与打印
    pricing/           # 定价
  components/          # UI 组件(Nav、Footer、编辑器、slides、billing)
  types/               # deck.ts —— 全局唯一的 Deck JSON 契约
```
