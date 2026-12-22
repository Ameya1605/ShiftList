import { createFailure, Failure } from '@/core/errors/failure';
import { err, ok, Result } from '@/core/errors/result';
import { CreateTaskInput, Task, UpdateTaskInput } from '../../entities/Task';
import { TaskRepository } from '../../repositories/TaskRepository';
import { CreateTask } from '../CreateTask';
import { DeleteTask, RestoreTask } from '../DeleteTask';
import { ToggleTaskCompletion } from '../ToggleTaskCompletion';
import { UpdateTask } from '../UpdateTask';
import { LoadCachedTasks, SaveCachedTasks, WatchTasks } from '../WatchTasks';

function createFakeTask(id: string): Task {
  const date = new Date(2026, 11, 22);
  return {
    id,
    title: 'Drop off courier parcel',
    description: 'Reception desk before 5pm',
    dueDate: date,
    priority: 'high',
    completed: false,
    createdAt: date,
    updatedAt: date,
  };
}

class FakeTaskRepository implements TaskRepository {
  public lastCreatedInput: CreateTaskInput | null = null;
  public lastUpdatedInput: UpdateTaskInput | null = null;
  public toggledArgs: { uid: string; taskId: string; completed: boolean } | null = null;
  public deletedId: string | null = null;
  public restoredTask: Task | null = null;
  public cached: Task[] = [];
  public nextFailure: Failure | null = null;

  async loadCachedTasks(): Promise<Result<Task[]>> {
    if (this.nextFailure) return err(this.nextFailure);
    return ok(this.cached);
  }

  async saveCachedTasks(_uid: string, tasks: readonly Task[]): Promise<void> {
    this.cached = [...tasks];
  }

  watchTasks(
    _uid: string,
    onData: (tasks: Task[]) => void,
    _onError: (failure: Failure) => void,
  ): () => void {
    onData(this.cached);
    return () => undefined;
  }

  async createTask(_uid: string, input: CreateTaskInput): Promise<Result<Task>> {
    this.lastCreatedInput = input;
    if (this.nextFailure) return err(this.nextFailure);
    return ok({
      ...createFakeTask('new-1'),
      ...input,
    });
  }

  async updateTask(_uid: string, input: UpdateTaskInput): Promise<Result<Task>> {
    this.lastUpdatedInput = input;
    if (this.nextFailure) return err(this.nextFailure);
    return ok({
      ...createFakeTask(input.id),
      ...input,
    });
  }

  async deleteTask(_uid: string, taskId: string): Promise<Result<void>> {
    this.deletedId = taskId;
    if (this.nextFailure) return err(this.nextFailure);
    return ok(undefined);
  }

  async restoreTask(_uid: string, task: Task): Promise<Result<void>> {
    this.restoredTask = task;
    if (this.nextFailure) return err(this.nextFailure);
    return ok(undefined);
  }

  async toggleTaskCompletion(
    uid: string,
    taskId: string,
    completed: boolean,
  ): Promise<Result<void>> {
    this.toggledArgs = { uid, taskId, completed };
    if (this.nextFailure) return err(this.nextFailure);
    return ok(undefined);
  }
}

describe('task use cases', () => {
  it('CreateTask trims title and description before saving', async () => {
    const repo = new FakeTaskRepository();
    const useCase = new CreateTask(repo);
    const dueDate = new Date(2026, 11, 23);

    const result = await useCase.execute('uid-1', {
      title: '  Pick up dry cleaning  ',
      description: '  Receipt in glovebox  ',
      dueDate,
      priority: 'medium',
    });

    expect(result.ok).toBe(true);
    expect(repo.lastCreatedInput).toEqual({
      title: 'Pick up dry cleaning',
      description: 'Receipt in glovebox',
      dueDate,
      priority: 'medium',
    });
  });

  it('UpdateTask trims title and description and forwards failure', async () => {
    const repo = new FakeTaskRepository();
    repo.nextFailure = createFailure('network', 'Connection lost.');
    const useCase = new UpdateTask(repo);

    const result = await useCase.execute('uid-1', {
      id: 't-1',
      title: '  Updated shift  ',
      description: '  Gate code 4421  ',
      dueDate: new Date(2026, 11, 24),
      priority: 'low',
    });

    expect(result.ok).toBe(false);
    expect(repo.lastUpdatedInput?.title).toBe('Updated shift');
    expect(repo.lastUpdatedInput?.description).toBe('Gate code 4421');
  });

  it('ToggleTaskCompletion forwards uid, taskId, and completed state', async () => {
    const repo = new FakeTaskRepository();
    const useCase = new ToggleTaskCompletion(repo);

    const result = await useCase.execute('uid-1', 'task-7', true);
    expect(result.ok).toBe(true);
    expect(repo.toggledArgs).toEqual({ uid: 'uid-1', taskId: 'task-7', completed: true });
  });

  it('DeleteTask and RestoreTask delegate to repository', async () => {
    const repo = new FakeTaskRepository();
    const deleteUseCase = new DeleteTask(repo);
    const restoreUseCase = new RestoreTask(repo);
    const task = createFakeTask('task-9');

    await deleteUseCase.execute('uid-1', 'task-9');
    expect(repo.deletedId).toBe('task-9');

    await restoreUseCase.execute('uid-1', task);
    expect(repo.restoredTask).toEqual(task);
  });

  it('LoadCachedTasks, SaveCachedTasks, and WatchTasks read and stream tasks', async () => {
    const repo = new FakeTaskRepository();
    const task = createFakeTask('task-1');
    const saveUseCase = new SaveCachedTasks(repo);
    const loadUseCase = new LoadCachedTasks(repo);
    const watchUseCase = new WatchTasks(repo);

    await saveUseCase.execute('uid-1', [task]);
    const loaded = await loadUseCase.execute('uid-1');
    expect(loaded).toEqual(ok([task]));

    const received: Task[][] = [];
    const unsubscribe = watchUseCase.execute(
      'uid-1',
      (tasks) => received.push(tasks),
      () => undefined,
    );
    expect(received).toEqual([[task]]);
    unsubscribe();
  });
});
