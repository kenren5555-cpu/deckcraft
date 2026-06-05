import Anthropic from "@anthropic-ai/sdk";
import { ProxyAgent, setGlobalDispatcher } from "undici";
import type { Deck, DeckTheme, Slide, SlideLayout } from "@/types/deck";

// 适配代理 / GFW 环境:Node 的全局 fetch(Anthropic SDK 底层)默认不读取 HTTPS_PROXY,
// 因此当检测到代理变量时,显式设置全局 dispatcher 让请求经代理出网。只配置一次;
// 未设代理(如 Vercel)时为 no-op。
let proxyConfigured = false;
function ensureProxyDispatcher(): void {
  if (proxyConfigured) return;
  proxyConfigured = true;
  const proxyUrl =
    process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.HTTP_PROXY ||
    process.env.http_proxy;
  if (proxyUrl) {
    setGlobalDispatcher(new ProxyAgent(proxyUrl));
  }
}

// 唯一允许出现 LLM 调用的地方(护栏)。对外只暴露 generateDeck。
// 切换提供方 / 模型只需改这里。

export interface GenerateDeckInput {
  /** 原始来源文本(粘贴的报告 / 文档 / 笔记)。 */
  content: string;
  /** deck 类型,如 "Strategy recommendation"。 */
  deckType?: string;
  /** 受众与语气,如 "Executive — concise and high level"。 */
  tone?: string;
  /** Human-readable output language name, e.g. "Japanese". */
  outputLanguage?: string;
}

export type DeckGenerationErrorCode =
  | "missing_api_key"
  | "empty_input"
  | "model_error"
  | "invalid_output";

/** 调用方据此映射到合适的 HTTP 状态码与用户文案。 */
export class DeckGenerationError extends Error {
  constructor(
    message: string,
    readonly code: DeckGenerationErrorCode,
  ) {
    super(message);
    this.name = "DeckGenerationError";
  }
}

const LAYOUTS: readonly SlideLayout[] = [
  "title",
  "section",
  "bullets",
  "two_column",
  "quote",
  "closing",
];
const THEMES: readonly DeckTheme[] = ["executive", "minimal", "corporate"];
type LlmProvider = "deepseek" | "anthropic";
const DEFAULT_ANTHROPIC_MODEL = "claude-sonnet-4-6";
const DEFAULT_DEEPSEEK_BASE_URL = "https://api.deepseek.com";
const DEFAULT_DEEPSEEK_MODEL = "deepseek-v4-pro";

const SYSTEM_PROMPT = `You are DeckCraft, a senior management consultant who turns raw material into a clear, client-ready slide deck.

You ONLY output a single JSON object that matches this TypeScript type — no surrounding prose, no explanation, and no Markdown code fences:

type SlideLayout = "title" | "section" | "bullets" | "two_column" | "quote" | "closing";
interface Slide {
  id: string;            // short unique id, e.g. "s1"
  layout: SlideLayout;
  title: string;
  subtitle?: string;
  bullets?: string[];      // for "bullets"
  columnLeft?: string[];   // for "two_column"
  columnRight?: string[];  // for "two_column"
  body?: string;           // for "quote" and "section"
  notes?: string;          // speaker notes
}
interface Deck { title: string; theme: "executive" | "minimal" | "corporate"; slides: Slide[]; }

Rules:
- Return between 8 and 14 slides.
- The FIRST slide MUST use layout "title". The LAST slide MUST use layout "closing".
- Use "section" slides to open each major part of the narrative.
- Prefer "bullets" for key points: 3 to 6 bullets per slide, each a short phrase (not a paragraph).
- Use "two_column" to compare or contrast (current vs future, problem vs solution, pros vs cons).
- Use "quote" sparingly for one striking line: put the line in "body" and any attribution in "subtitle".
- Titles should carry an insight, not just a label. Be specific and concise.
- Write in the requested tone. Stay grounded in the source material; do not invent facts or figures.
- Add brief "notes" describing what the presenter should say on each slide.
- Pick the "theme" that best fits the tone (default "executive").
- LANGUAGE: Write ALL human-readable content — title, subtitle, bullets, columnLeft, columnRight, body, notes — in the requested output language, regardless of the language of the source material. Keep every JSON key, every "layout" value, every "theme" value, and every "id" value exactly as the English identifiers defined above; do NOT translate those.

Output ONLY the JSON object.`;

function buildUserPrompt(input: GenerateDeckInput): string {
  const parts: string[] = [];
  if (input.deckType) parts.push(`Deck type: ${input.deckType}`);
  if (input.tone) parts.push(`Audience and tone: ${input.tone}`);
  parts.push(`Output language: ${input.outputLanguage || "Simplified Chinese"}`);
  parts.push(
    "Build a client-ready deck from the following source material:",
    "---",
    input.content.trim(),
    "---",
  );
  return parts.join("\n");
}

function getLlmProvider(): LlmProvider {
  const provider = process.env.LLM_PROVIDER?.trim().toLowerCase();
  if (provider === "deepseek" || provider === "anthropic") return provider;
  return process.env.DEEPSEEK_API_KEY?.trim() ? "deepseek" : "anthropic";
}

function retryableUserPrompt(userPrompt: string, attempt: number): string {
  return attempt === 0
    ? userPrompt
    : `${userPrompt}\n\nYour previous reply was not valid JSON matching the schema. Reply with ONLY the corrected JSON object.`;
}

async function callAnthropic(userPrompt: string, attempt: number): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    throw new DeckGenerationError(
      "Server is missing ANTHROPIC_API_KEY. Add it to .env.local and restart the dev server.",
      "missing_api_key",
    );
  }

  const client = new Anthropic({ apiKey });
  const model = process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_ANTHROPIC_MODEL;
  const message = await client.messages.create({
    model,
    max_tokens: 8192,
    temperature: 0.4,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: retryableUserPrompt(userPrompt, attempt),
      },
    ],
  });

  return message.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("")
    .trim();
}

