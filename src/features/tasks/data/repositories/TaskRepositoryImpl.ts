import { createFailure, Failure } from '@/core/errors/failure';
import { mapFirestoreError } from '@/core/errors/firebaseErrorMapper';
import { err, ok, Result } from '@/core/errors/result';
import {
  CreateTaskInput,
  Task,
  UpdateTaskInput,
} from '@/features/tasks/domain/entities/Task';
import { TaskRepository } from '@/features/tasks/domain/repositories/TaskRepository';
import { AsyncStorageTaskDataSource } from '../datasources/AsyncStorageTaskDataSource';
import { FirestoreTaskDataSource } from '../datasources/FirestoreTaskDataSource';

export class TaskRepositoryImpl implements TaskRepository {
  constructor(
    private readonly remote: FirestoreTaskDataSource,
    private readonly local: AsyncStorageTaskDataSource,
  ) {}

  async loadCachedTasks(uid: string): Promise<Result<Task[]>> {
    try {
      const tasks = await this.local.loadTasks(uid);
      return ok(tasks);
    } catch {
      return err(createFailure('storage', 'Could not read saved tasks on this device.'));
    }
  }

  async saveCachedTasks(uid: string, tasks: readonly Task[]): Promise<void> {
    try {
      await this.local.saveTasks(uid, tasks);
    } catch {
      // Cache writes are best-effort; Firestore remains the source of truth.
    }
  }

  watchTasks(
    uid: string,
    onData: (tasks: Task[]) => void,
    onError: (failure: Failure) => void,
  ): () => void {
    return this.remote.watchTasks(uid, onData, (error) => {
      onError(
        mapFirestoreError(
          error,
          'Could not sync tasks. Showing saved tasks on this device.',
        ),
      );
    });
  }

  async createTask(uid: string, input: CreateTaskInput): Promise<Result<Task>> {
    try {
      const created = await this.remote.createTask(uid, input);
      return ok(created);
    } catch (error) {
      return err(mapFirestoreError(error, 'Could not save this task. Try again.'));
    }
  }

  async updateTask(uid: string, input: UpdateTaskInput): Promise<Result<Task>> {
    try {
      const updated = await this.remote.updateTask(uid, input);
      return ok(updated);
    } catch (error) {
      return err(mapFirestoreError(error, 'Could not update this task. Try again.'));
    }
  }

  async deleteTask(uid: string, taskId: string): Promise<Result<void>> {
    try {
      await this.remote.deleteTask(uid, taskId);
      return ok(undefined);
    } catch (error) {
      return err(mapFirestoreError(error, 'Could not delete this task. Try again.'));
    }
  }

  async restoreTask(uid: string, task: Task): Promise<Result<void>> {
    try {
      await this.remote.restoreTask(uid, task);
      return ok(undefined);
    } catch (error) {
      return err(mapFirestoreError(error, 'Could not restore this task. Try again.'));
    }
  }

  async toggleTaskCompletion(
    uid: string,
    taskId: string,
    completed: boolean,
  ): Promise<Result<void>> {
    try {
      await this.remote.toggleTaskCompletion(uid, taskId, completed);
      return ok(undefined);
    } catch (error) {
      return err(mapFirestoreError(error, 'Could not update task status. Try again.'));
    }
  }
}
