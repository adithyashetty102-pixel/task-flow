"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { StatsCards } from "@/components/stats/StatsCards";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import { CreateTaskDialog } from "@/components/task/CreateTaskDialog";
import { DeleteTaskDialog } from "@/components/task/DeleteTaskDialog";
import { Filters } from "@/components/filters/Filters";
import { Pagination } from "@/components/ui/pagination";
import { useTaskStore, PAGE_LIMIT } from "@/stores/task.store";

export default function HomePage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState<number | null>(null);

  const loadPage = useTaskStore((s) => s.loadPage);
  const page = useTaskStore((s) => s.page);
  const totalPages = useTaskStore((s) => s.totalPages);
  const total = useTaskStore((s) => s.total);
  const tasks = useTaskStore((s) => s.tasks);
  const isLoading = useTaskStore((s) => s.isLoading);

  const { todoOnPage, completedOnPage, rangeStart, rangeEnd } = useMemo(() => {
    const todoOnPage = tasks.filter((t) => !t.completed).length;
    const completedOnPage = tasks.filter((t) => t.completed).length;
    const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1;
    const rangeEnd = Math.min(page * PAGE_LIMIT, total);
    return { todoOnPage, completedOnPage, rangeStart, rangeEnd };
  }, [tasks, page, total]);

  useEffect(() => {
    loadPage(1);
  }, [loadPage]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar onCreateTask={() => setCreateOpen(true)} />

      <main className="flex-1 mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6 space-y-6">
        <motion.section
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <p className="mb-2 text-xs text-muted-foreground">Stats for the current page</p>
          <StatsCards />
        </motion.section>

        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="space-y-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold">Board</h2>
              <p className="text-sm text-muted-foreground">
                {total > 0 ? (
                  <>
                    Tasks {rangeStart}–{rangeEnd} of {total} · {todoOnPage} todo,{" "}
                    {completedOnPage} completed on this page
                  </>
                ) : (
                  "Loading tasks…"
                )}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground/80">
                Each page loads {PAGE_LIMIT} tasks split between both columns — use pages to
                browse all tasks
              </p>
            </div>
            <Filters />
          </div>

          <KanbanBoard onDeleteTask={(id) => setDeleteTaskId(id)} />

          <div className="flex flex-col items-center gap-2 pt-2">
            {total > 0 && (
              <p className="text-xs text-muted-foreground text-center">
                Page {page} of {totalPages} · {todoOnPage} in Todo · {completedOnPage} in
                Completed
              </p>
            )}
            <Pagination
              page={page}
              totalPages={totalPages}
              isLoading={isLoading}
              onPageChange={loadPage}
            />
          </div>
        </motion.section>
      </main>

      <CreateTaskDialog open={createOpen} onOpenChange={setCreateOpen} />
      <DeleteTaskDialog taskId={deleteTaskId} onClose={() => setDeleteTaskId(null)} />
    </div>
  );
}
