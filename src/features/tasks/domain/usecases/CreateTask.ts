import { Result } from '@/core/errors/result';
import { CreateTaskInput, Task } from '../entities/Task';
import { TaskRepository } from '../repositories/TaskRepository';

export class CreateTask {
  constructor(private readonly repository: TaskRepository) {}

  execute(uid: string, input: CreateTaskInput): Promise<Result<Task>> {
    return this.repository.createTask(uid, {
      ...input,
      title: input.title.trim(),
      description: input.description.trim(),
    });
  }
}
