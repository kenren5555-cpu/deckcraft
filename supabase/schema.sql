-- DeckCraft 数据库 schema(Phase 4)。在 Supabase 控制台 → SQL Editor 整段运行一次即可。
-- 幂等:可重复运行(create ... if not exists / drop policy if exists)。

-- ───────────────────────── users(应用侧 profile,与 auth.users 1:1) ─────────────────────────
create table if not exists public.users (
  id                 uuid primary key references auth.users(id) on delete cascade,
  email              text,
  plan               text not null default 'free' check (plan in ('free', 'paid')),
  monthly_quota_used integer not null default 0,
  quota_period       text not null default to_char(now(), 'YYYY-MM'), -- 按自然月计;跨月在服务端自动重置
  byok_api_key       text,                                            -- 预留(BYOK,二期)
  created_at         timestamptz not null default now()
);

-- ───────────────────────── decks ─────────────────────────
create table if not exists public.decks (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  title          text not null default 'Untitled deck',
  source_content text,
  deck_json      jsonb not null,
  theme          text not null default 'executive',
  status         text not null default 'draft' check (status in ('draft', 'final')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists decks_user_updated_idx
  on public.decks (user_id, updated_at desc);

-- ───────────────────────── brand_settings(与 user 1:1,主要给 Phase 7) ─────────────────────────
create table if not exists public.brand_settings (
  user_id         uuid primary key references auth.users(id) on delete cascade,
  business_name   text,
  logo_url        text,
  primary_color   text,
  secondary_color text,
  font_choice     text
);

-- ───────────────────────── decks.updated_at 自动维护 ─────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists decks_set_updated_at on public.decks;
create trigger decks_set_updated_at
  before update on public.decks
  for each row execute function public.set_updated_at();

-- ───────────────────────── 注册时自动建 profile 行 ─────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── 行级安全(RLS) ─────────────────────────
alter table public.users          enable row level security;
alter table public.decks          enable row level security;
alter table public.brand_settings enable row level security;

-- users:仅可读取自己的 profile。plan / 配额等敏感字段只由服务端 secret key 维护
-- (secret key 绕过 RLS),客户端无写权限,无法篡改额度。
drop policy if exists "users_self_select" on public.users;
create policy "users_self_select" on public.users
  for select using (auth.uid() = id);

-- decks:仅本人可增删改查。
drop policy if exists "decks_owner_all" on public.decks;
create policy "decks_owner_all" on public.decks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- brand_settings:仅本人可增删改查。
drop policy if exists "brand_owner_all" on public.brand_settings;
create policy "brand_owner_all" on public.brand_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ───────────────────────── Stripe 计费字段(Phase 6) ─────────────────────────
-- plan 已在 users 表;此处加 Stripe 关联。计费字段只由 webhook/服务端(secret key)写入,
-- 客户端只读自己的行(users_self_select),无法篡改 plan。
alter table public.users add column if not exists stripe_customer_id     text;
alter table public.users add column if not exists stripe_subscription_id text;
-- webhook 在缺少 metadata.user_id 时按 customer id 回溯用户。
create index if not exists users_stripe_customer_idx
  on public.users (stripe_customer_id);
