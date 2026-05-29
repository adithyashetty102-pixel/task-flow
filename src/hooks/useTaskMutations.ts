import { useMutation } from "@tanstack/react-query";
import { createTodo, updateTodo, deleteTodo } from "@/services/api";
import type { Task } from "@/types";
import type { TaskFormValues } from "@/schemas/task.schema";
import { useTaskStore } from "@/stores/task.store";

type UpdateVariables = {
  id: number;
  task: Task;
  updates: Partial<Pick<Task, "title" | "completed">>;
};

export function useCreateTask() {
  return useMutation({
    mutationFn: (values: TaskFormValues) => createTodo(values),
    onMutate: (values) => {
      const previous = useTaskStore.getState().tasks;
      const tempId = -Date.now();
      const optimisticTask: Task = {
        id: tempId,
        userId: values.userId,
        title: values.title,
        completed: false,
      };
      useTaskStore.setState((s) => ({ tasks: [optimisticTask, ...s.tasks] }));
      return { previous, tempId };
    },
    onSuccess: (createdTask, _values, context) => {
      if (!context) return;
      useTaskStore.setState((s) => ({
        tasks: s.tasks.map((t) => (t.id === context.tempId ? createdTask : t)),
      }));
    },
    onError: (_error, _values, context) => {
      if (context?.previous) {
        useTaskStore.setState({ tasks: context.previous });
      }
    },
  });
}

export function useUpdateTask() {
  return useMutation({
    mutationFn: ({ id, task, updates }: UpdateVariables) =>
      updateTodo(id, {
        userId: task.userId,
        title: updates.title ?? task.title,
        completed: updates.completed ?? task.completed,
      }),
    onMutate: ({ id, updates }) => {
      const previous = useTaskStore.getState().tasks;
      useTaskStore.setState((s) => ({
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      }));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        useTaskStore.setState({ tasks: context.previous });
      }
    },
  });
}

export function useDeleteTask() {
  return useMutation({
    mutationFn: (id: number) => deleteTodo(id),
    onMutate: (id) => {
      const previous = useTaskStore.getState().tasks;
      useTaskStore.setState((s) => ({
        tasks: s.tasks.filter((t) => t.id !== id),
      }));
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) {
        useTaskStore.setState({ tasks: context.previous });
      }
    },
  });
}
