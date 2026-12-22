import { createFailure, Failure } from '@/core/errors/failure';
import { err, ok, Result } from '@/core/errors/result';
import {
  CreateTaskInput,
  Task,
  UpdateTaskInput,
} from '@/features/tasks/domain/entities/Task';
import { TaskRepository } from '@/features/tasks/domain/repositories/TaskRepository';
import { CreateTask } from '@/features/tasks/domain/usecases/CreateTask';
import { DeleteTask, RestoreTask } from '@/features/tasks/domain/usecases/DeleteTask';
import { ToggleTaskCompletion } from '@/features/tasks/domain/usecases/ToggleTaskCompletion';
import { UpdateTask } from '@/features/tasks/domain/usecases/UpdateTask';
import {
  LoadCachedTasks,
  SaveCachedTasks,
  WatchTasks,
} from '@/features/tasks/domain/usecases/WatchTasks';
import { createTaskStore } from '../createTaskStore';

class MemoryTaskRepository implements TaskRepository {
  public cached: Task[] = [];
  public toggleResult: Result<void> = ok(undefined);
  public deleteResult: Result<void> = ok(undefined);
  public restoreResult: Result<void> = ok(undefined);
  private dataListener: ((tasks: Task[]) => void) | null = null;
  private errorListener: ((failure: Failure) => void) | null = null;

  async loadCachedTasks(): Promise<Result<Task[]>> {
    return ok(this.cached);
  }

  async saveCachedTasks(_uid: string, tasks: readonly Task[]): Promise<void> {
    this.cached = [...tasks];
  }

  watchTasks(
    _uid: string,
    onData: (tasks: Task[]) => void,
    onError: (failure: Failure) => void,
  ): () => void {
    this.dataListener = onData;
    this.errorListener = onError;
    return () => {
      this.dataListener = null;
      this.errorListener = null;
    };
  }

  emitSnapshot(tasks: Task[]) {
    this.dataListener?.(tasks);
  }

  emitError(failure: Failure) {
    this.errorListener?.(failure);
  }

  async createTask(_uid: string, input: CreateTaskInput): Promise<Result<Task>> {
    const now = new Date();
    return ok({
      id: 'created-1',
      ...input,
      completed: false,
      createdAt: now,
      updatedAt: now,
    });
  }

  async updateTask(_uid: string, input: UpdateTaskInput): Promise<Result<Task>> {
    const now = new Date();
    return ok({
      ...input,
      completed: false,
      createdAt: now,
      updatedAt: now,
    });
  }

  async deleteTask(): Promise<Result<void>> {
    return this.deleteResult;
  }

  async restoreTask(): Promise<Result<void>> {
    return this.restoreResult;
  }

  async toggleTaskCompletion(): Promise<Result<void>> {
    return this.toggleResult;
  }
}

function makeStore(repo: MemoryTaskRepository) {
  return createTaskStore({
    loadCachedTasks: new LoadCachedTasks(repo),
    saveCachedTasks: new SaveCachedTasks(repo),
    watchTasks: new WatchTasks(repo),
    createTask: new CreateTask(repo),
    updateTask: new UpdateTask(repo),
    deleteTask: new DeleteTask(repo),
    restoreTask: new RestoreTask(repo),
    toggleTaskCompletion: new ToggleTaskCompletion(repo),
  });
}

function sampleTask(id: string): Task {
  const date = new Date(2026, 11, 22);
  return {
    id,
    title: 'Drop off return parcel',
    description: 'Locker 4B',
    dueDate: date,
    priority: 'high',
    completed: false,
    createdAt: date,
    updatedAt: date,
  };
}

describe('useTaskStore optimistic updates and cache hydration', () => {
  it('hydrates from cache first and updates when snapshot arrives', async () => {
    const repo = new MemoryTaskRepository();
    const cachedTask = sampleTask('cached-1');
    repo.cached = [cachedTask];
    const store = makeStore(repo);

    const unsubscribe = store.getState().subscribeForUser('uid-1');
    await Promise.resolve();

    expect(store.getState().tasks).toEqual([cachedTask]);
    expect(store.getState().isInitialLoading).toBe(false);

    const remoteTask = sampleTask('remote-1');
    repo.emitSnapshot([remoteTask]);
    expect(store.getState().tasks).toEqual([remoteTask]);
    unsubscribe();
  });

  it('rolls back optimistic toggle when Firestore write fails', async () => {
    const repo = new MemoryTaskRepository();
    const task = sampleTask('t-1');
    const store = makeStore(repo);

    store.getState().subscribeForUser('uid-1');
    repo.emitSnapshot([task]);
    repo.toggleResult = err(createFailure('network', 'Connection lost.'));

    await store.getState().toggleTask('t-1');

    expect(store.getState().tasks[0]?.completed).toBe(false);
    expect(store.getState().mutationError).toBe('Connection lost.');
  });

  it('supports optimistic delete with undo and rollback on failure', async () => {
    const repo = new MemoryTaskRepository();
    const task = sampleTask('t-2');
    const store = makeStore(repo);

    store.getState().subscribeForUser('uid-1');
    repo.emitSnapshot([task]);

    await store.getState().deleteTask('t-2');
    expect(store.getState().tasks).toHaveLength(0);
    expect(store.getState().lastDeletedTask?.id).toBe('t-2');

    await store.getState().undoDelete();
    expect(store.getState().tasks).toHaveLength(1);
    expect(store.getState().lastDeletedTask).toBeNull();

    repo.deleteResult = err(createFailure('network', 'Could not delete.'));
    await store.getState().deleteTask('t-2');
    expect(store.getState().tasks).toHaveLength(1);
    expect(store.getState().lastDeletedTask).toBeNull();
    expect(store.getState().mutationError).toBe('Could not delete.');
  });

  it('surfaces offlineNote without clearing cached tasks when listener errors', async () => {
    const repo = new MemoryTaskRepository();
    const task = sampleTask('t-3');
    repo.cached = [task];
    const store = makeStore(repo);

    store.getState().subscribeForUser('uid-1');
    await Promise.resolve();
    repo.emitError(createFailure('network', 'Offline. Showing saved tasks.'));

    expect(store.getState().tasks).toEqual([task]);
    expect(store.getState().offlineNote).toBe('Offline. Showing saved tasks.');
    expect(store.getState().loadError).toBeNull();
  });
});
