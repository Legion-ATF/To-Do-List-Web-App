import { TaskPanel } from './TaskPanel'
import { useListTasks } from '../hooks/useListTasks'
import type { WorkspaceListItem } from '../../workspace/types'

interface SelectedListTasksProps {
  list: WorkspaceListItem
  onListsChanged: () => Promise<unknown>
}

export function SelectedListTasks({ list, onListsChanged }: SelectedListTasksProps) {
  const tasks = useListTasks(list.id, onListsChanged)

  return (
    <TaskPanel
      errorMessage={tasks.errorMessage}
      listName={list.name}
      onCreateTask={tasks.handleCreateTask}
      onDeleteTask={tasks.handleDeleteTask}
      onEditTask={tasks.handleEditTask}
      onClearCompletedTasks={tasks.handleClearCompletedTasks}
      onReorderTasks={tasks.handleReorderTasks}
      onRetryTasks={() => void tasks.reloadTasks()}
      onToggleTask={tasks.handleToggleTask}
      openItemCount={list.openItemCount}
      status={tasks.status}
      tasks={tasks.tasks}
    />
  )
}
