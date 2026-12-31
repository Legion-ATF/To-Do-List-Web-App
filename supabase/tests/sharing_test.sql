BEGIN;

SELECT extensions.plan(18);

INSERT INTO auth.users (id, aud, role, email, email_confirmed_at)
VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'authenticated', 'authenticated', 'share-a@example.test', now()),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'authenticated', 'authenticated', 'share-b@example.test', now()),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'authenticated', 'authenticated', 'share-c@example.test', now());

INSERT INTO public.todo_lists (id, owner_id, name)
VALUES
  ('aaaaaaaa-0000-4000-8000-000000000001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'A list'),
  ('bbbbbbbb-0000-4000-8000-000000000001', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'B list');

INSERT INTO public.todo_items (id, list_id, text)
VALUES ('aaaaaaaa-0000-4000-8000-000000000011', 'aaaaaaaa-0000-4000-8000-000000000001', 'A item');

RESET ROLE;
SELECT set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', true);
SELECT set_config('request.jwt.claims', '{"sub":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT extensions.throws_ok(
  $$ SELECT public.share_todo_list('aaaaaaaa-0000-4000-8000-000000000001', 'share-b@example.test') $$,
  'P0002', 'list not found', 'B cannot share A list with themselves'
);

SELECT extensions.throws_ok(
  $$ INSERT INTO public.todo_list_members (list_id, user_id, email)
     VALUES ('aaaaaaaa-0000-4000-8000-000000000001', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'share-b@example.test') $$,
  '42501', NULL, 'Memberships cannot be inserted directly'
);

RESET ROLE;
SELECT set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', true);
SELECT set_config('request.jwt.claims', '{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT extensions.is(
  public.share_todo_list('aaaaaaaa-0000-4000-8000-000000000001', 'nobody@example.test'), 'user_not_found',
  'Unknown email is reported'
);
SELECT extensions.is(
  public.share_todo_list('aaaaaaaa-0000-4000-8000-000000000001', 'share-a@example.test'), 'self',
  'Owner cannot add themselves'
);
SELECT extensions.is(
  public.share_todo_list('aaaaaaaa-0000-4000-8000-000000000001', '  Share-B@example.test '), 'shared',
  'Owner can share by email'
);

RESET ROLE;
SELECT set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', true);
SELECT set_config('request.jwt.claims', '{"sub":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT extensions.is(
  (SELECT count(*) FROM public.todo_items WHERE list_id = 'aaaaaaaa-0000-4000-8000-000000000001'), 1::bigint,
  'Member can read shared items'
);

UPDATE public.todo_items SET is_done = true WHERE id = 'aaaaaaaa-0000-4000-8000-000000000011';
SELECT extensions.ok(
  (SELECT is_done FROM public.todo_items WHERE id = 'aaaaaaaa-0000-4000-8000-000000000011'),
  'Member can complete shared items'
);

SELECT extensions.lives_ok(
  $$ INSERT INTO public.todo_items (list_id, text) VALUES ('aaaaaaaa-0000-4000-8000-000000000001', 'from B') $$,
  'Member can add items'
);

SELECT extensions.throws_ok(
  $$ UPDATE public.todo_items SET list_id = 'bbbbbbbb-0000-4000-8000-000000000001' WHERE id = 'aaaaaaaa-0000-4000-8000-000000000011' $$,
  '42501', 'only the list owner can move items', 'Member cannot move items out'
);

UPDATE public.todo_lists SET name = 'taken' WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001';
DELETE FROM public.todo_lists WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001';
SELECT extensions.is(
  (SELECT name FROM public.todo_lists WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001'), 'A list',
  'Member cannot rename or delete the list'
);

SELECT extensions.throws_ok(
  $$ SELECT public.share_todo_list('aaaaaaaa-0000-4000-8000-000000000001', 'share-c@example.test') $$,
  'P0002', 'list not found', 'Member cannot re-share'
);

RESET ROLE;
SELECT set_config('request.jwt.claim.sub', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', true);
SELECT set_config('request.jwt.claims', '{"sub":"cccccccc-cccc-4ccc-8ccc-cccccccccccc","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

SELECT extensions.is(
  (SELECT count(*) FROM public.todo_lists), 0::bigint, 'Third user sees no list'
);
SELECT extensions.is(
  (SELECT count(*) FROM public.todo_items), 0::bigint, 'Third user sees no items'
);
SELECT extensions.is(
  (SELECT count(*) FROM public.todo_list_members), 0::bigint,
  'Third user sees no memberships'
);

RESET ROLE;
SELECT set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', true);
SELECT set_config('request.jwt.claims', '{"sub":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;

DELETE FROM public.todo_list_members WHERE list_id = 'aaaaaaaa-0000-4000-8000-000000000001' AND user_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
SELECT extensions.is(
  (SELECT count(*) FROM public.todo_lists WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001'), 0::bigint,
  'Member loses the list after leaving'
);
SELECT extensions.is(
  (SELECT count(*) FROM public.todo_items WHERE list_id = 'aaaaaaaa-0000-4000-8000-000000000001'), 0::bigint,
  'Member loses the items after leaving'
);

RESET ROLE;
SELECT extensions.ok(
  NOT has_function_privilege('anon', 'public.share_todo_list(uuid, text)', 'EXECUTE'),
  'Anonymous users cannot share'
);
SELECT extensions.ok(
  NOT has_table_privilege('anon', 'public.todo_list_members', 'SELECT'),
  'Anonymous users cannot read memberships'
);

SELECT * FROM extensions.finish();

ROLLBACK;
