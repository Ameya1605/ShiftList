import { z } from 'zod';

export const TASK_TITLE_MAX_LENGTH = 80;
export const TASK_DESCRIPTION_MAX_LENGTH = 500;

export const taskPrioritySchema = z.enum(['low', 'medium', 'high']);

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(
      TASK_TITLE_MAX_LENGTH,
      `Title must be ${TASK_TITLE_MAX_LENGTH} characters or fewer.`,
    ),
  description: z
    .string()
    .trim()
    .max(
      TASK_DESCRIPTION_MAX_LENGTH,
      `Description must be ${TASK_DESCRIPTION_MAX_LENGTH} characters or fewer.`,
    ),
  dueDate: z.date({
    error: 'Due date is required.',
  }),
  priority: taskPrioritySchema,
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;
