import { create } from "zustand";
import type { Task, FilterState } from "@/types";
import { fetchTodos } from "@/services/api";

export const PAGE_LIMIT = 20;

interface TaskStore {
  tasks: Task[];
  filters: FilterState;
  isLoading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  total: number;

  loadPage: (page: number) => Promise<void>;

  setSearch: (search: string) => void;
  setCompletedFilter: (completed: FilterState["completed"]) => void;
  setUserFilter: (userId: number | null) => void;
  resetFilters: () => void;

  filteredTasks: () => Task[];
}

export const useTaskStore = create<TaskStore>()((set, get) => ({
  tasks: [],
  filters: { search: "", completed: "all", userId: null },
  isLoading: false,
  error: null,
  page: 1,
  totalPages: 1,
  total: 0,

  loadPage: async (page) => {
    set({ isLoading: true, error: null });
    try {
      const { tasks, total } = await fetchTodos(page, PAGE_LIMIT);
      set({
        tasks,
        page,
        total,
        totalPages: Math.ceil(total / PAGE_LIMIT),
        isLoading: false,
      });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  setSearch: (search) => set((s) => ({ filters: { ...s.filters, search } })),
  setCompletedFilter: (completed) => set((s) => ({ filters: { ...s.filters, completed } })),
  setUserFilter: (userId) => set((s) => ({ filters: { ...s.filters, userId } })),
  resetFilters: () => set({ filters: { search: "", completed: "all", userId: null } }),

  filteredTasks: () => {
    const { tasks, filters } = get();
    return tasks.filter((t) => {
      if (filters.completed === "todo" && t.completed) return false;
      if (filters.completed === "completed" && !t.completed) return false;
      if (filters.userId !== null && t.userId !== filters.userId) return false;
      if (filters.search && !t.title.toLowerCase().includes(filters.search.toLowerCase()))
        return false;
      return true;
    });
  },
}));
