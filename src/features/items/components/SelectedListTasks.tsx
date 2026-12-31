import { useCallback, useEffect, useState } from 'react'
import { TaskPanel } from './TaskPanel'
import type { TaskItem, TaskListStatus, TaskMutationResult } from '../types'
import type { WorkspaceListItem } from '../../workspace/types'
import {
  clearCompletedTodoItems,
  createTodoItem,
  deleteTodoItem,
  editTodoItem,
  getTodoItems,
  toggleTodoItem,
} from '../../../repositories/todoItemRepository'

interface SelectedListTasksProps {
  list: WorkspaceListItem
  onListsChanged: () => Promise<unknown>
}

export function SelectedListTasks({ list, onListsChanged }: SelectedListTasksProps) {
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [status, setStatus] = useState<TaskListStatus>('loading')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const fetchTasks = useCallback(() => getTodoItems({ listId: list.id }), [list.id])

  const applyTaskResult = useCallback(
    (result: Awaited<ReturnType<typeof getTodoItems>>) => {
      if (result.error) {
        setTasks([])
        setErrorMessage(result.error.message)
        setStatus('error')
        return
      }

      setTasks(
        result.data.map((item) => ({
          id: item.id,
          text: item.text,
          isDone: item.isDone,
        })),
      )
      setErrorMessage(null)
      setStatus('ready')
    },
    [],
  )

  const reloadTasks = useCallback(async () => {
    setStatus('loading')
    const result = await fetchTasks()
    applyTaskResult(result)
  }, [applyTaskResult, fetchTasks])

  useEffect(() => {
    let isActive = true

    void fetchTasks().then((result) => {
      if (isActive) applyTaskResult(result)
    })

    return () => {
      isActive = false
    }
  }, [applyTaskResult, fetchTasks])

  async function refreshAfterMutation() {
    await Promise.all([reloadTasks(), onListsChanged()])
  }

  async function handleCreateTask(text: string): Promise<TaskMutationResult> {
    const result = await createTodoItem({ listId: list.id, text })
    if (result.error) return { error: result.error.message }

    await refreshAfterMutation()
    return { error: null }
  }

  async function handleEditTask(
    taskId: string,
    text: string,
  ): Promise<TaskMutationResult> {
    const result = await editTodoItem({ listId: list.id, itemId: taskId, text })
    if (result.error) return { error: result.error.message }

    await refreshAfterMutation()
    return { error: null }
  }

  async function handleToggleTask(
    taskId: string,
    nextDone: boolean,
  ): Promise<TaskMutationResult> {
    const result = await toggleTodoItem({
      listId: list.id,
      itemId: taskId,
      isDone: nextDone,
    })
    if (result.error) return { error: result.error.message }

    await refreshAfterMutation()
    return { error: null }
  }

  async function handleDeleteTask(taskId: string): Promise<TaskMutationResult> {
    const result = await deleteTodoItem({ listId: list.id, itemId: taskId })
    if (result.error) return { error: result.error.message }

    await refreshAfterMutation()
    return { error: null }
  }

  async function handleClearCompletedTasks(): Promise<TaskMutationResult> {
    const result = await clearCompletedTodoItems({ listId: list.id })
    if (result.error) return { error: result.error.message }

    await refreshAfterMutation()
    return { error: null }
  }

  return (
    <TaskPanel
      errorMessage={errorMessage}
      listName={list.name}
      onCreateTask={handleCreateTask}
      onDeleteTask={handleDeleteTask}
      onEditTask={handleEditTask}
      onClearCompletedTasks={handleClearCompletedTasks}
      onRetryTasks={() => void reloadTasks()}
      onToggleTask={handleToggleTask}
      openItemCount={list.openItemCount}
      status={status}
      tasks={tasks}
    />
  )
}
