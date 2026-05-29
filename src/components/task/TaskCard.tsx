"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Trash2, GripVertical, Check } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { Task, User } from "@/types";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  user?: User;
  isDragging?: boolean;
  onDelete: (id: number) => void;
  onEdit: (id: number, title: string) => void;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
  dragHandleRef?: React.Ref<HTMLDivElement>;
}

export function TaskCard({
  task,
  user,
  isDragging,
  onDelete,
  onEdit,
  dragHandleProps,
  dragHandleRef,
}: TaskCardProps) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.title);
  const [showDelete, setShowDelete] = useState(false);

  const handleEditSubmit = () => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== task.title) {
      onEdit(task.id, trimmed);
    } else {
      setEditValue(task.title);
    }
    setEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: isDragging ? 0.5 : 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.15 }}
      onHoverStart={() => setShowDelete(true)}
      onHoverEnd={() => setShowDelete(false)}
      className={cn(
        "group relative rounded-lg border border-border bg-card p-3.5 shadow-sm",
        "hover:shadow-md hover:border-primary/30 transition-all duration-200",
        isDragging && "shadow-xl rotate-2 opacity-90 border-primary/50 scale-105"
      )}
    >
      {/* Drag handle */}
      <div
        ref={dragHandleRef}
        {...dragHandleProps}
        className="absolute left-1 top-0 bottom-0 flex w-8 items-center justify-center opacity-40 hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing touch-none"
        title="Drag to the other column to change status"
        aria-label="Drag to the other column to change status"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="h-4 w-4" />
      </div>

      <div className="pl-3">
        {/* Title */}
        {editing ? (
          <input
            autoFocus
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleEditSubmit();
              if (e.key === "Escape") {
                setEditValue(task.title);
                setEditing(false);
              }
            }}
            className="w-full bg-transparent text-sm font-medium outline-none border-b border-primary pb-0.5"
          />
        ) : (
          <p
            className={cn(
              "text-sm font-medium leading-snug cursor-pointer hover:text-primary transition-colors",
              task.completed && "line-through text-muted-foreground"
            )}
            onClick={() => setEditing(true)}
            onPointerDown={(e) => e.stopPropagation()}
            title="Click to edit"
          >
            {task.title}
          </p>
        )}

        {/* Footer */}
        <div className="mt-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {user && (
              <Avatar className="h-5 w-5">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="text-[9px]">
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}
            {user && (
              <span className="text-xs text-muted-foreground truncate max-w-[120px]">
                {user.name.split(" ")[0]}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground">#{task.id}</span>
            {task.completed && (
              <div className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500">
                <Check className="h-2.5 w-2.5 text-white" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: showDelete ? 1 : 0 }}
        className="absolute right-2 top-2"
      >
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </motion.div>
    </motion.div>
  );
}
