import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, TaskPriority } from '@/features/tasks/domain/entities/Task';

const STORAGE_KEY_PREFIX = 'shiftlist:tasks:';

interface SerializedTask {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly dueDate: string;
  readonly priority: TaskPriority;
  readonly completed: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

function getStorageKey(uid: string): string {
  return `${STORAGE_KEY_PREFIX}${uid}`;
}

function isValidPriority(value: unknown): value is TaskPriority {
  return value === 'low' || value === 'medium' || value === 'high';
}

function serializeTask(task: Task): SerializedTask {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    dueDate: task.dueDate.toISOString(),
    priority: task.priority,
    completed: task.completed,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

function deserializeTask(raw: unknown): Task | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const candidate = raw as Record<string, unknown>;
  if (
    typeof candidate.id !== 'string' ||
    typeof candidate.title !== 'string' ||
    typeof candidate.dueDate !== 'string' ||
    !isValidPriority(candidate.priority) ||
    typeof candidate.completed !== 'boolean' ||
    typeof candidate.createdAt !== 'string' ||
    typeof candidate.updatedAt !== 'string'
  ) {
    return null;
  }

  const dueDate = new Date(candidate.dueDate);
  const createdAt = new Date(candidate.createdAt);
  const updatedAt = new Date(candidate.updatedAt);

  if (
    Number.isNaN(dueDate.getTime()) ||
    Number.isNaN(createdAt.getTime()) ||
    Number.isNaN(updatedAt.getTime())
  ) {
    return null;
  }

  return {
    id: candidate.id,
    title: candidate.title,
    description: typeof candidate.description === 'string' ? candidate.description : '',
    dueDate,
    priority: candidate.priority,
    completed: candidate.completed,
    createdAt,
    updatedAt,
  };
}

export class AsyncStorageTaskDataSource {
  async loadTasks(uid: string): Promise<Task[]> {
    const raw = await AsyncStorage.getItem(getStorageKey(uid));
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .map(deserializeTask)
      .filter((task): task is Task => task !== null);
  }

  async saveTasks(uid: string, tasks: readonly Task[]): Promise<void> {
    const payload = JSON.stringify(tasks.map(serializeTask));
    await AsyncStorage.setItem(getStorageKey(uid), payload);
  }

  async clearTasks(uid: string): Promise<void> {
    await AsyncStorage.removeItem(getStorageKey(uid));
  }
}
