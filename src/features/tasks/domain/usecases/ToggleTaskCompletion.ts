import { Result } from '@/core/errors/result';
import { TaskRepository } from '../repositories/TaskRepository';

export class ToggleTaskCompletion {
  constructor(private readonly repository: TaskRepository) {}

  execute(uid: string, taskId: string, completed: boolean): Promise<Result<void>> {
    return this.repository.toggleTaskCompletion(uid, taskId, completed);
  }
}
