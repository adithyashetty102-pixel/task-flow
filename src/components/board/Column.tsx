"use client";

import { useDroppable } from "@dnd-kit/core";
import { ArrowRight } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { DraggableTaskCard } from "./DraggableTaskCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Task, User } from "@/types";
import { cn } from "@/lib/utils";

interface ColumnProps {
  id: "todo" | "completed";
  title: string;
  color: string;
  dotColor: string;
  tasks: Task[];
  users: User[];
  isLoading?: boolean;
  isDropTarget?: boolean;
  isDragSource?: boolean;
  onDelete: (id: number) => void;
  onEdit: (id: number, title: string) => void;
}

export function Column({
  id,
  title,
  color,
  dotColor,
  tasks,
  users,
  isLoading,
  isDropTarget,
  isDragSource,
  onDelete,
  onEdit,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  const dropLabel =
    id === "completed" ? "Drop here to mark as completed" : "Drop here to mark as todo";

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border bg-muted/40 transition-all duration-200",
        isDropTarget && "border-dashed border-primary/40",
        isDropTarget && isOver && "bg-primary/10 border-primary border-solid shadow-md scale-[1.01]",
        isDragSource && "opacity-60 border-border",
        !isDropTarget && !isDragSource && "border-border"
      )}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className={cn("h-2.5 w-2.5 rounded-full", dotColor)} />
          <h3 className="font-semibold text-sm">{title}</h3>
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", color)}>
          {tasks.length}
        </span>
      </div>

      {isDropTarget && (
        <div
          className={cn(
            "mx-3 mt-3 rounded-lg border border-dashed px-3 py-2 text-center text-xs transition-colors",
            isOver
              ? "border-primary bg-primary/10 text-primary font-medium"
              : "border-muted-foreground/30 text-muted-foreground"
          )}
        >
          {dropLabel}
        </div>
      )}

      {isDragSource && (
        <div className="mx-3 mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          <span>Drag to the other column</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </div>
      )}

      <div ref={setNodeRef} className="p-3 flex flex-col gap-2.5">
        {isLoading ? (
          <>
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
          </>
        ) : (
          <AnimatePresence>
            {tasks.map((task) => (
              <DraggableTaskCard
                key={task.id}
                task={task}
                user={users.find((u) => u.id === task.userId)}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            ))}
          </AnimatePresence>
        )}

        {!isLoading && tasks.length === 0 && !isDropTarget && (
          <div className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-6 text-center">
            <p className="text-xs text-muted-foreground">
              No {id === "todo" ? "todo" : "completed"} tasks on this page
            </p>
            <p className="mt-1 text-[10px] text-muted-foreground/70">
              Other pages may have more — columns split each page of 20 tasks by status
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
