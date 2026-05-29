import type { User, Task } from "@/types";

const BASE = "https://jsonplaceholder.typicode.com";

export async function fetchUsers(): Promise<User[]> {
  const res = await fetch(`${BASE}/users`);
  if (!res.ok) throw new Error("Failed to fetch users");
  const data = await res.json();
  return data.map((u: User) => ({
    id: u.id,
    name: u.name,
    username: u.username,
    email: u.email,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`,
  }));
}

export async function fetchUser(id: number): Promise<User> {
  const res = await fetch(`${BASE}/users/${id}`);
  if (!res.ok) throw new Error("Failed to fetch user");
  const u = await res.json();
  return {
    id: u.id,
    name: u.name,
    username: u.username,
    email: u.email,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`,
  };
}

export async function fetchTodos(
  page: number,
  limit: number
): Promise<{ tasks: Task[]; total: number }> {
  const start = (page - 1) * limit;
  const res = await fetch(`${BASE}/todos?_start=${start}&_limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch todos");
  const total = Number(res.headers.get("X-Total-Count") ?? 200);
  const tasks: Task[] = await res.json();
  return { tasks, total };
}

export async function createTodo(data: { title: string; userId: number }): Promise<Task> {
  const res = await fetch(`${BASE}/todos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, completed: false }),
  });
  if (!res.ok) throw new Error("Failed to create todo");
  return res.json();
}

export async function updateTodo(id: number, data: Omit<Task, "id">): Promise<Task> {
  const res = await fetch(`${BASE}/todos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, ...data }),
  });
  if (!res.ok) throw new Error("Failed to update todo");
  return res.json();
}

export async function deleteTodo(id: number): Promise<void> {
  const res = await fetch(`${BASE}/todos/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete todo");
}
