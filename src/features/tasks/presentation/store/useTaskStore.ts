import { create } from 'zustand';
import { Result, err } from '@/core/errors/result';
import { createFailure } from '@/core/errors/failure';
import { taskUseCases } from '@/core/di/container';
import {
  CreateTaskInput,
  Task,
  TaskFilter,
  TaskPriorityFilter,
  TaskStatusFilter,
  UpdateTaskInput,
} from '@/features/tasks/domain/entities/Task';
import { DEFAULT_TASK_FILTER } from '@/features/tasks/domain/services/taskFilterSort';
import { CreateTask } from '@/features/tasks/domain/usecases/CreateTask';
import { DeleteTask, RestoreTask } from '@/features/tasks/domain/usecases/DeleteTask';
import { ToggleTaskCompletion } from '@/features/tasks/domain/usecases/ToggleTaskCompletion';
import { UpdateTask } from '@/features/tasks/domain/usecases/UpdateTask';
import {
  LoadCachedTasks,
  SaveCachedTasks,
  WatchTasks,
} from '@/features/tasks/domain/usecases/WatchTasks';

export interface TaskUseCases {
  readonly loadCachedTasks: LoadCachedTasks;
  readonly saveCachedTasks: SaveCachedTasks;
  readonly watchTasks: WatchTasks;
  readonly createTask: CreateTask;
  readonly updateTask: UpdateTask;
  readonly deleteTask: DeleteTask;
  readonly restoreTask: RestoreTask;
  readonly toggleTaskCompletion: ToggleTaskCompletion;
}

export interface TaskState {
  readonly activeUid: string | null;
  readonly tasks: readonly Task[];
  readonly filter: TaskFilter;
  readonly isInitialLoading: boolean;
  readonly loadError: string | null;
  readonly offlineNote: string | null;
  readonly mutationError: string | null;
  readonly lastDeletedTask: Task | null;
  subscribeForUser: (uid: string) => () => void;
  retrySync: () => void;
  setStatusFilter: (status: TaskStatusFilter) => void;
  setPriorityFilter: (priority: TaskPriorityFilter) => void;
  clearFilters: () => void;
  createTask: (input: CreateTaskInput) => Promise<Result<Task>>;
  updateTask: (input: UpdateTaskInput) => Promise<Result<Task>>;
  toggleTask: (taskId: string) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  undoDelete: () => Promise<void>;
  dismissDeletedSnackbar: () => void;
  clearMutationError: () => void;
  resetForSignOut: () => void;
}

