import { Result } from '@/core/errors/result';
import { Task, UpdateTaskInput } from '../entities/Task';
import { TaskRepository } from '../repositories/TaskRepository';

export class UpdateTask {
  constructor(private readonly repository: TaskRepository) {}

  execute(uid: string, input: UpdateTaskInput): Promise<Result<Task>> {
    return this.repository.updateTask(uid, {
      ...input,
      title: input.title.trim(),
      description: input.description.trim(),
    });
  }
}
