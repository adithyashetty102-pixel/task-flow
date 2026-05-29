"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { Column } from "./Column";
import { TaskCard } from "@/components/task/TaskCard";
import { useTaskStore } from "@/stores/task.store";
import { useUpdateTask } from "@/hooks/useTaskMutations";
import { useUsers } from "@/hooks/useUsers";
import type { Task } from "@/types";

const COLUMNS: { id: "todo" | "completed"; title: string; color: string; dotColor: string }[] = [
  {
    id: "todo",
    title: "Todo",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    dotColor: "bg-blue-500",
  },
  {
    id: "completed",
    title: "Completed",
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    dotColor: "bg-emerald-500",
  },
];

interface KanbanBoardProps {
  onDeleteTask: (id: number) => void;
}

function getColumnId(completed: boolean): "todo" | "completed" {
  return completed ? "completed" : "todo";
}

export function KanbanBoard({ onDeleteTask }: KanbanBoardProps) {
  const { data: users = [], isLoading: usersLoading } = useUsers();
  const tasks = useTaskStore((s) => s.tasks);
  const filters = useTaskStore((s) => s.filters);
  const isLoading = useTaskStore((s) => s.isLoading);
  const updateTask = useUpdateTask();

  const filteredTasks = useMemo(() => useTaskStore.getState().filteredTasks(), [tasks, filters]);

  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } })
  );

  const sourceColumnId = activeTask ? getColumnId(activeTask.completed) : null;

  const getColumnTasks = (colId: "todo" | "completed") =>
    filteredTasks.filter((t) => (colId === "completed" ? t.completed : !t.completed));

  const moveTask = (taskId: number, completed: boolean) => {
    const task = useTaskStore.getState().tasks.find((t) => t.id === taskId);
    if (!task || task.completed === completed) return;
    updateTask.mutate({ id: taskId, task, updates: { completed } });
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    const task = useTaskStore.getState().tasks.find((t) => t.id === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const draggedTask = useTaskStore.getState().tasks.find((t) => t.id === active.id);
    setActiveTask(null);

    if (!over || !draggedTask) return;

    const storeTasks = useTaskStore.getState().tasks;
    const overIsColumn = COLUMNS.some((c) => c.id === over.id);
    const overTask = storeTasks.find((t) => t.id === over.id);

    let targetCompleted: boolean | null = null;
    if (overIsColumn) {
      targetCompleted = over.id === "completed";
    } else if (overTask) {
      targetCompleted = overTask.completed;
    }

    if (targetCompleted === null || draggedTask.completed === targetCompleted) {
      if (overIsColumn || overTask) {
        toast.message("Reorder not supported", {
          description: "Drag the card to the other column to change its status.",
        });
      }
      return;
    }

    moveTask(draggedTask.id, targetCompleted);
    const col = COLUMNS.find((c) => c.id === (targetCompleted ? "completed" : "todo"));
    toast.success(`Moved to "${col?.title}"`);
  };

  const handleEdit = async (id: number, title: string) => {
    const task = useTaskStore.getState().tasks.find((t) => t.id === id);
    if (!task) return;

    try {
      await updateTask.mutateAsync({ id, task, updates: { title } });
      toast.success("Task updated");
    } catch {
      toast.error("Failed to update task");
    }
  };

  const combinedLoading = isLoading || usersLoading;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
        {COLUMNS.map((col) => (
          <Column
            key={col.id}
            {...col}
            tasks={getColumnTasks(col.id)}
            users={users}
            isLoading={combinedLoading}
            isDropTarget={sourceColumnId !== null && sourceColumnId !== col.id}
            isDragSource={sourceColumnId === col.id}
            onDelete={onDeleteTask}
            onEdit={handleEdit}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={{ duration: 200, easing: "ease" }}>
        {activeTask && (
          <TaskCard
            task={activeTask}
            user={users.find((u) => u.id === activeTask.userId)}
            isDragging
            onDelete={() => {}}
            onEdit={() => {}}
          />
        )}
      </DragOverlay>
    </DndContext>
  );
}
