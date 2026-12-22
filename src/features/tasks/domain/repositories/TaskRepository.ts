import { Failure } from '@/core/errors/failure';
import { Result } from '@/core/errors/result';
import { CreateTaskInput, Task, UpdateTaskInput } from '../entities/Task';

export interface TaskRepository {
  loadCachedTasks(uid: string): Promise<Result<Task[]>>;
  saveCachedTasks(uid: string, tasks: readonly Task[]): Promise<void>;
  watchTasks(
    uid: string,
    onData: (tasks: Task[]) => void,
    onError: (failure: Failure) => void,
  ): () => void;
  createTask(uid: string, input: CreateTaskInput): Promise<Result<Task>>;
  updateTask(uid: string, input: UpdateTaskInput): Promise<Result<Task>>;
  deleteTask(uid: string, taskId: string): Promise<Result<void>>;
  restoreTask(uid: string, task: Task): Promise<Result<void>>;
  toggleTaskCompletion(
    uid: string,
    taskId: string,
    completed: boolean,
  ): Promise<Result<void>>;
}
