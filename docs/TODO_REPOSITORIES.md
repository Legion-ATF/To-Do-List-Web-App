# Todo Repository Layer

## 1. Purpose

The repository layer separates Supabase database operations from UI components.

UI components should call typed repository functions instead of implementing Supabase queries directly.

Repository functions return a predictable `RepositoryResult<T>`:

- Success: `{ data: T, error: null }`
- Failure: `{ data: null, error: RepositoryError }`

## 2. Project structure

- `src/types/todo.ts` - Application models for todo lists and items.
- `src/types/database.ts` - Supabase database types.
- `src/lib/supabase.ts` - Typed browser Supabase client.
- `src/repositories/todoListRepository.ts` - Todo list operations.
- `src/repositories/todoItemRepository.ts` - Todo item operations.
- `src/repositories/todoItemUtils.ts` - Separates open and completed items.
- `src/repositories/errors.ts` - Repository result types and safe error mapping.

## 3. Available operations

### Todo lists

| Function         | Purpose                                                              |
| ---------------- | -------------------------------------------------------------------- |
| `createTodoList` | Creates a list.                                                      |
| `getTodoLists`   | Retrieves accessible lists and their open-item counts.               |
| `renameTodoList` | Renames an existing list.                                            |
| `deleteTodoList` | Deletes a list and its dependent items through the database cascade. |

### Todo items

| Function         | Purpose                                        |
| ---------------- | ---------------------------------------------- |
| `createTodoItem` | Creates an item in a specified list.           |
| `getTodoItems`   | Retrieves items belonging to a specified list. |
| `editTodoItem`   | Updates an item's text.                        |
| `toggleTodoItem` | Sets an item's completion state.               |
| `deleteTodoItem` | Deletes an item.                               |

All operations have explicit TypeScript input and output types.

## 4. Ownership and database security

The browser client uses the Supabase publishable key. A service-role key must never be exposed in frontend code.

The client does not submit an owner ID when creating a list. The database assigns ownership using `auth.uid()`.

PostgreSQL Row Level Security (RLS) is the security boundary:

- Users can access only their own lists.
- Item operations are authorized through the ownership of the parent list.
- Item queries are scoped by `list_id`.
- The database validates access independently of frontend checks.

The repository layer does not replace RLS.

## 5. Item ordering and completion

`getTodoItems` orders items by:

1. `position` ascending.
2. `created_at` ascending.
3. `id` ascending.

The final ID ordering provides a deterministic tie-breaker.

`partitionTodoItems` separates retrieved items into `openItems` and `completedItems`, preserving their relative order.

## 6. Open-item counts

`getTodoLists` retrieves each accessible list with an embedded count of related items.

The embedded relationship is filtered to `is_done = false`, so the count represents open items.

The query does not use an inner join filter that would remove lists with zero open items.

Counts are calculated by the database query whenever `getTodoLists` is called. After creating, completing, reopening or deleting an item, the UI should retrieve the lists again to obtain refreshed counts.

The query relies on the database relationship and RLS policies to restrict accessible records.

## 7. Error handling

Repository errors use predictable codes:

- `CONFIGURATION_ERROR`
- `VALIDATION_ERROR`
- `NOT_FOUND`
- `PERMISSION_DENIED`
- `CONSTRAINT_VIOLATION`
- `NETWORK_ERROR`
- `UNKNOWN_ERROR`

User-facing messages are controlled by the repository layer. Raw database error messages, credentials and internal details are not returned to UI components.

## 8. Automated verification

The repository tests use mocked Supabase responses. They verify query construction, input validation, model mapping, result handling and error handling.

Run the following commands from the project root:

```bash
npm run lint
npm run typecheck
npm run test
npm run check:duplication
npm run build
```

The repository implementation was checked with:

- ESLint: passed.
- TypeScript: passed.
- Vitest: 31 tests passed.
- jscpd: 2.21% duplication, below the configured 3% threshold.
- Vite production build: passed.

Prettier formatting was also checked for the assignment files.

## 9. Live Supabase verification still required

Automated repository tests use mocks; they do not establish that queries work against a running PostgreSQL/PostgREST instance.

Before considering database integration fully verified, run the application against a local Supabase instance or an appropriately authorized test project.

Verify:

1. An authenticated user can create and retrieve a list.
2. A second user cannot read, rename or delete the first user's list.
3. Users cannot read, create, edit, toggle or delete items belonging to another user's lists.
4. Item creation and deletion work for an accessible list.
5. Completing an item reduces its list's open-item count.
6. Reopening an item increases its open-item count.
7. Deleting an open item reduces its open-item count.
8. Lists with no open items remain visible with a count of zero.
9. Deleting a list removes its dependent items through the configured foreign-key cascade.

Record the actual environment, test results and any outstanding issues when these checks are performed.

**Status:** Automated repository verification has passed. Live Supabase integration verification remains outstanding.
