-- Share a list with another registered user (stretch goal).
--
-- Owners keep full control. Members can read the list and work with its items;
-- they cannot rename, delete or re-share it, or move items out of it.

create table if not exists public.todo_list_members (
  list_id uuid not null references public.todo_lists (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now(),
  primary key (list_id, user_id)
);

create index if not exists todo_list_members_user_id_idx
  on public.todo_list_members (user_id);

alter table public.todo_list_members enable row level security;

-- Rows are only ever created by share_todo_list().
revoke all on public.todo_list_members from anon, authenticated, public;
grant select, delete on public.todo_list_members to authenticated;

-- Policy helpers live outside the exposed schema. SECURITY DEFINER avoids
-- recursive policy evaluation between todo_lists and todo_list_members.
create schema if not exists private;
grant usage on schema private to authenticated;

create or replace function private.is_list_owner(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.todo_lists
    where id = p_list_id and owner_id = (select auth.uid())
  );
$$;

create or replace function private.is_list_member(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.todo_list_members
    where list_id = p_list_id and user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_list_owner(uuid) from public, anon;
revoke execute on function private.is_list_member(uuid) from public, anon;
grant execute on function private.is_list_owner(uuid) to authenticated;
grant execute on function private.is_list_member(uuid) to authenticated;

create policy "Owners and the member can read memberships"
on public.todo_list_members
for select
to authenticated
using (user_id = (select auth.uid()) or private.is_list_owner(list_id));

create policy "Owners can remove members and members can leave"
on public.todo_list_members
for delete
to authenticated
using (user_id = (select auth.uid()) or private.is_list_owner(list_id));

create policy "Members can read lists shared with them"
on public.todo_lists
for select
to authenticated
using (private.is_list_member(id));

-- Additional permissive policies: the owner policies from 0001 stay in place.
create policy "Members can read shared items"
on public.todo_items
for select
to authenticated
using (private.is_list_member(list_id));

create policy "Members can create shared items"
on public.todo_items
for insert
to authenticated
with check (private.is_list_member(list_id));

create policy "Members can update shared items"
on public.todo_items
for update
to authenticated
using (private.is_list_member(list_id))
with check (private.is_list_member(list_id));

create policy "Members can delete shared items"
on public.todo_items
for delete
to authenticated
using (private.is_list_member(list_id));

-- RLS alone would let a member move an item into a list of their own.
create or replace function public.guard_todo_item_move()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.list_id is distinct from old.list_id
     and (select auth.uid()) is not null
     and not private.is_list_owner(old.list_id) then
    raise exception 'only the list owner can move items' using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke execute on function public.guard_todo_item_move()
from public, anon, authenticated;

drop trigger if exists guard_todo_items_move on public.todo_items;
create trigger guard_todo_items_move
before update of list_id on public.todo_items
for each row execute function public.guard_todo_item_move();

-- Returns 'shared', 'self' or 'user_not_found'. Only confirmed accounts match.
create or replace function public.share_todo_list(p_list_id uuid, p_email text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  target record;
begin
  if not private.is_list_owner(p_list_id) then
    raise exception 'list not found' using errcode = 'P0002';
  end if;

  select id, email into target
    from auth.users
   where pg_catalog.lower(email) = pg_catalog.lower(pg_catalog.btrim(p_email))
     and email_confirmed_at is not null
   limit 1;

  if target.id is null then
    return 'user_not_found';
  end if;

  if target.id = (select auth.uid()) then
    return 'self';
  end if;

  insert into public.todo_list_members (list_id, user_id, email)
  values (p_list_id, target.id, target.email)
  on conflict (list_id, user_id) do nothing;

  return 'shared';
end;
$$;

revoke execute on function public.share_todo_list(uuid, text) from public, anon;
grant execute on function public.share_todo_list(uuid, text) to authenticated;
