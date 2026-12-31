interface TaskPanelHeaderProps {
  listName: string
  openTaskCountLabel: string
}

export function TaskPanelHeader({ listName, openTaskCountLabel }: TaskPanelHeaderProps) {
  return (
    <div className="task-panel-header">
      <h1 className="task-panel-title">{listName}</h1>
      <p className="task-open-count">{openTaskCountLabel}</p>
    </div>
  )
}