export function createTaskStore(useCases: TaskUseCases) {
  let activeUnsubscribe: (() => void) | null = null;

  const startSubscription = (
    uid: string,
    set: (partial: Partial<TaskState>) => void,
    get: () => TaskState,
  ) => {
    if (activeUnsubscribe) {
      activeUnsubscribe();
      activeUnsubscribe = null;
    }

    let hasRemoteSnapshot = false;

    set({
      activeUid: uid,
      isInitialLoading: get().tasks.length === 0,
      loadError: null,
      offlineNote: null,
    });

    void useCases.loadCachedTasks.execute(uid).then((cacheResult) => {
      if (get().activeUid !== uid || hasRemoteSnapshot) {
        return;
      }
      if (cacheResult.ok && cacheResult.value.length > 0) {
        set({
          tasks: cacheResult.value,
          isInitialLoading: false,
        });
      }
    });

    const unsubscribe = useCases.watchTasks.execute(
      uid,
      (remoteTasks) => {
        if (get().activeUid !== uid) {
          return;
        }
        hasRemoteSnapshot = true;
        set({
          tasks: remoteTasks,
          isInitialLoading: false,
          loadError: null,
          offlineNote: null,
        });
        void useCases.saveCachedTasks.execute(uid, remoteTasks);
      },
      (failure) => {
        if (get().activeUid !== uid) {
          return;
        }
        const hasTasks = get().tasks.length > 0;
        set({
          isInitialLoading: false,
          offlineNote: failure.message,
          loadError: hasTasks ? null : failure.message,
        });
      },
    );

    activeUnsubscribe = unsubscribe;
    return () => {
      if (activeUnsubscribe === unsubscribe) {
        activeUnsubscribe = null;
      }
      unsubscribe();
    };
  };

  return create<TaskState>((set, get) => ({
    activeUid: null,
    tasks: [],
    filter: DEFAULT_TASK_FILTER,
    isInitialLoading: false,
    loadError: null,
    offlineNote: null,
    mutationError: null,
    lastDeletedTask: null,

    subscribeForUser: (uid) => startSubscription(uid, set, get),

    retrySync: () => {
      const uid = get().activeUid;
      if (!uid) {
        return;
      }
      startSubscription(uid, set, get);
    },

    setStatusFilter: (status) => {
      set({ filter: { ...get().filter, status } });
    },

    setPriorityFilter: (priority) => {
      set({ filter: { ...get().filter, priority } });
    },

    clearFilters: () => {
      set({ filter: DEFAULT_TASK_FILTER });
    },

    createTask: async (input) => {
      const uid = get().activeUid;
      if (!uid) {
        return err(createFailure('auth/unknown', 'Sign in before adding a task.'));
      }
      const result = await useCases.createTask.execute(uid, input);
      if (!result.ok) {
        return result;
      }
      const existing = get().tasks;
      const alreadyPresent = existing.some((item) => item.id === result.value.id);
      const nextTasks = alreadyPresent ? existing : [...existing, result.value];
      set({ tasks: nextTasks });
      void useCases.saveCachedTasks.execute(uid, nextTasks);
      return result;
    },

    updateTask: async (input) => {
      const uid = get().activeUid;
      if (!uid) {
        return err(createFailure('auth/unknown', 'Sign in before editing a task.'));
      }
      const result = await useCases.updateTask.execute(uid, input);
      if (!result.ok) {
        return result;
      }
      const nextTasks = get().tasks.map((item) =>
        item.id === result.value.id
          ? {
              ...item,
              title: result.value.title,
              description: result.value.description,
              dueDate: result.value.dueDate,
              priority: result.value.priority,
              updatedAt: result.value.updatedAt,
            }
          : item,
      );
      set({ tasks: nextTasks });
      void useCases.saveCachedTasks.execute(uid, nextTasks);
      return result;
    },

    toggleTask: async (taskId) => {
      const uid = get().activeUid;
      if (!uid) {
        return;
      }
      const previousTasks = get().tasks;
      const target = previousTasks.find((task) => task.id === taskId);
      if (!target) {
        return;
      }

      const nextCompleted = !target.completed;
      const nextTasks = previousTasks.map((task) =>
        task.id === taskId
          ? { ...task, completed: nextCompleted, updatedAt: new Date() }
          : task,
      );

      set({ tasks: nextTasks, mutationError: null });
      void useCases.saveCachedTasks.execute(uid, nextTasks);

      const result = await useCases.toggleTaskCompletion.execute(
        uid,
        taskId,
        nextCompleted,
      );

      if (!result.ok) {
        set({
          tasks: previousTasks,
          mutationError: result.error.message,
        });
        void useCases.saveCachedTasks.execute(uid, previousTasks);
      }
    },

    deleteTask: async (taskId) => {
      const uid = get().activeUid;
      if (!uid) {
        return;
      }
      const previousTasks = get().tasks;
      const target = previousTasks.find((task) => task.id === taskId);
      if (!target) {
        return;
      }

      const nextTasks = previousTasks.filter((task) => task.id !== taskId);
      set({
        tasks: nextTasks,
        lastDeletedTask: target,
        mutationError: null,
      });
      void useCases.saveCachedTasks.execute(uid, nextTasks);

      const result = await useCases.deleteTask.execute(uid, taskId);
      if (!result.ok) {
        set({
          tasks: previousTasks,
          lastDeletedTask: null,
          mutationError: result.error.message,
        });
        void useCases.saveCachedTasks.execute(uid, previousTasks);
      }
    },

    undoDelete: async () => {
      const uid = get().activeUid;
      const target = get().lastDeletedTask;
      if (!uid || !target) {
        return;
      }

      const previousTasks = get().tasks;
      const alreadyPresent = previousTasks.some((task) => task.id === target.id);
      const nextTasks = alreadyPresent
        ? previousTasks
        : [...previousTasks, target];

      set({
        tasks: nextTasks,
        lastDeletedTask: null,
        mutationError: null,
      });
      void useCases.saveCachedTasks.execute(uid, nextTasks);

      const result = await useCases.restoreTask.execute(uid, target);
      if (!result.ok) {
        set({
          tasks: previousTasks,
          mutationError: result.error.message,
        });
        void useCases.saveCachedTasks.execute(uid, previousTasks);
      }
    },

    dismissDeletedSnackbar: () => {
      set({ lastDeletedTask: null });
    },

    clearMutationError: () => {
      set({ mutationError: null });
    },

    resetForSignOut: () => {
      if (activeUnsubscribe) {
        activeUnsubscribe();
        activeUnsubscribe = null;
      }
      set({
        activeUid: null,
        tasks: [],
        filter: DEFAULT_TASK_FILTER,
        isInitialLoading: false,
        loadError: null,
        offlineNote: null,
        mutationError: null,
        lastDeletedTask: null,
      });
    },
  }));
}

export const useTaskStore = createTaskStore(taskUseCases);
