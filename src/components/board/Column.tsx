import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { TaskCard } from './TaskCard'
import type { Task } from '@/types/task'

interface ColumnProps {
  id: 'todo' | 'done'
  title: string
  tasks: Task[]
}

export function Column({ id, title, tasks }: ColumnProps) {
  const { setNodeRef } = useDroppable({ id })

  return (
    <div className="flex-1 min-w-0">
      <h2 className="mb-3 font-semibold text-sm text-muted-foreground uppercase tracking-wide">
        {title} ({tasks.length})
      </h2>
      <div
        ref={setNodeRef}
        className="flex flex-col gap-2 min-h-[200px] rounded-lg bg-muted/40 p-3"
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>
      </div>
    </div>
  )
}