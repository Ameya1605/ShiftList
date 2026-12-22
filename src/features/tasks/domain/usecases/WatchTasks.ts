import { Failure } from '@/core/errors/failure';
import { Result } from '@/core/errors/result';
import { Task } from '../entities/Task';
import { TaskRepository } from '../repositories/TaskRepository';

export class WatchTasks {
  constructor(private readonly repository: TaskRepository) {}

  execute(
    uid: string,
    onData: (tasks: Task[]) => void,
    onError: (failure: Failure) => void,
  ): () => void {
    return this.repository.watchTasks(uid, onData, onError);
  }
}

export class LoadCachedTasks {
  constructor(private readonly repository: TaskRepository) {}

  execute(uid: string): Promise<Result<Task[]>> {
    return this.repository.loadCachedTasks(uid);
  }
}

export class SaveCachedTasks {
  constructor(private readonly repository: TaskRepository) {}

  execute(uid: string, tasks: readonly Task[]): Promise<void> {
    return this.repository.saveCachedTasks(uid, tasks);
  }
}
