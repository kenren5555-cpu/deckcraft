import type { Metadata } from "next";
import { DeckPreview } from "@/components/DeckPreview";

export const metadata: Metadata = {
  title: "Deck preview",
};

// 动态路由:Next.js 16 中 params 是 Promise,必须 await。
// 取出 id 后交给客户端组件 DeckPreview(从 sessionStorage 读取本会话生成的 deck)。
export default async function DeckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DeckPreview id={id} />;
}
