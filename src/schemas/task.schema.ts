import { z } from "zod";

export const taskSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be under 100 characters"),
  userId: z.number().int().positive("Please select a user"),
});

export type TaskFormValues = {
  title: string;
  userId: number;
};
