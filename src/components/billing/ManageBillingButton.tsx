"use client";

import { useState, type ReactNode } from "react";
import type { BillingLabels } from "@/lib/i18n";

// 打开 Stripe 客户门户(管理 / 取消订阅)。仅对已有 customer 的付费用户展示。
export function ManageBillingButton({
  className,
  children,
  labels,
}: {
  className?: string;
  children?: ReactNode;
  labels: BillingLabels;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data: { url?: string; error?: string } = await res
        .json()
        .catch(() => ({}));
      if (!res.ok || !data.url) {
        setError(data.error ?? labels.portalError);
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
      <button type="button" onClick={open} disabled={loading} className={className}>
        {loading ? labels.opening : (children ?? labels.manageBilling)}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </>
  );
}
