-- Manual task ordering (issue #33).

-- New items go to the end of their list. Rows created before this migration keep
-- position 0 and therefore stay first, in creation order, until reordered.
create or replace function public.set_todo_item_position()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.position = 0 then
    select coalesce(max(items.position), 0) + 1
      into new.position
      from public.todo_items as items
     where items.list_id = new.list_id;
  end if;
  return new;
end;
$$;

revoke execute on function public.set_todo_item_position()
from public, anon, authenticated;

drop trigger if exists set_todo_items_position on public.todo_items;
create trigger set_todo_items_position
before insert on public.todo_items
for each row execute function public.set_todo_item_position();

-- Rewrites the order of one list atomically. SECURITY INVOKER keeps RLS in force.
-- Ids that are deleted or belong to another list are ignored; items missing from
-- the array (added concurrently) keep their relative order at the end.
create or replace function public.reorder_todo_items(
  p_list_id uuid,
  p_item_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (select 1 from public.todo_lists where id = p_list_id) then
    raise exception 'list not found' using errcode = 'P0002';
  end if;

  -- Serialise concurrent reorders of the same list.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_list_id::text, 0)
  );

  with ranked as (
    select
      items.id,
      pg_catalog.row_number() over (
        order by
          pg_catalog.array_position(p_item_ids, items.id) nulls last,
          items.position,
          items.created_at,
          items.id
      )::integer as next_position
    from public.todo_items as items
    where items.list_id = p_list_id
  )
  update public.todo_items as target
     set position = ranked.next_position
    from ranked
   where target.id = ranked.id
     and target.position is distinct from ranked.next_position;
end;
$$;

revoke execute on function public.reorder_todo_items(uuid, uuid[])
from public, anon;
grant execute on function public.reorder_todo_items(uuid, uuid[])
to authenticated;
