# Database Security and RLS Verification

## 1. Purpose

This document describes the database schema, ownership controls, and security tests for the To-Do List application.

The database is the authoritative security boundary. Access restrictions must be enforced through PostgreSQL Row Level Security (RLS), not only through frontend application logic.

## 2. Database schema

The initial migration is:

`supabase/migrations/0001_create_todo_tables.sql`

It creates two tables:

### `public.todo_lists`

| Column | Purpose |
|---|---|
| `id` | Unique UUID for each list |
| `owner_id` | References the owning user in `auth.users` |
| `name` | List name, limited to 1–120 characters |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

The `owner_id` column defaults to `auth.uid()` and references `auth.users(id)` with cascading deletion.

### `public.todo_items`

| Column | Purpose |
|---|---|
| `id` | Unique UUID for each item |
| `list_id` | References the parent to-do list |
| `text` | Item description, limited to 1–500 characters |
| `is_done` | Completion status |
| `position` | Item ordering |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

Deleting a list cascades to its associated items.

## 3. Row Level Security policies

RLS is enabled on `todo_lists`, `todo_items` and `todo_list_members`. The ownership rules below are extended by list sharing.

### Shared lists (migration `0005`)

- Only the owner can share a list, through `share_todo_list()`. Clients cannot insert membership rows.
- Members can read the list and add, edit and delete its items.
- Members cannot rename, delete or re-share the list, or move items out of it.
- Owners can remove members, and members can leave.
- `supabase/tests/sharing_test.sql` covers these rules.

### List ownership

Authenticated users can:

- Read only lists where `owner_id = auth.uid()`.
- Insert lists only when the resulting `owner_id` matches their authenticated identity.
- Update and delete only their own lists.

The update policy checks both the existing row and the resulting row.

### Item ownership

Item access is controlled through the parent list.

Authenticated users can:

- Read items only when their parent list belongs to them.
- Insert items only into lists they own.
- Update items only when the existing and resulting parent lists belong to them.
- Delete only items in their own lists.

The update policy's `USING` and `WITH CHECK` conditions prevent moving an item into another user's list.

### Database privileges

The migration revokes table privileges from `anon` and `public`, then grants SELECT, INSERT, UPDATE, and DELETE to `authenticated`.

The RLS policies remain responsible for restricting which rows authenticated users can access.

Migration `0002_harden_updated_at_function.sql` hardens the timestamp trigger function by setting an empty `search_path`, using the schema-qualified `pg_catalog.now()` function, and revoking direct execution privileges from `public`, `anon`, and `authenticated`.

## 4. Automated security tests

The test suite is located at:

`supabase/tests/rls_security_test.sql`

It uses pgTAP and two synthetic users to test database-level ownership isolation.

The current suite contains 23 assertions covering:

- User A and User B can read their own lists and items.
- Neither user can read the other user's records.
- Each user can create their own lists and items.
- Ownership spoofing is rejected.
- Inserting an item into another user's list is rejected.
- Moving an item into another user's list is rejected.
- Users cannot update or delete another user's records.
- Anonymous table privileges are absent.
- Deleting a list cascades to its associated items.

### Running the tests locally

Prerequisites:

- Supabase CLI
- Docker Desktop with its engine running
- Local Supabase development stack started

Run:

```powershell
supabase start
supabase test db
```

Expected result:

```text
Files=1, Tests=23
All tests successful.
Result: PASS
```

The test suite runs inside a transaction and rolls back its synthetic test data.

## 5. Verification status

The local database test suite has passed all 23 assertions.

This demonstrates the tested ownership and access restrictions at the PostgreSQL database level under simulated authenticated user contexts.

The pgTAP anonymous tests verify database table privileges. Separate local REST API tests also verified anonymous HTTP access attempts, as documented below.

## 6. Remaining verification

The following verification has been completed against the local Supabase development stack:

- Authenticated User A and User B requests through the Data API, using separate access tokens.
- Anonymous HTTP requests attempting to read and insert records.
- Database-level ownership and access-control tests using pgTAP.

The following checks remain outstanding:

1. Repeat the migration and security verification against the intended shared team or staging Supabase project.
2. Verify the deployed application does not expose the Supabase service-role key.
3. Confirm that application-level authentication and data-access operations consistently use the authenticated user's session.
4. Perform final security verification against the intended production deployment before release.

Local verification results do not establish that the shared team, staging, or production environments have been secured.

## 7. Security principle

The application must never rely on frontend filtering or hidden UI elements to protect user data. PostgreSQL RLS policies must remain the authoritative enforcement mechanism for list and item ownership.

## Supabase REST API verification

The local Supabase Data API was tested using two temporary, independently
authenticated users. Requests were made through the REST endpoint using
each user's access token.

| Test | Expected result | Observed result |
|---|---|---|
| User A creates and reads their own list | Allowed | Passed |
| User B creates and reads their own list | Allowed | Passed |
| User A reads User B's list | No rows visible | Passed |
| User B reads User A's list | No rows visible | Passed |
| User A inserts an item into User B's list | Rejected | HTTP 403 |
| User A moves an item into User B's list | Rejected | HTTP 403 |
| Anonymous user reads lists | Rejected | HTTP 401 |
| Anonymous user inserts a list | Rejected | HTTP 401 |
| Original item remains in User A's list after rejected move | Unchanged | Passed |

The tests used the local Supabase stack and temporary test accounts.
The temporary accounts were deleted after verification.

These results demonstrate the tested ownership and access-control
behavior through the Supabase HTTP Data API. They do not constitute
a production deployment or a complete penetration test.