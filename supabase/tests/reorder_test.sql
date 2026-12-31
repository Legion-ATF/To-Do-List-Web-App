BEGIN;

SELECT extensions.plan(6);

INSERT INTO auth.users (id, aud, role, email)
VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'authenticated', 'authenticated', 'order-a@example.test'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'authenticated', 'authenticated', 'order-b@example.test');

INSERT INTO public.todo_lists (id, owner_id, name)
VALUES ('aaaaaaaa-0000-4000-8000-000000000001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'A list');

INSERT INTO public.todo_items (id, list_id, text)
VALUES
  ('aaaaaaaa-0000-4000-8000-000000000011', 'aaaaaaaa-0000-4000-8000-000000000001', 'one'),
  ('aaaaaaaa-0000-4000-8000-000000000012', 'aaaaaaaa-0000-4000-8000-000000000001', 'two'),
  ('aaaaaaaa-0000-4000-8000-000000000013', 'aaaaaaaa-0000-4000-8000-000000000001', 'three');

SELECT extensions.results_eq(
  $$ SELECT text FROM public.todo_items
     WHERE list_id = 'aaaaaaaa-0000-4000-8000-000000000001' ORDER BY position $$,
  $$ VALUES ('one'), ('two'), ('three') $$,
  'New items are appended'
);

SELECT set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', true);
SELECT set_config('request.jwt.claims', '{"sub":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT extensions.throws_ok(
  $$ SELECT public.reorder_todo_items(
       'aaaaaaaa-0000-4000-8000-000000000001',
       ARRAY['aaaaaaaa-0000-4000-8000-000000000013']::uuid[]) $$,
  'P0002',
  'list not found',
  'B cannot reorder A list'
);

RESET ROLE;
SELECT set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', true);
SELECT set_config('request.jwt.claims', '{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT public.reorder_todo_items(
  'aaaaaaaa-0000-4000-8000-000000000001',
  ARRAY[
    'aaaaaaaa-0000-4000-8000-000000000013',
    'aaaaaaaa-0000-4000-8000-000000000011',
    'aaaaaaaa-0000-4000-8000-000000000012'
  ]::uuid[]
);

SELECT extensions.results_eq(
  $$ SELECT text FROM public.todo_items
     WHERE list_id = 'aaaaaaaa-0000-4000-8000-000000000001' ORDER BY position $$,
  $$ VALUES ('three'), ('one'), ('two') $$,
  'A can reorder their own list'
);

-- A stale request: one unknown id, one item not mentioned.
SELECT public.reorder_todo_items(
  'aaaaaaaa-0000-4000-8000-000000000001',
  ARRAY[
    'cccccccc-0000-4000-8000-000000000000',
    'aaaaaaaa-0000-4000-8000-000000000012',
    'aaaaaaaa-0000-4000-8000-000000000011'
  ]::uuid[]
);

SELECT extensions.results_eq(
  $$ SELECT text FROM public.todo_items
     WHERE list_id = 'aaaaaaaa-0000-4000-8000-000000000001' ORDER BY position $$,
  $$ VALUES ('two'), ('one'), ('three') $$,
  'Deleted ids are ignored and unmentioned items go last'
);

SELECT extensions.results_eq(
  $$ SELECT position FROM public.todo_items
     WHERE list_id = 'aaaaaaaa-0000-4000-8000-000000000001' ORDER BY position $$,
  $$ VALUES (1), (2), (3) $$,
  'Positions stay dense'
);

RESET ROLE;

SELECT extensions.ok(
  NOT has_function_privilege('anon', 'public.reorder_todo_items(uuid, uuid[])', 'EXECUTE'),
  'Anonymous users cannot call reorder'
);

SELECT * FROM extensions.finish();

ROLLBACK;
