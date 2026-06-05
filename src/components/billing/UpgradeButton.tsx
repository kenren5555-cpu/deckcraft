"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { BillingLabels } from "@/lib/i18n";

// 发起 Pro 订阅:未登录先去登录(带回跳),已登录则请求 Checkout 会话并跳转到 Stripe。
export function UpgradeButton({
  authed,
  className,
  children,
  labels,
}: {
  authed: boolean;
  className?: string;
  children?: ReactNode;
  labels: BillingLabels;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    if (loading) return;
    setError(null);
    if (!authed) {
      router.push("/login?redirect=/pricing");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      if (res.status === 401) {
        router.push("/login?redirect=/pricing");
        return;
      }
      const data: { url?: string; error?: string } = await res
        .json()
        .catch(() => ({}));
      if (!res.ok || !data.url) {
        setError(data.error ?? labels.checkoutError);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError(labels.serverError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button type="button" onClick={start} disabled={loading} className={className}>
        {loading ? labels.redirecting : (children ?? labels.upgradeToPro)}
      </button>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </>
  );
}
