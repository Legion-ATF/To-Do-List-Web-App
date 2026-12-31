
-- ============================================================
-- Supabase RLS security tests: two-user ownership isolation
-- ============================================================
-- Tests run inside a transaction and are rolled back at the end.
-- Synthetic users A and B are used; no real accounts are needed.

BEGIN;

SELECT extensions.plan(26);

-- ------------------------------------------------------------
-- 1. Create two synthetic Auth users
-- ------------------------------------------------------------

INSERT INTO auth.users (id, aud, role, email)
VALUES
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'authenticated',
    'authenticated',
    'rls-user-a@example.test'
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'authenticated',
    'authenticated',
    'rls-user-b@example.test'
  );

-- ------------------------------------------------------------
-- 2. Seed one list and one item for each user
-- ------------------------------------------------------------

INSERT INTO public.todo_lists (id, owner_id, name)
VALUES
  (
    'aaaaaaaa-0000-4000-8000-000000000001',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'User A list'
  ),
  (
    'bbbbbbbb-0000-4000-8000-000000000001',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'User B list'
  );

INSERT INTO public.todo_items (id, list_id, text)
VALUES
  (
    'aaaaaaaa-0000-4000-8000-000000000002',
    'aaaaaaaa-0000-4000-8000-000000000001',
    'User A item'
  ),
  (
    'bbbbbbbb-0000-4000-8000-000000000002',
    'bbbbbbbb-0000-4000-8000-000000000001',
    'User B item'
  );

-- ============================================================
-- 3. USER A TESTS
-- ============================================================

SELECT set_config(
  'request.jwt.claim.sub',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  true
);

SELECT set_config(
  'request.jwt.claims',
  '{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","role":"authenticated"}',
  true
);

SET LOCAL ROLE authenticated;

-- Test 1: A can see their own list.
SELECT extensions.is(
  (SELECT count(*) FROM public.todo_lists),
  1::bigint,
  'A can see their own list'
);

-- Test 2: A cannot see B's list.
SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_lists
    WHERE id = 'bbbbbbbb-0000-4000-8000-000000000001'
  ),
  0::bigint,
  'A cannot see B list'
);

-- Test 3: A can see their own item.
SELECT extensions.is(
  (SELECT count(*) FROM public.todo_items),
  1::bigint,
  'A can see their own item'
);

-- Test 4: A cannot see B's item.
SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_items
    WHERE id = 'bbbbbbbb-0000-4000-8000-000000000002'
  ),
  0::bigint,
  'A cannot see B item'
);

-- Test 5: A can create their own list.
INSERT INTO public.todo_lists (id, name)
VALUES (
  'aaaaaaaa-0000-4000-8000-000000000003',
  'A newly created list'
);

SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_lists
    WHERE id = 'aaaaaaaa-0000-4000-8000-000000000003'
  ),
  1::bigint,
  'A can create their own list'
);

-- Test 6: A cannot spoof B's ownership.
SELECT extensions.throws_ok(
  $$ INSERT INTO public.todo_lists (owner_id, name)
     VALUES (
       'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
       'Spoofed list'
     ) $$,
  '42501',
  'new row violates row-level security policy for table "todo_lists"',
  'A cannot spoof B ownership'
);

-- Test 7: A can create an item in their own list.
INSERT INTO public.todo_items (id, list_id, text)
VALUES (
  'aaaaaaaa-0000-4000-8000-000000000004',
  'aaaaaaaa-0000-4000-8000-000000000001',
  'A newly created item'
);

SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_items
    WHERE id = 'aaaaaaaa-0000-4000-8000-000000000004'
  ),
  1::bigint,
  'A can create an item in their own list'
);

-- Test 8: A cannot insert an item into B's list.
SELECT extensions.throws_ok(
  $$ INSERT INTO public.todo_items (list_id, text)
     VALUES (
       'bbbbbbbb-0000-4000-8000-000000000001',
       'Unauthorized item'
     ) $$,
  '42501',
  'new row violates row-level security policy for table "todo_items"',
  'A cannot insert item into B list'
);

-- Test 9: A can update their own item.
UPDATE public.todo_items
SET text = 'A updated their item'
WHERE id = 'aaaaaaaa-0000-4000-8000-000000000002';

SELECT extensions.is(
  (
    SELECT text
    FROM public.todo_items
    WHERE id = 'aaaaaaaa-0000-4000-8000-000000000002'
  ),
  'A updated their item',
  'A can update their own item'
);

-- Test 10: A cannot move their item into B's list.
SELECT extensions.throws_ok(
  $$ UPDATE public.todo_items
     SET list_id = 'bbbbbbbb-0000-4000-8000-000000000001'
     WHERE id = 'aaaaaaaa-0000-4000-8000-000000000002' $$,
  '42501',
  'new row violates row-level security policy for table "todo_items"',
  'A cannot move item into B list'
);

-- Due dates: covered by the same ownership policies.
UPDATE public.todo_items
SET due_date = date '2027-01-15'
WHERE id = 'aaaaaaaa-0000-4000-8000-000000000002';

SELECT extensions.is(
  (
    SELECT due_date
    FROM public.todo_items
    WHERE id = 'aaaaaaaa-0000-4000-8000-000000000002'
  ),
  date '2027-01-15',
  'A can set a due date on their own item'
);

SELECT extensions.throws_ok(
  $$ UPDATE public.todo_items
     SET due_date = date '1800-01-01'
     WHERE id = 'aaaaaaaa-0000-4000-8000-000000000002' $$,
  '23514',
  NULL,
  'Out-of-range due dates are rejected'
);

