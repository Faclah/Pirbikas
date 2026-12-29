-- Jalankan di Supabase SQL Editor.
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income','expense')),
  amount numeric(14,0) not null check (amount > 0),
  note text not null,
  category text not null default 'Lainnya',
  date date not null,
  created_at timestamptz not null default now()
);

alter table public.transactions enable row level security;

create policy "Users can read own transactions"
on public.transactions for select to authenticated
using (auth.uid() = user_id);

create policy "Users can insert own transactions"
on public.transactions for insert to authenticated
with check (auth.uid() = user_id);

create policy "Users can delete own transactions"
on public.transactions for delete to authenticated
using (auth.uid() = user_id);

create policy "Users can update own transactions"
on public.transactions for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create index if not exists transactions_user_date_idx
on public.transactions(user_id, date desc);