export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  avatar?: string;
}

export interface Task {
  id: number;
  userId: number;
  title: string;
  completed: boolean;
}

export interface StatsData {
  total: number;
  completed: number;
  todo: number;
  completionRate: number;
}

export interface FilterState {
  search: string;
  completed: "all" | "todo" | "completed";
  userId: number | null;
}
