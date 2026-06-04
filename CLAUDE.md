# DeckCraft — 项目说明(Claude Code 全程上下文)

> 本项目基于 **Next.js 16(App Router)+ React 19 + Tailwind CSS v4**。该版本与旧约定有差异
> (params 为 Promise、Turbopack 默认、`next lint` 移除等),实现前请参考 @AGENTS.md 与
> `node_modules/next/dist/docs/`。具体落地见文末「实现备注(Phase 1)」。

## 项目是什么

DeckCraft 是一个 Web 应用:面向顾问 / 分析师 / 独立专业人士,把一份报告 / 文档 / 笔记,用 AI 生成为结构清晰、可交付客户的演示 deck,并能导出为可在 PowerPoint 里继续编辑的 .pptx。

定位永远是「给顾问的」,不是「给所有人的通用 AI 做 PPT」。护城河 = 利基结构模板 + 工作流 + 导出质量 + 信任,不是 AI 本身。

## 技术栈(已定,按此实现,不要替换)

- 框架:Next.js(App Router)+ TypeScript + Tailwind CSS;包管理 npm;代码放 `src/`,路径别名 `@/*`。
- 数据库 + 认证 + 文件存储:Supabase(Postgres + Auth + Storage 一站式;用 `@supabase/ssr` 做 App Router 的 cookie 认证)。
- AI 生成:Anthropic 官方 SDK `@anthropic-ai/sdk`,默认模型读环境变量 `ANTHROPIC_MODEL`(默认 `claude-sonnet-4-6`,实现时到 https://docs.claude.com 确认当前用法与可用模型)。所有 LLM 调用只允许出现在 `src/lib/llm.ts`,对外暴露 `generateDeck(input)`。
- 文档文本抽取:`mammoth`(从 .docx 抽取纯文本)。
- 幻灯片渲染:自定义 React 组件,按 layout 分别渲染,数据源是 deck JSON(不引入重型 slides 框架)。
- 导出:`pptxgenjs`(由 deck JSON 生成可编辑 .pptx);PDF 用「干净打印视图 → 浏览器打印为 PDF」。
- 支付:Stripe(订阅 + webhook)。
- 部署:Vercel。
- 状态管理:React 状态 + Server Components 即可,不引入额外状态库。

## 架构主线(务必围绕它)

输入(粘贴文本 / 上传 .docx 抽文本) → `/api/generate`(校验额度) → `src/lib/llm.ts` 的 `generateDeck()`(调 Anthropic,产出符合下方 schema 的 deck JSON) → 存库 → 前端按 layout 渲染预览 → 用户行内编辑(改的是同一份 deck JSON) → 导出 .pptx / PDF。

一份 deck JSON 同时驱动:预览、编辑、导出。这是全局唯一契约。

## deck JSON Schema(核心契约,严格遵守;在 `src/types/deck.ts`)

```ts
export type SlideLayout =
  | "title" | "section" | "bullets" | "two_column" | "quote" | "closing";

export interface Slide {
  id: string;
  layout: SlideLayout;
  title: string;
  subtitle?: string;
  bullets?: string[];        // bullets 布局
  columnLeft?: string[];     // two_column 布局
  columnRight?: string[];    // two_column 布局
  body?: string;             // quote / section 布局
  notes?: string;            // 演讲备注
}

export type DeckTheme = "executive" | "minimal" | "corporate";

export interface Deck {
  title: string;
  theme: DeckTheme;
  slides: Slide[];
}
```

`generateDeck` 必须要求模型只返回符合此 schema 的合法 JSON(无前后缀、无 Markdown 代码块);解析前清洗,解析失败要重试并最终给出友好错误。

## 数据模型(Supabase / Postgres,Phase 4 建表)

- `users`:id、email、plan('free' | 'paid')、monthly_quota_used(int)、byok_api_key(可空,加密存)、created_at
- `decks`:id、user_id(fk)、title、source_content(text)、deck_json(jsonb)、theme、status('draft'|'final')、created_at、updated_at
- `brand_settings`:user_id(fk)、business_name、logo_url、primary_color、secondary_color、font_choice

## 路由 / 页面

- `/` — SEO 落地页(价值主张、示例、CTA)
- `/app` — 工作台(新建 deck、历史列表)
- `/app/new` — 输入(粘贴/上传内容、选 deck 类型 + 受众/语气)→ 生成
- `/app/deck/[id]` — 预览 + 行内编辑 + 导出(PPTX / PDF)
- `/pricing` — 定价与订阅
- API:`/api/generate`、`/api/export/pptx`、`/api/stripe/webhook`

## 项目目录(建议)

```
src/
  app/            # 路由(App Router)
  components/     # UI 组件
  components/slides/   # 按 layout 的幻灯片渲染组件
  lib/            # llm.ts、supabase 客户端、pptx 导出、工具
  types/          # deck.ts 等
```

## 约定与护栏(每一阶段都遵守)

- 密钥:绝不硬编码、绝不提交进仓库,一律用环境变量;始终维护 `.env.example`(只放键名、不放值)。
- LLM 隔离:所有模型调用只在 `src/lib/llm.ts`,便于将来切换提供方。
- TypeScript strict;不滥用 `any`;组件小而清晰;统一处理错误态与加载态。
- 契约优先:前端渲染与导出都从同一份 deck JSON 出发,不另造结构。
- 不做「不做清单」里的东西(见下)。
- 实现 LLM/支付/认证时,到对应官方文档确认当前用法(Anthropic:https://docs.claude.com)。

## 设计基调(避免「一眼 AI 生成」的廉价感)

目标气质:沉静、专业、内容优先、有编辑感——像高端咨询公司的物料,不是花哨 SaaS。

- 配色(可微调):墨色 `#0B1220`(主文字/深色)、背景 `#FFFFFF` 与浅灰 `#F8FAFC`、强调色 `#4F46E5`(克制使用)、中性灰阶。
- 字体:正文 Inter;大标题可配一款克制的衬线(如 Source Serif / Fraunces)增加编辑感;用 `next/font` 引入。
- 留白充足,圆角中等(rounded-xl),阴影克制;不要满屏渐变、不要 emoji 堆砌。
- 把这些设成 Tailwind 主题 token,后续可继续打磨。

## 开发工作方式(重要 —— 全程按此推进)

1. 逐阶段推进。每完成一个阶段:确保 `npm run build`、TypeScript 类型检查、ESLint 全部通过 → `git commit`(写清晰的提交信息)→ 用几句话汇报「本阶段做了什么 / 下一阶段是什么」→ 然后停下,等我说「继续」再进入下一阶段。
2. 自主决策:技术细节自己合理决定,不要问琐碎问题。只有在真正被卡住时才停(缺密钥、或需要我做产品取舍),并给我可直接照做的步骤(例如「请到 X 注册,拿到 Y,填进 `.env.local` 的 Z」)。
3. 项目用 git 管理,每阶段一个提交,便于回滚。

## 构建路线图(Phase 1 → 7)

- **Phase 1 · 骨架**:用 create-next-app 脚手架;建好所有路由的占位页与基础布局/导航;API 路由建占位(返回 501);写好 `src/types/deck.ts`、`.env.example`、设计 token;git init + 首次提交。验收:`npm run dev` 能起,所有路由可访问;build/类型检查/lint 通过。(无需任何密钥)✅ 已完成
- **Phase 2 · 生成核心 + 预览**:实现 `src/lib/llm.ts` 的 `generateDeck` 与 `/api/generate`;`/app/new` 粘贴文本即可生成;实现按 layout 渲染的幻灯片组件,在 `/app/deck/[id]` 预览(本阶段先不做持久化,deck 暂存于客户端状态/URL state)。验收:粘贴一段文字 → 产出结构合理、分页清晰的 deck 预览。(需 `ANTHROPIC_API_KEY`)✅ 已完成(渲染/错误路径已验证;待用真实 key 跑一次成功生成做最终验收)
- **Phase 3 · 行内编辑**:支持改标题/正文/要点、增删页、重排页,编辑实时同步回 deck JSON。验收:可手动微调每页并实时反映。✅ 已完成
- **Phase 4 · 认证 + 持久化**:接入 Supabase Auth(`@supabase/ssr`)与上面三张表;登录后可保存/读取 decks;接线免费版月度额度(`monthly_quota_used`),超限拦截并引导升级。(需 Supabase)✅ 代码完成(待在 Supabase 运行 `supabase/schema.sql` 建表 + 关闭邮箱确认后做 e2e 验收)
- **Phase 5 · 导出**:用 `pptxgenjs` 由 deck JSON 生成可编辑 .pptx(`/api/export/pptx`);提供「打印视图 → PDF」;免费版导出加水印 + 角标「Made with DeckCraft」。✅ 已完成(离线生成校验通过;登录态浏览器下载 / 打印 e2e 与 Phase 4 的 DB e2e 一并验收)
- **Phase 6 · 支付**:接入 Stripe 订阅与 `/api/stripe/webhook`,升级后解除额度限制、去水印。(需 Stripe)✅ 代码完成(未登录 UI 路径已实测;支付 e2e 待配置 Stripe 后联调,步骤见文末 Phase 6 备注)
- **Phase 7 · 品牌 + 主题 + docx + 打磨 + SEO**:`brand_settings`(logo/配色)、2–3 套视觉主题、用 `mammoth` 支持 .docx 上传抽文本、完善 SEO 落地页、错误态与加载态、移动端适配(可选 PWA)。

## MVP 不做(明确不实现,除非后续指示)

高保真 PDF / 版面还原(只抽文本)、AI 配图生成、数据→图表自动生成、多人实时协作 / 多席位、用户自定义模板、移动原生 App、多语言界面、BYOK(二期再说)。

---

## 实现备注(Phase 1)

脚手架与本阶段已落地的具体决定,后续阶段在此基础上推进:

- **版本**:Next.js 16(App Router)、React 19、TypeScript strict、Tailwind CSS v4、ESLint 9(flat config)。包管理 npm,别名 `@/*` → `./src/*`。
- **Next 16 注意事项**(详见 @AGENTS.md):
  - 动态路由的 `params` / `searchParams` 是 **Promise**,必须 `await`(见 `src/app/app/deck/[id]/page.tsx`)。
  - `next lint` 已移除;lint 用 `npm run lint`(即 `eslint`)。`next build` 不再附带 lint。
  - Turbopack 是 `next dev` 与 `next build` 的默认引擎(无需 `--turbopack`)。
- **设计 token 位置**:Tailwind v4 用 CSS 变量主题,token 定义在 `src/app/globals.css` 的 `@theme` 中:
  - 颜色:`--color-ink`(#0B1220)、`--color-surface`(#F8FAFC)、`--color-accent`(#4F46E5)、`--color-accent-strong`(#4338CA)→ 生成 `bg-ink`、`text-accent`、`bg-surface` 等工具类。
  - 字体:`--font-sans`(Inter)、`--font-serif`(Fraunces),由 `src/app/layout.tsx` 用 `next/font/google` 注入 CSS 变量;大标题用 `font-serif`。
- **占位现状**:5 个页面(`/`、`/app`、`/app/new`、`/app/deck/[id]`、`/pricing`)已套用设计基调;3 个 API 路由(`/api/generate`、`/api/export/pptx`、`/api/stripe/webhook`)返回 501。
- **UI 文案语言**:产品界面默认英文(面向英语顾问群体);与用户的对话用中文。
- **`.env.example`** 只含键名;真实值放 `.env.local`(已被 `.gitignore` 忽略)。

## 实现备注(Phase 2)

- **LLM 隔离**:`src/lib/llm.ts` 是唯一调用 Anthropic 的地方,导出 `generateDeck(input)` 与 `DeckGenerationError`。
  - 模型:`process.env.ANTHROPIC_MODEL` 默认 `claude-sonnet-4-6`(已在官方文档确认为当前有效模型 id)。
  - 严格 JSON:system prompt 要求只输出符合 Deck schema 的 JSON;解析前清洗(去代码围栏、截取 `{...}`),失败重试一次,再失败抛 `DeckGenerationError`;`coerceDeck` 规整字段、补 slide id、校验枚举。
- **`/api/generate`**:`runtime = "nodejs"`、`maxDuration = 60`;校验入参(content 太短 → 400),按错误 code 映射状态码(缺 key → 503,模型错 → 502),返回 `{ deck }`。额度校验留待 Phase 4。
- **生成流程(无持久化)**:`/app/new` 用客户端组件 `NewDeckForm` 提交 → 拿到 deck → `src/lib/deckStore.ts` 存入 `sessionStorage`(key `deckcraft:deck:<uuid>`)→ 跳转 `/app/deck/[id]`。
- **预览**:`/app/deck/[id]` 服务端取 `id` → 客户端 `DeckPreview`(用 `useSyncExternalStore` 读 sessionStorage,避免 effect 内 setState 的 lint)→ `src/components/slides/SlideRenderer.tsx` 按 6 种 layout 渲染,含 3 套 theme 雏形(executive/minimal/corporate)。导出按钮暂为禁用占位(Phase 5)。
- **关键依赖**:`@anthropic-ai/sdk`。

## 实现备注(Phase 3)

行内编辑工作台,围绕「一份 deck JSON 驱动预览 / 编辑 / 导出」的唯一契约展开。

- **加载器 / 编辑器分离**:`DeckPreview` 退化为加载器(`useSyncExternalStore` 处理服务端快照与缺失态),命中后挂载 `DeckEditor`(`key={id}`,切换 deck 时重置状态)。`DeckEditor` 用 `useState(initialDeck)` 持有唯一可变副本,所有改动经 `apply()` → `setDeck` + `updateDeck` 同步。
- **store 升级为外部 store**:`src/lib/deckStore.ts` 增加内存快照缓存,导出 `getDeckSnapshot(id)`(稳定引用,满足 `useSyncExternalStore`)与 `updateDeck(id, deck)`(回写内存 + sessionStorage,刷新 / 重进该页都拿到最新)。
- **纯函数集中**:`src/lib/deckMutations.ts` 放不可变更新(`updateSlideAt` / `changeLayoutAt` / `moveSlide` / `insertSlideAfter` / `duplicateSlideAt` / `removeSlideAt` / `createSlide`),组件只编排不写逻辑。切换布局保留旧字段(切回不丢内容);删除保留至少一页。
- **编辑态渲染**:`src/components/slides/SlideEditor.tsx` 按 6 种 layout 渲染可编辑字段,排版对齐 `SlideRenderer`;复用其导出的 `THEME_STYLES` 避免主题样式漂移。基础控件在 `src/components/editor/fields.tsx`:`AutoGrowTextarea`(CSS grid 镜像层自动撑高,无 ref/effect,SSR 安全、无光标跳动)、`EditableList`(要点逐条增删改)。
- **交互**:每页工具栏 = 布局下拉 + 上移/下移(端点禁用)+ 复制 + 新增 + 删除(两步确认,无 undo 防误删);顶部可编辑 deck 标题、主题切换、Edit↔Preview 切换(Preview 用 `SlideRenderer` 看导出真值)、页尾「+ Add slide」。导出按钮仍为禁用占位(Phase 5)。
- **验证**:`npm run build` / `tsc` / `eslint` 全过;浏览器实测增删改重排 + 主题/布局切换 + 模式切换,均实时回写 sessionStorage,零控制台报错。
- **UI 文案**:编辑器界面沿用现有英文(与 Nav / 表单一致);deck 内容语言仍由 `llm.ts` 锁定为简体中文(产品取舍,见 Phase 2)。

## 实现备注(Phase 4)

认证 + 持久化接入 Supabase;deck 从 sessionStorage 迁移到数据库(取代并删除了 Phase 3 的 `deckStore` / `DeckPreview`)。

- **Next 16 约定**:中间件文件已更名为 `proxy` —— 守卫在 `src/proxy.ts`(导出 `proxy`,而非 `middleware`),逻辑在 `src/lib/supabase/middleware.ts` 的 `updateSession`(刷新会话 + 未登录访问 `/app` → `/login`)。
- **Supabase 客户端**:`src/lib/supabase/server.ts`(`createServerClient` + cookies,受 RLS、按登录身份)、`admin.ts`(secret key,绕过 RLS,仅服务端权威操作如配额)。用新版 API 密钥:`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_SECRET_KEY`(`.env.example` 已同步)。
- **数据库**:`supabase/schema.sql`(幂等,SQL Editor 跑一次)。三张表 `users` / `decks` / `brand_settings` + RLS(仅本人可见可改)+ 注册触发器(`auth.users` insert → 建 `public.users` profile)+ `decks.updated_at` 触发器。`users` 客户端只读;plan / 配额只由 secret key 维护,前端无法篡改。
- **认证**:`/login`(邮箱 + 密码,登录 / 注册切换),Server Actions 在 `src/app/login/actions.ts`(`authenticate` / `signOut`,含防开放重定向)。MVP 需在 Supabase 关闭「Confirm email」,注册才会即时建立会话。
- **持久化**:`/api/generate` 现需登录 + 校验配额 + 生成 + 存 `decks` + 扣额度,返回 `{ id }`;`/app/deck/[id]` 服务端按 id 读库(RLS,非本人 → notFound)→ `DeckWorkspace`(去抖自动保存到 `PATCH /api/decks/[id]`)→ `DeckEditor`(改为持久化无关,只调 `onPersist` + 显示保存状态)。`/app` 列出本人 decks + 账户 / 配额 + 登出。
- **配额**:`src/lib/quota.ts`,免费版 `FREE_MONTHLY_QUOTA = 5`/自然月(跨月自动重置);超限 → `/api/generate` 返 402 `quota_exceeded`,前端提示并引导 `/pricing`。
- **验证**:`build` / `tsc` / `eslint` 全过;运行时已验证登录页渲染 + 未登录守卫重定向,零报错。注册→生成→存库→配额的 e2e 待数据库建表后验收。
- **已知良性警告**:`@supabase/ssr` 在 Edge(proxy)里引用 `process.version`,Next 给出 Edge Runtime 提示;官方范式如此,生产可正常运行。

## 实现备注(Phase 5)

导出:同一份 Deck JSON 既驱动预览 / 编辑,也驱动 .pptx 与打印 PDF —— 唯一契约不变。

- **PPTX 生成**:`src/lib/pptx.ts` 导出 `deckToPptxBuffer(deck, { watermark })`,用 `pptxgenjs`(`LAYOUT_WIDE`,13.333×7.5in)按 6 种 layout 渲染;主题映射对齐 `SlideRenderer` 的 `THEME_STYLES`(executive/corporate 有强调横线,corporate 加左侧色条,minimal 收敛)。字体刻意用 PowerPoint/Keynote/WPS 普遍自带的 **Georgia(衬线)/ Calibri(正文)**(而非 Inter/Fraunces),保证导出后跨平台不丢字形、每个文本框可继续编辑(相对「图片式 PPT」的护城河)。演讲备注写入 slide notes。本文件不触碰模型(LLM 仍只在 `llm.ts`)。
- **`/api/export/pptx`**:`runtime=nodejs`、`maxDuration=30`;登录校验 → 按 id 读库取 `deck_json`(RLS 仅本人)→ 读本人 `plan` 决定是否水印 → 生成 → 以 `Content-Disposition: attachment` + RFC 5987 `filename*`(支持中文标题)返回二进制。`next.config.ts` 把 `pptxgenjs` 列入 `serverExternalPackages`(不进打包,运行时直接 require)。
- **打印 → PDF**:`/app/deck/[id]/print` 服务端读库(RLS)+ plan → 客户端 `PrintDeck` 渲染一叠 `SlideRenderer`(新增 `bare`:去卡片圆角/边框/阴影、保留 corporate 色条)。本页内联打印 CSS:`@page`(13.333×7.5in,margin 0)+ `print-color-adjust:exact`(强制打印强调色)+ `break-after:page`;屏幕显示工具条(Save as PDF → `window.print()`),打印时隐藏。Nav/Footer 加 `print:hidden`。
- **免费版水印**:`.pptx` 每页加浅色「DeckCraft」背景字 + 右下角角标「Made with DeckCraft」;打印视图同样叠加。付费版(`plan==='paid'`)无水印。plan 只读自服务端,客户端不可篡改。
- **导出前 flush**:`DeckWorkspace` 增加 `flush()`(取消去抖、立即 `PATCH` 落库),`DeckEditor` 两个导出动作先 `await onBeforeExport()` 再导出,保证「库里那份 = 你看到的那份」。PPTX 走 `fetch` + Blob 下载;PDF 用同标签 `router.push`(避免 await 后 `window.open` 被弹窗拦截)。
- **验证**:`build` / `tsc` / `eslint` 全过;并用样例 deck(覆盖全部 6 种 layout)离线调用 `deckToPptxBuffer` 生成 .pptx,用 jszip 校验:含 `ppt/presentation.xml`、slide 数与 deck 一致、角标仅在 free 版每页出现(paid 版 0)。登录态下的浏览器下载 / 打印 e2e 与 Phase 4 的 DB e2e 一并验收。
- **关键依赖**:`pptxgenjs`。

## 实现备注(Phase 6)

支付:Stripe 订阅。升级解锁 = 把 `users.plan` 翻成 `'paid'` —— 额度(`quota.ts`)与水印(`pptx.ts` / 打印视图)本就以 `plan==='paid'` 为闸门,故本阶段只需驱动 plan,不改下游。

- **Stripe 隔离**:`src/lib/stripe.ts` 是唯一初始化 Stripe(secret key)的地方,导出 `getStripe()` / `isBillingConfigured()` / `siteOrigin()` / `getOrCreateCustomer()`,仅服务端使用(类比 `llm.ts` 的隔离思路)。
- **Checkout**:`POST /api/stripe/checkout`(nodejs)登录校验 → 取 / 建 Stripe customer(回写 `users.stripe_customer_id`,用 admin)→ 建订阅模式 Checkout 会话(`client_reference_id` + `subscription_data.metadata.user_id` 双重带上用户)→ 返回托管页 URL,前端 `window.location` 跳转。`success_url=/app?checkout=success`、`cancel_url=/pricing?checkout=cancel`。
- **Webhook(plan 的权威来源)**:`POST /api/stripe/webhook`(nodejs)用 **raw body + `constructEventAsync` 验签**;用 admin(secret key,绕 RLS)写 plan。`checkout.session.completed` 与订阅 active/trialing → `paid`;`customer.subscription.deleted` 或非活跃 → `free`。归属用户:优先 `metadata.user_id`,回退按 `stripe_customer_id` 匹配。按 id 覆盖写,天然幂等。proxy 不拦该路由(非 `/app`、无 cookie 即放行,且中间件不消费 body)。
- **Portal**:`POST /api/stripe/portal` 读本人 `stripe_customer_id` → 建 Billing Portal 会话 → 跳转。付费用户在 `/pricing` 与 `/app` 都能「Manage billing」(取消 / 改支付方式)。
- **UI**:`/pricing` 改为服务端读 session + plan:未登录点「Upgrade to Pro」→ `/login?redirect=/pricing`;已登录 → Checkout;已是 Pro → 显示「Current plan」+ Manage billing。客户端按钮在 `src/components/billing/`(`UpgradeButton` / `ManageBillingButton`)。`/app` 账户条:免费版给「Upgrade to Pro」链接、付费版给 Manage billing;`?checkout=success` 显示激活提示(plan 由 webhook 异步落库,故文案提示稍候刷新)。
- **数据库 / 环境**:`schema.sql` 幂等新增 `users.stripe_customer_id` / `stripe_subscription_id` + 索引(需重跑一次)。`.env.example` 增 `STRIPE_PRICE_ID` 与可选 `NEXT_PUBLIC_SITE_URL`;用 Checkout 托管页,前端不需 publishable key。
- **验证**:`build` / `tsc` / `eslint` 全过;dev 下实测 `/pricing`(未登录)渲染正确、Pro 卡挂载客户端按钮、点「Upgrade」→ 跳 `/login?redirect=/pricing`,零控制台报错。真正的支付 e2e(test 卡 → webhook → `plan=paid` → 去水印 / 解额度 → Portal 取消)需配置 Stripe 后联调。
- **Stripe 配置(联调步骤,缺密钥时照此做)**:① Stripe 后台建 Product + 月度 Price,把 `price_xxx` 填进 `.env.local` 的 `STRIPE_PRICE_ID`;② 填 `STRIPE_SECRET_KEY`(test 模式 `sk_test_...`);③ 本地 `stripe listen --forward-to localhost:3000/api/stripe/webhook` 拿 `whsec_...` 填 `STRIPE_WEBHOOK_SECRET`(线上则在后台建 webhook 端点指向 `/api/stripe/webhook`,监听 `checkout.session.completed`、`customer.subscription.*`);④ 在 Supabase 重跑一次更新后的 `schema.sql` 建好计费列。
- **关键依赖**:`stripe`。

## 实现备注(Phase 7)

品牌 + 主题 + docx + 打磨 + SEO —— 在 Phase 6 基础上打磨产品质感与完备性。

- **品牌设置**(Phase 7 前已实现):`BrandForm` + `/api/brand`(PUT,受 RLS) + `brandCssVars` 覆盖 `--color-accent`;品牌色/Logo/业务名已贯通预览、打印 PDF、.pptx 导出三路径。UI 在 `/app/brand`。

- **视觉主题**(Phase 7 前已实现):3 套主题(executive/minimal/corporate)在 `SlideRenderer.tsx`(预览)与 `pptx.ts`(导出)两端对齐;编辑器中可随时切换,主题切换保留编辑内容。

- **docx 上传**(Phase 7 前已实现):`NewDeckForm` 内置「Upload .docx」按钮 → `/api/extract`(mammoth 抽纯文本,最大 10 MB)→ 回填到输入框供用户复核后生成。文件不落盘。

- **SEO 落地页**:
  - `layout.tsx`:添加 `keywords`、`openGraph`(OG 全字段)、`twitter:card`、`robots`、`icons` 等 metadata;PWA `manifest.json` 链接。
  - `app/page.tsx`:完整重写。新增 Features 六宫格、目标受众四象限、FAQ 六问、底部 CTA、JSON-LD 结构化数据(SoftwareApplication)。保留原 Hero + How it works 三步骤。
  - `public/favicon.svg`:D+C 字母组合图标(墨色底 + 蓝紫色强调)。
  - `public/manifest.json`:PWA 清单(theme_color=#4f46e5,name/short_name/description 齐全)。

- **错误态与加载态**(新增 `loading.tsx` × 2 + `error.tsx` + `not-found.tsx`):
  - `/app/loading.tsx`:Workspace 骨架屏(标题占位 + 账户条 + 6 张 deck 卡片)。
  - `/app/deck/[id]/loading.tsx`:编辑器骨架屏(标题 + 5 张宽高比幻灯片)。
  - `/app/error.tsx`:客户端错误边界(`"use client"`),支持 `reset()` 重试 + 回退到 Workspace 的链接;console.error 记录。
  - `/not-found.tsx`:自定义 404 页(大号 404 + Home / Workspace 双入口)。

- **移动端适配**:
  - `Nav.tsx` 重写为 `"use client"` 组件:sm 以上保持原桌面横向导航;sm 以下显示 hamburger(X 关闭图标),下拉菜单覆盖全宽,`New deck` 为全宽强调按钮。菜单开关后自动关闭(点击链接时)。
  - `DeckEditor.tsx` SlideToolbar 操作按钮 `flex-wrap` → 小屏自动折行。
  - 落地页/Workspace/Editor 均使用 `flex-wrap` + `max-w-*` 响应式布局,小屏自然收缩。

- **验证**:`build` / `tsc` / `eslint`(2026-06-04)。
