import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { Column } from './Column'
import { TaskCard } from './TaskCard'
import type { Task } from '@/types/task'

// Vaqtinchalik mock ma'lumot (Blok 4'da bazadan keladi)
const initialTasks: Task[] = [
  { id: '1', title: 'Loyihani rejalashtirish', status: 'todo', position: 0 },
  { id: '2', title: 'Supabase sozlash', status: 'done', position: 0 },
  { id: '3', title: 'UI komponentlarini yaratish', status: 'todo', position: 1 },
]

export function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  )

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id)
    setActiveTask(task ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeTask = tasks.find((t) => t.id === activeId)
    if (!activeTask) return

    // Qaysi ustunga tashlanganini aniqlash
    const overTask = tasks.find((t) => t.id === overId)
    const overStatus = overTask ? overTask.status : (overId as 'todo' | 'done')

    if (activeTask.status === overStatus) {
      // Bir xil ustun ichida qayta tartiblash
      const columnTasks = tasks.filter((t) => t.status === overStatus)
      const oldIndex = columnTasks.findIndex((t) => t.id === activeId)
      const newIndex = overTask
        ? columnTasks.findIndex((t) => t.id === overId)
        : columnTasks.length - 1

      const reordered = arrayMove(columnTasks, oldIndex, newIndex)
      const otherTasks = tasks.filter((t) => t.status !== overStatus)

      setTasks([...otherTasks, ...reordered])
    } else {
      // Boshqa ustunga ko'chirish
      setTasks((prev) =>
        prev.map((t) =>
          t.id === activeId ? { ...t, status: overStatus } : t
        )
      )
    }
  }

  const todoTasks = tasks.filter((t) => t.status === 'todo')
  const doneTasks = tasks.filter((t) => t.status === 'done')

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4">
        <Column id="todo" title="Bugungi rejalar" tasks={todoTasks} />
        <Column id="done" title="Bajarildi" tasks={doneTasks} />
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} /> : null}
      </DragOverlay>
    </DndContext>
  )
}