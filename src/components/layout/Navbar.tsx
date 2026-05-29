"use client";

import { useTheme } from "next-themes";
import { Sun, Moon, Plus, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTaskStore } from "@/stores/task.store";
import { debounce } from "@/lib/utils";
import { useCallback, useEffect, useState } from "react";

interface NavbarProps {
  onCreateTask: () => void;
}

export function Navbar({ onCreateTask }: NavbarProps) {
  const { theme, setTheme } = useTheme();
  const setSearch = useTaskStore((s) => s.setSearch);
  const search = useTaskStore((s) => s.filters.search);
  const [localSearch, setLocalSearch] = useState(search);

  const debouncedSearch = useCallback(
    debounce((val: unknown) => setSearch(val as string), 300),
    [setSearch]
  );

  useEffect(() => {
    debouncedSearch(localSearch);
  }, [localSearch, debouncedSearch]);

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-4 px-4 sm:px-6">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="hidden font-bold text-lg sm:block">TaskFlow</span>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Search tasks..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="h-8 text-sm"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* Dark mode toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          {/* Add Task */}
          <Button size="sm" onClick={onCreateTask} className="gap-1.5">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Task</span>
          </Button>
        </div>
      </div>
    </nav>
  );
}
