"use client";

import { useDraggable } from "@dnd-kit/core";
import { TaskCard } from "@/components/task/TaskCard";
import type { Task, User } from "@/types";

interface DraggableTaskCardProps {
  task: Task;
  user?: User;
  onDelete: (id: number) => void;
  onEdit: (id: number, title: string) => void;
}

export function DraggableTaskCard({ task, user, onDelete, onEdit }: DraggableTaskCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  return (
    <div ref={setNodeRef} {...attributes} style={{ opacity: isDragging ? 0.4 : 1 }}>
      <TaskCard
        task={task}
        user={user}
        isDragging={isDragging}
        onDelete={onDelete}
        onEdit={onEdit}
        dragHandleRef={setActivatorNodeRef}
        dragHandleProps={listeners}
      />
    </div>
  );
}
