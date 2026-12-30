-- Initial To-Do List schema.
-- Apply this migration to the Supabase project before enabling application data flows.
-- Ownership is enforced here with PostgreSQL Row Level Security (RLS), not only in the UI.

create table if not exists public.todo_lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  name text not null
    check (char_length(trim(name)) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.todo_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null
    references public.todo_lists (id) on delete cascade,
  text text not null
    check (char_length(trim(text)) between 1 and 500),
  is_done boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists todo_lists_owner_id_idx
  on public.todo_lists (owner_id);

create index if not exists todo_items_list_position_idx
  on public.todo_items (list_id, position, created_at);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at()
from public, anon, authenticated;

drop trigger if exists set_todo_lists_updated_at on public.todo_lists;
create trigger set_todo_lists_updated_at
before update on public.todo_lists
for each row execute function public.set_updated_at();

drop trigger if exists set_todo_items_updated_at on public.todo_items;
create trigger set_todo_items_updated_at
before update on public.todo_items
for each row execute function public.set_updated_at();

alter table public.todo_lists enable row level security;
alter table public.todo_items enable row level security;

-- Lists: only the authenticated owner can read or mutate their own rows.
drop policy if exists "Users can read their own lists" on public.todo_lists;
create policy "Users can read their own lists"
on public.todo_lists
for select
to authenticated
using (owner_id = (select auth.uid()));

drop policy if exists "Users can create their own lists" on public.todo_lists;
create policy "Users can create their own lists"
on public.todo_lists
for insert
to authenticated
with check (owner_id = (select auth.uid()));

drop policy if exists "Users can update their own lists" on public.todo_lists;
create policy "Users can update their own lists"
on public.todo_lists
for update
to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

drop policy if exists "Users can delete their own lists" on public.todo_lists;
create policy "Users can delete their own lists"
on public.todo_lists
for delete
to authenticated
using (owner_id = (select auth.uid()));

-- Items: an item is accessible only while its parent list belongs to the caller.
-- WITH CHECK validates the destination parent on inserts and updates as well.
drop policy if exists "Users can read items in their own lists" on public.todo_items;
create policy "Users can read items in their own lists"
on public.todo_items
for select
to authenticated
using (
  exists (
    select 1
    from public.todo_lists as lists
    where lists.id = todo_items.list_id
      and lists.owner_id = (select auth.uid())
  )
);

drop policy if exists "Users can create items in their own lists" on public.todo_items;
create policy "Users can create items in their own lists"
on public.todo_items
for insert
to authenticated
with check (
  exists (
    select 1
    from public.todo_lists as lists
    where lists.id = todo_items.list_id
      and lists.owner_id = (select auth.uid())
  )
);

drop policy if exists "Users can update items in their own lists" on public.todo_items;
create policy "Users can update items in their own lists"
on public.todo_items
for update
to authenticated
using (
  exists (
    select 1
    from public.todo_lists as lists
    where lists.id = todo_items.list_id
      and lists.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.todo_lists as lists
    where lists.id = todo_items.list_id
      and lists.owner_id = (select auth.uid())
  )
);

drop policy if exists "Users can delete items in their own lists" on public.todo_items;
create policy "Users can delete items in their own lists"
on public.todo_items
for delete
to authenticated
using (
  exists (
    select 1
    from public.todo_lists as lists
    where lists.id = todo_items.list_id
      and lists.owner_id = (select auth.uid())
  )
);

-- Give authenticated sessions table access; RLS remains the row-level gate.
revoke all on public.todo_lists from anon, public;
revoke all on public.todo_items from anon, public;

grant select, insert, update, delete on public.todo_lists to authenticated;
grant select, insert, update, delete on public.todo_items to authenticated;
