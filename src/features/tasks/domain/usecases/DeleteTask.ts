import { Result } from '@/core/errors/result';
import { Task } from '../entities/Task';
import { TaskRepository } from '../repositories/TaskRepository';

export class DeleteTask {
  constructor(private readonly repository: TaskRepository) {}

  execute(uid: string, taskId: string): Promise<Result<void>> {
    return this.repository.deleteTask(uid, taskId);
  }
}

export class RestoreTask {
  constructor(private readonly repository: TaskRepository) {}

  execute(uid: string, task: Task): Promise<Result<void>> {
    return this.repository.restoreTask(uid, task);
  }
}
