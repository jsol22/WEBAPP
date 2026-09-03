-- Finanzas personales — esquema Supabase (opcional, fase nube)
-- Ejecútalo en Supabase Dashboard > SQL Editor.
-- La app funciona SIN esto (modo local en el móvil). Actívalo solo si quieres
-- sincronizar entre dispositivos con login por email (magic link).

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null default 'banco',
  currency text not null default 'EUR',
  initial_balance numeric not null default 0,
  created_at timestamptz default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  icon text not null default '🛒',
  color text not null default '#6AA99E',
  budget numeric not null default 0,
  created_at timestamptz default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('ingreso','gasto')),
  amount numeric not null check (amount > 0),
  date date not null,
  account_id uuid references public.accounts(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  note text not null default '',
  created_at timestamptz default now()
);

alter table public.accounts enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "own accounts" on public.accounts;
create policy "own accounts" on public.accounts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own categories" on public.categories;
create policy "own categories" on public.categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own transactions" on public.transactions;
create policy "own transactions" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auth recomendada: Dashboard > Authentication > Providers > Email > Magic Link ON.
-- Desactiva "Allow new users to sign up" si quieres que SOLO tú puedas entrar,
-- creando tu usuario manualmente en Authentication > Users.
