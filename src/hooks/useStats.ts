import { useMemo } from "react";
import { useTaskStore } from "@/stores/task.store";
import type { StatsData } from "@/types";

export function useStats(): StatsData {
  const tasks = useTaskStore((s) => s.tasks);

  return useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const todo = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, todo, completionRate };
  }, [tasks]);
}
