-- Harden the updated_at trigger function without rewriting applied migration history.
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

-- The function is invoked by its attached triggers, not directly by application users.
revoke execute on function public.set_updated_at()
from public, anon, authenticated;
