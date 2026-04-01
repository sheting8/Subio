-- ============================================================
-- Subtrack — Schema
-- Ejecutar en Supabase SQL Editor
-- ============================================================

-- ------------------------------------------------------------
-- Tabla: subscriptions
-- ------------------------------------------------------------
create table if not exists public.subscriptions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  name         text not null,
  price        decimal(10,2) not null,
  currency     text not null default 'USD',
  cycle        text not null check (cycle in ('monthly', 'annual', 'weekly')),
  category     text,
  status       text not null default 'active' check (status in ('active', 'paused', 'trial')),
  renewal_date date,
  color_bg     text,
  color_text   text,
  created_at   timestamptz not null default now()
);

-- Índice para consultas por usuario
create index if not exists subscriptions_user_id_idx on public.subscriptions(user_id);

-- RLS
alter table public.subscriptions enable row level security;

create policy "subscriptions_select"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "subscriptions_insert"
  on public.subscriptions for insert
  with check (auth.uid() = user_id);

create policy "subscriptions_update"
  on public.subscriptions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "subscriptions_delete"
  on public.subscriptions for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- Tabla: imports
-- ------------------------------------------------------------
create table if not exists public.imports (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  filename       text,
  subs_detected  int not null default 0,
  imported_at    timestamptz not null default now()
);

-- Índice para consultas por usuario
create index if not exists imports_user_id_idx on public.imports(user_id);

-- RLS
alter table public.imports enable row level security;

create policy "imports_select"
  on public.imports for select
  using (auth.uid() = user_id);

create policy "imports_insert"
  on public.imports for insert
  with check (auth.uid() = user_id);

create policy "imports_update"
  on public.imports for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "imports_delete"
  on public.imports for delete
  using (auth.uid() = user_id);
