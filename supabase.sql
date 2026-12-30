-- Un carrello per ogni utente; ognuno vede e modifica solo il proprio.
create table public.carts (
  user_id uuid primary key references auth.users on delete cascade,
  items jsonb not null default '[]',
  updated_at timestamptz not null default now()
);
alter table public.carts enable row level security;
create policy "solo il proprio carrello" on public.carts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.carts to authenticated;
