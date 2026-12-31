interface TaskPanelHeaderProps {
  listName: string
  openTaskCountLabel: string
}

export function TaskPanelHeader({ listName, openTaskCountLabel }: TaskPanelHeaderProps) {
  return (
    <div className="task-panel-header">
      <div className="min-w-0">
        <p className="task-panel-eyebrow">Your list</p>
        <h1 className="task-panel-title">{listName}</h1>
      </div>
      <span className="task-open-count">{openTaskCountLabel}</span>
    </div>
  )
}
