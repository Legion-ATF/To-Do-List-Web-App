import { useCallback, useEffect, useState } from 'react'
import { navigate, RouteLink, usePathname } from './navigation'
import { AuthForm } from '../features/auth/components/AuthForm'
import { ForgotPasswordPage } from '../features/auth/components/ForgotPasswordPage'
import { ResetPasswordPage } from '../features/auth/components/ResetPasswordPage'
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from '../features/auth/components/ProtectedRoute'
import { useAuth } from '../features/auth/hooks/AuthProvider'
import { SelectedListTasks } from '../features/items/components/SelectedListTasks'
import { WorkspaceShell } from '../features/workspace/components/WorkspaceShell'
import type {
  WorkspaceListItem,
  WorkspaceListsStatus,
  WorkspaceMutationResult,
} from '../features/workspace/types'
import {
  createTodoList,
  deleteTodoList,
  getTodoLists,
  renameTodoList,
} from '../repositories/todoListRepository'

const notFoundPageClassName =
  'grid min-h-screen place-items-center bg-stone-50 px-5 text-center text-slate-900'
const notFoundLinkClassName =
  'mt-5 inline-block font-semibold text-emerald-900 underline underline-offset-4'

function WorkspacePage() {
  const { user, signOut } = useAuth()
  const [lists, setLists] = useState<WorkspaceListItem[]>([])
  const [listsStatus, setListsStatus] = useState<WorkspaceListsStatus>('loading')
  const [listsErrorMessage, setListsErrorMessage] = useState<string | null>(null)
  const [selectedListId, setSelectedListId] = useState<string | null>(null)

  const loadLists = useCallback(() => getTodoLists(), [])

  const applyListsResult = useCallback(
    (result: Awaited<ReturnType<typeof getTodoLists>>) => {
      if (result.error) {
        setListsErrorMessage(result.error.message)
        setListsStatus('error')
        return
      }

      setListsErrorMessage(null)
      const nextLists = result.data.map((list) => ({
        id: list.id,
        name: list.name,
        openItemCount: list.openItemCount,
        isSharedWithMe: list.ownerId !== user?.id,
      }))
      setLists(nextLists)
      setListsStatus('ready')
      setSelectedListId((current) =>
        current && nextLists.some((list) => list.id === current)
          ? current
          : (nextLists[0]?.id ?? null),
      )
    },
    [user?.id],
  )

  const refreshLists = useCallback(async () => {
    const result = await loadLists()
    applyListsResult(result)
    return result
  }, [applyListsResult, loadLists])

  useEffect(() => {
    let isActive = true

    void loadLists().then((result) => {
      if (isActive) applyListsResult(result)
    })

    return () => {
      isActive = false
    }
  }, [applyListsResult, loadLists, user?.id])

  async function handleCreateList(name: string): Promise<WorkspaceMutationResult> {
    const result = await createTodoList({ name })
    if (result.error) return { error: result.error.message }

    setSelectedListId(result.data.id)
    await refreshLists()
    return { error: null }
  }

  async function handleRenameList(
    listId: string,
    name: string,
  ): Promise<WorkspaceMutationResult> {
    const result = await renameTodoList({ listId, name })
    if (result.error) return { error: result.error.message }

    await refreshLists()
    return { error: null }
  }

  async function handleDeleteList(listId: string): Promise<WorkspaceMutationResult> {
    const result = await deleteTodoList({ listId })
    if (result.error) return { error: result.error.message }

    await refreshLists()
    return { error: null }
  }

  async function handleSignOut() {
    const result = await signOut()
    if (!result.error) {
      navigate('/login', true)
    }
    return result
  }

  return (
    <WorkspaceShell
      lists={lists}
      listsErrorMessage={listsErrorMessage}
      listsStatus={listsStatus}
      onCreateList={handleCreateList}
      onDeleteList={handleDeleteList}
      onRenameList={handleRenameList}
      onRetryLoad={() => void refreshLists()}
      onSelectList={setSelectedListId}
      renderSelectedList={(list) => (
        <SelectedListTasks key={list.id} list={list} onListsChanged={refreshLists} />
      )}
      onSignOut={handleSignOut}
      onLeftList={() => void refreshLists()}
      userId={user?.id}
      selectedListId={selectedListId}
      userEmail={user?.email ?? ''}
    />
  )
}

function NotFoundPage() {
  return (
    <main className={notFoundPageClassName}>
      <div>
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          That page is not part of this application.
        </p>
        <RouteLink className={notFoundLinkClassName} to="/login">
          Go to sign in
        </RouteLink>
      </div>
    </main>
  )
}

export function AppRouter() {
  const pathname = usePathname()

  if (pathname === '/signup') {
    return (
      <PublicOnlyRoute>
        <AuthForm mode="signup" />
      </PublicOnlyRoute>
    )
  }

  if (pathname === '/login' || pathname === '/') {
    return (
      <PublicOnlyRoute>
        <AuthForm mode="login" />
      </PublicOnlyRoute>
    )
  }

  if (pathname === '/forgot-password') {
    return (
      <PublicOnlyRoute>
        <ForgotPasswordPage />
      </PublicOnlyRoute>
    )
  }

  // Not public-only: following the emailed link signs the user in first.
  if (pathname === '/reset-password') return <ResetPasswordPage />

  if (pathname === '/app') {
    return (
      <ProtectedRoute>
        <WorkspacePage />
      </ProtectedRoute>
    )
  }

  return <NotFoundPage />
}
