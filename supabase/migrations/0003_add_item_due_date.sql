-- Optional, date-only due date (issue #31).
-- `date` carries no time or timezone, so a due date never shifts between devices.
-- Existing rows stay valid (NULL = no due date) and the existing RLS policies on
-- todo_items already cover the new column.
alter table public.todo_items
  add column if not exists due_date date
    constraint todo_items_due_date_range
    check (due_date between date '1900-01-01' and date '9999-12-31');
