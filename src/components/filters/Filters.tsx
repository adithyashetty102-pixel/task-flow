"use client";

import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTaskStore } from "@/stores/task.store";
import { useUsers } from "@/hooks/useUsers";
import { Badge } from "@/components/ui/badge";

export function Filters() {
  const { data: users = [] } = useUsers();
  const { filters, setCompletedFilter, setUserFilter, resetFilters } = useTaskStore();

  const hasActiveFilters = filters.completed !== "all" || filters.userId !== null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Filter className="h-4 w-4" />
        <span className="text-sm font-medium">Filter:</span>
      </div>

      {/* Status filter */}
      <Select
        value={filters.completed}
        onValueChange={(v) => setCompletedFilter(v as typeof filters.completed)}
      >
        <SelectTrigger className="h-8 w-36 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="todo">Todo</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>

      {/* User filter */}
      <Select
        value={filters.userId ? String(filters.userId) : "all"}
        onValueChange={(v) => setUserFilter(v === "all" ? null : Number(v))}
      >
        <SelectTrigger className="h-8 w-36 text-xs">
          <SelectValue placeholder="All Members" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Members</SelectItem>
          {users.map((u) => (
            <SelectItem key={u.id} value={String(u.id)}>
              {u.name.split(" ")[0]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Clear filters */}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 gap-1 text-xs">
          <X className="h-3.5 w-3.5" />
          Clear
        </Button>
      )}

      {hasActiveFilters && (
        <Badge variant="secondary" className="text-xs">
          Filtered
        </Badge>
      )}
    </div>
  );
}