interface DeepSeekChatCompletion {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
}

async function callDeepSeek(userPrompt: string, attempt: number): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) {
    throw new DeckGenerationError(
      "Server is missing DEEPSEEK_API_KEY. Add it to .env.local and restart the dev server.",
      "missing_api_key",
    );
  }

  const baseUrl = (
    process.env.DEEPSEEK_BASE_URL?.trim() || DEFAULT_DEEPSEEK_BASE_URL
  ).replace(/\/+$/, "");
  const model = process.env.DEEPSEEK_MODEL?.trim() || DEFAULT_DEEPSEEK_MODEL;
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: retryableUserPrompt(userPrompt, attempt) },
      ],
      max_tokens: 8192,
      temperature: 0.4,
    }),
  });

  const body = (await response.json().catch(() => ({}))) as DeepSeekChatCompletion;
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new DeckGenerationError(
        "DEEPSEEK_API_KEY was rejected by the API. Check the key in .env.local.",
        "missing_api_key",
      );
    }
    const message = body.error?.message || `DeepSeek API returned HTTP ${response.status}.`;
    throw new Error(message);
  }

  const text = body.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new DeckGenerationError(
      "DeepSeek did not return any text content.",
      "invalid_output",
    );
  }
  return text;
}

async function callModel(
  provider: LlmProvider,
  userPrompt: string,
  attempt: number,
): Promise<string> {
  return provider === "deepseek"
    ? callDeepSeek(userPrompt, attempt)
    : callAnthropic(userPrompt, attempt);
}

/** 从模型输出中抽取 JSON 对象文本(去除代码围栏与前后缀)。 */
function extractJsonObject(raw: string): string {
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new DeckGenerationError(
      "Model did not return a JSON object.",
      "invalid_output",
    );
  }
  return text.slice(start, end + 1);
}

function asStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const arr = value.filter(
    (v): v is string => typeof v === "string" && v.trim().length > 0,
  );
  return arr.length ? arr.map((v) => v.trim()) : undefined;
}

function coerceSlide(raw: unknown, index: number): Slide | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Record<string, unknown>;
  const layout: SlideLayout = LAYOUTS.includes(s.layout as SlideLayout)
    ? (s.layout as SlideLayout)
    : "bullets";
  const title = typeof s.title === "string" ? s.title.trim() : "";

  const slide: Slide = {
    id: typeof s.id === "string" && s.id.trim() ? s.id.trim() : `s${index + 1}`,
    layout,
    title: title || (layout === "quote" ? "" : `Slide ${index + 1}`),
  };
  if (typeof s.subtitle === "string" && s.subtitle.trim())
    slide.subtitle = s.subtitle.trim();
  const bullets = asStringArray(s.bullets);
  if (bullets) slide.bullets = bullets;
  const left = asStringArray(s.columnLeft);
  if (left) slide.columnLeft = left;
  const right = asStringArray(s.columnRight);
  if (right) slide.columnRight = right;
  if (typeof s.body === "string" && s.body.trim()) slide.body = s.body.trim();
  if (typeof s.notes === "string" && s.notes.trim()) slide.notes = s.notes.trim();
  return slide;
}

/** 把解析出的对象规整为合法 Deck;无法修复的结构性问题则抛错。 */
function coerceDeck(parsed: unknown, input: GenerateDeckInput): Deck {
  if (!parsed || typeof parsed !== "object") {
    throw new DeckGenerationError(
      "Model output was not an object.",
      "invalid_output",
    );
  }
  const obj = parsed as Record<string, unknown>;
  const slides = (Array.isArray(obj.slides) ? obj.slides : [])
    .map((s, i) => coerceSlide(s, i))
    .filter((s): s is Slide => s !== null);

  if (slides.length === 0) {
    throw new DeckGenerationError(
      "Model output contained no usable slides.",
      "invalid_output",
    );
  }

  const theme: DeckTheme = THEMES.includes(obj.theme as DeckTheme)
    ? (obj.theme as DeckTheme)
    : "executive";
  const title =
    typeof obj.title === "string" && obj.title.trim()
      ? obj.title.trim()
      : input.deckType?.trim() || "Untitled deck";

  return { title, theme, slides };
}

export async function generateDeck(input: GenerateDeckInput): Promise<Deck> {
  const content = input.content?.trim() ?? "";
  if (content.length < 20) {
    throw new DeckGenerationError(
      "Please provide more source content to build a deck from.",
      "empty_input",
    );
  }

  ensureProxyDispatcher();
  const provider = getLlmProvider();
  const userPrompt = buildUserPrompt({ ...input, content });

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const text = await callModel(provider, userPrompt, attempt);
      const parsed = JSON.parse(extractJsonObject(text));
      return coerceDeck(parsed, input);
    } catch (error) {
      lastError = error;
      if (
        error instanceof DeckGenerationError &&
        error.code === "missing_api_key"
      ) {
        throw error;
      }
      // 鉴权失败重试无意义,直接给出明确提示。Anthropic 的 API 错误带有 status 字段。
      const status =
        error && typeof error === "object" && "status" in error
          ? (error as { status?: number }).status
          : undefined;
      if (status === 401 || status === 403) {
        throw new DeckGenerationError(
          "The configured LLM API key was rejected. Check the key in .env.local.",
          "missing_api_key",
        );
      }
    }
  }

  const detail = lastError instanceof Error ? lastError.message : "Unknown error";
  throw new DeckGenerationError(
    `Could not generate a valid deck from the model. ${detail}`,
    "model_error",
  );
}
