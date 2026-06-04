"use client";

import { useState, type ReactNode } from "react";

// 打开 Stripe 客户门户(管理 / 取消订阅)。仅对已有 customer 的付费用户展示。
export function ManageBillingButton({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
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
        setError(data.error ?? "Could not open the billing portal.");
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button type="button" onClick={open} disabled={loading} className={className}>
        {loading ? "Opening…" : (children ?? "Manage billing")}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </>
  );
}
