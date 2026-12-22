import { DocumentData, QueryDocumentSnapshot, Timestamp } from 'firebase/firestore';
import { normalizeToDayStart } from '@/core/utils/date';
import { Task, TaskPriority } from '@/features/tasks/domain/entities/Task';

export interface FirestoreTaskPayload {
  readonly title: string;
  readonly description: string;
  readonly dueDate: Timestamp;
  readonly priority: TaskPriority;
  readonly completed: boolean;
  readonly createdAt: Timestamp;
  readonly updatedAt: Timestamp;
}

function isValidPriority(value: unknown): value is TaskPriority {
  return value === 'low' || value === 'medium' || value === 'high';
}

function toDate(value: unknown, fallback: Date): Date {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return fallback;
}

export function mapFirestoreTask(
  snapshot: QueryDocumentSnapshot<DocumentData>,
): Task {
  const data = snapshot.data();
  const now = new Date();
  return {
    id: snapshot.id,
    title: typeof data.title === 'string' ? data.title : '',
    description: typeof data.description === 'string' ? data.description : '',
    dueDate: normalizeToDayStart(toDate(data.dueDate, now)),
    priority: isValidPriority(data.priority) ? data.priority : 'medium',
    completed: Boolean(data.completed),
    createdAt: toDate(data.createdAt, now),
    updatedAt: toDate(data.updatedAt, now),
  };
}

export function toFirestoreTaskPayload(task: Task): FirestoreTaskPayload {
  return {
    title: task.title,
    description: task.description,
    dueDate: Timestamp.fromDate(normalizeToDayStart(task.dueDate)),
    priority: task.priority,
    completed: task.completed,
    createdAt: Timestamp.fromDate(task.createdAt),
    updatedAt: Timestamp.fromDate(task.updatedAt),
  };
}
