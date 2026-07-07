import { useEffect, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Column } from "./Column";
import { TaskCard } from "./TaskCard";
import { AddTaskForm } from "./AddTaskForm";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import type { Task } from "@/types/task";
import { toast } from "sonner";

export function TaskBoard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
  );

  // Boshlang'ich ma'lumotni yuklash
  useEffect(() => {
    if (!user) return;

    async function fetchTasks() {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .order("position", { ascending: true });

      if (error) {
        toast.error("Vazifalarni yuklashda xato: " + error.message);
      } else {
        setTasks(data as Task[]);
      }
      setLoading(false);
    }

    fetchTasks();
  }, [user]);

  // Yangi task qo'shish
  async function handleAddTask(title: string) {
    if (!user) return;

    const todoTasks = tasks.filter((t) => t.status === "todo");
    const newPosition =
      todoTasks.length > 0
        ? Math.max(...todoTasks.map((t) => t.position)) + 1
        : 0;

    // Vaqtinchalik ID bilan optimistic qo'shish
    const tempId = crypto.randomUUID();
    const optimisticTask: Task = {
      id: tempId,
      title,
      status: "todo",
      position: newPosition,
    };

    setTasks((prev) => [...prev, optimisticTask]);

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        title,
        status: "todo",
        position: newPosition,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) {
      // Rollback
      setTasks((prev) => prev.filter((t) => t.id !== tempId));
      toast.error("Vazifa qo'shishda xato: " + error.message);
    } else {
      // Vaqtinchalik ID'ni haqiqiy ID bilan almashtirish
      setTasks((prev) =>
        prev.map((t) => (t.id === tempId ? (data as Task) : t)),
      );
    }
  }

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task ?? null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const draggedTask = tasks.find((t) => t.id === activeId);
    if (!draggedTask) return;

    const overTask = tasks.find((t) => t.id === overId);
    const newStatus = overTask ? overTask.status : (overId as "todo" | "done");

    // Avvalgi holatni saqlab qo'yamiz (rollback uchun)
    const previousTasks = tasks;

    let updatedTasks: Task[];

    if (draggedTask.status === newStatus) {
      // Bir xil ustun ichida qayta tartiblash
      const columnTasks = tasks.filter((t) => t.status === newStatus);
      const oldIndex = columnTasks.findIndex((t) => t.id === activeId);
      const newIndex = overTask
        ? columnTasks.findIndex((t) => t.id === overId)
        : columnTasks.length - 1;

      const reordered = arrayMove(columnTasks, oldIndex, newIndex).map(
        (t, index) => ({ ...t, position: index }),
      );
      const otherTasks = tasks.filter((t) => t.status !== newStatus);
      updatedTasks = [...otherTasks, ...reordered];
    } else {
      // Boshqa ustunga ko'chirish
      const targetColumnTasks = tasks.filter((t) => t.status === newStatus);
      const newPosition = targetColumnTasks.length;

      updatedTasks = tasks.map((t) =>
        t.id === activeId
          ? { ...t, status: newStatus, position: newPosition }
          : t,
      );
    }

    // 1. Local state'ni DARHOL yangilaymiz (Optimistic UI)
    setTasks(updatedTasks);

    // 2. Fonda Supabase'ga yozamiz
    const finalTask = updatedTasks.find((t) => t.id === activeId);
    if (!finalTask) return;

    const { error } = await supabase
      .from("tasks")
      .update({ status: finalTask.status, position: finalTask.position })
      .eq("id", activeId);

    if (error) {
      // 3. Xato bo'lsa — ROLLBACK
      setTasks(previousTasks);
      toast.error("Yangilashda xato: " + error.message);
    }
  }

  const todoTasks = tasks.filter((t) => t.status === "todo");
  const doneTasks = tasks.filter((t) => t.status === "done");

  if (loading) {
    return <p className="text-muted-foreground">Yuklanmoqda...</p>;
  }

  return (
    <div>
      <AddTaskForm onAdd={handleAddTask} />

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
    </div>
  );
}
