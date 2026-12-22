import { taskUseCases } from '@/core/di/container';
import { createTaskStore } from './createTaskStore';

export type { TaskState, TaskUseCases } from './createTaskStore';
export const useTaskStore = createTaskStore(taskUseCases);