UPDATE public.todo_items
SET due_date = date '2027-01-15'
WHERE id = 'bbbbbbbb-0000-4000-8000-000000000002';

RESET ROLE;

SELECT extensions.is(
  (
    SELECT due_date
    FROM public.todo_items
    WHERE id = 'bbbbbbbb-0000-4000-8000-000000000002'
  ),
  NULL::date,
  'A cannot set a due date on B item'
);

SET LOCAL ROLE authenticated;

-- Test 11: A cannot update B's list.
UPDATE public.todo_lists
SET name = 'Hacked list'
WHERE id = 'bbbbbbbb-0000-4000-8000-000000000001';

-- Inspect as database owner because A cannot see B's row.
RESET ROLE;

SELECT extensions.is(
  (
    SELECT name
    FROM public.todo_lists
    WHERE id = 'bbbbbbbb-0000-4000-8000-000000000001'
  ),
  'User B list',
  'A cannot update B list'
);

-- Restore A's authenticated role.
SET LOCAL ROLE authenticated;

-- Test 12: A cannot delete B's item.
DELETE FROM public.todo_items
WHERE id = 'bbbbbbbb-0000-4000-8000-000000000002';

-- Inspect as database owner because A cannot see B's row.
RESET ROLE;

SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_items
    WHERE id = 'bbbbbbbb-0000-4000-8000-000000000002'
  ),
  1::bigint,
  'A cannot delete B item'
);

-- ============================================================
-- 4. USER B TESTS
-- ============================================================

SELECT set_config(
  'request.jwt.claim.sub',
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  true
);

SELECT set_config(
  'request.jwt.claims',
  '{"sub":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","role":"authenticated"}',
  true
);

SET LOCAL ROLE authenticated;

-- Test 13: B can see their own list.
SELECT extensions.is(
  (SELECT count(*) FROM public.todo_lists),
  1::bigint,
  'B can see their own list'
);

-- Test 14: B cannot see A's list.
SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_lists
    WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001'
  ),
  0::bigint,
  'B cannot see A list'
);

-- Test 15: B can see their own item.
SELECT extensions.is(
  (SELECT count(*) FROM public.todo_items),
  1::bigint,
  'B can see their own item'
);

-- Test 16: B cannot see A's item.
SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_items
    WHERE id = 'aaaaaaaa-0000-4000-8000-000000000002'
  ),
  0::bigint,
  'B cannot see A item'
);

-- Test 17: B can create their own list.
INSERT INTO public.todo_lists (id, name)
VALUES (
  'bbbbbbbb-0000-4000-8000-000000000003',
  'B newly created list'
);

SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_lists
    WHERE id = 'bbbbbbbb-0000-4000-8000-000000000003'
  ),
  1::bigint,
  'B can create their own list'
);

-- Test 18: B can update their own list.
UPDATE public.todo_lists
SET name = 'B updated list'
WHERE id = 'bbbbbbbb-0000-4000-8000-000000000001';

SELECT extensions.is(
  (
    SELECT name
    FROM public.todo_lists
    WHERE id = 'bbbbbbbb-0000-4000-8000-000000000001'
  ),
  'B updated list',
  'B can update their own list'
);

-- Test 19: B can create an item in their own list.
INSERT INTO public.todo_items (id, list_id, text)
VALUES (
  'bbbbbbbb-0000-4000-8000-000000000004',
  'bbbbbbbb-0000-4000-8000-000000000001',
  'B newly created item'
);

SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_items
    WHERE id = 'bbbbbbbb-0000-4000-8000-000000000004'
  ),
  1::bigint,
  'B can create an item in their own list'
);

-- Test 20: B can delete their own item.
DELETE FROM public.todo_items
WHERE id = 'bbbbbbbb-0000-4000-8000-000000000004';

SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_items
    WHERE id = 'bbbbbbbb-0000-4000-8000-000000000004'
  ),
  0::bigint,
  'B can delete their own item'
);

-- ============================================================
-- 5. ANONYMOUS ACCESS TESTS
-- ============================================================

RESET ROLE;

-- Test 21: anon has no table privileges on todo_lists.
SELECT extensions.ok(
  NOT (
    has_table_privilege('anon', 'public.todo_lists', 'SELECT')
    OR has_table_privilege('anon', 'public.todo_lists', 'INSERT')
    OR has_table_privilege('anon', 'public.todo_lists', 'UPDATE')
    OR has_table_privilege('anon', 'public.todo_lists', 'DELETE')
  ),
  'Anonymous role has no privileges on todo_lists'
);

-- Test 22: anon has no table privileges on todo_items.
SELECT extensions.ok(
  NOT (
    has_table_privilege('anon', 'public.todo_items', 'SELECT')
    OR has_table_privilege('anon', 'public.todo_items', 'INSERT')
    OR has_table_privilege('anon', 'public.todo_items', 'UPDATE')
    OR has_table_privilege('anon', 'public.todo_items', 'DELETE')
  ),
  'Anonymous role has no privileges on todo_items'
);

-- ============================================================
-- 6. CASCADE DELETE TEST
-- ============================================================

-- Test 23: deleting A's list also deletes its child items.
DELETE FROM public.todo_lists
WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001';

SELECT extensions.is(
  (
    SELECT count(*)
    FROM public.todo_items
    WHERE id = 'aaaaaaaa-0000-4000-8000-000000000002'
  ),
  0::bigint,
  'Deleting a list cascades to its items'
);

-- ============================================================
-- Finish and roll back all test data
-- ============================================================

SELECT * FROM extensions.finish();

ROLLBACK;
