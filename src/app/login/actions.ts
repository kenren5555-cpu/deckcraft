"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { siteUrlFromEnv } from "@/lib/site";

export type AuthState = { error?: string; message?: string } | null;

// 单一认证动作:按隐藏字段 mode 分流登录 / 注册,配合 useActionState 使用。
export async function authenticate(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const mode = String(formData.get("mode") ?? "signin");
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const redirectTo = sanitizeRedirect(String(formData.get("redirect") ?? "/app"));

  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createSupabaseServerClient();

  if (mode === "signup") {
    if (password.length < 6)
      return { error: "Password must be at least 6 characters." };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${siteUrlFromEnv()}/app`,
      },
    });
    if (error) return { error: error.message };
    // 若项目开启了邮箱确认,signUp 不会立即建立会话。
    if (!data.session)
      return { message: "Account created. Confirm via email, then sign in." };
  } else {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
  }

  redirect(redirectTo);
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// 仅允许站内相对路径,防开放重定向。
function sanitizeRedirect(target: string): string {
  return target.startsWith("/") && !target.startsWith("//") ? target : "/app";
}
