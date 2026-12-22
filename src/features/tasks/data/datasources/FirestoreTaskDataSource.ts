import {
  collection,
  deleteDoc,
  doc,
  Firestore,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { createFailure } from '@/core/errors/failure';
import { normalizeToDayStart } from '@/core/utils/date';
import {
  CreateTaskInput,
  Task,
  UpdateTaskInput,
} from '@/features/tasks/domain/entities/Task';
import { mapFirestoreTask, toFirestoreTaskPayload } from '../mappers/TaskMapper';

function requireFirestore(db: Firestore | null): Firestore {
  if (!db) {
    throw createFailure(
      'unknown',
      'Firebase is not configured. Add your EXPO_PUBLIC_FIREBASE_* keys to .env.',
    );
  }
  return db;
}

function tasksCollection(db: Firestore, uid: string) {
  return collection(db, 'users', uid, 'tasks');
}

export class FirestoreTaskDataSource {
  constructor(private readonly getFirestoreInstance: () => Firestore | null) {}

  watchTasks(
    uid: string,
    onData: (tasks: Task[]) => void,
    onError: (error: unknown) => void,
  ): () => void {
    const db = this.getFirestoreInstance();
    if (!db) {
      onError(
        createFailure(
          'unknown',
          'Firebase is not configured. Add your EXPO_PUBLIC_FIREBASE_* keys to .env.',
        ),
      );
      return () => undefined;
    }

    const q = query(tasksCollection(db, uid), orderBy('dueDate', 'asc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const tasks = snapshot.docs.map(mapFirestoreTask);
        onData(tasks);
      },
      (error) => {
        onError(error);
      },
    );
  }

  async createTask(uid: string, input: CreateTaskInput): Promise<Task> {
    const db = requireFirestore(this.getFirestoreInstance());
    const docRef = doc(tasksCollection(db, uid));
    const now = new Date();
    const task: Task = {
      id: docRef.id,
      title: input.title,
      description: input.description,
      dueDate: normalizeToDayStart(input.dueDate),
      priority: input.priority,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    await setDoc(docRef, toFirestoreTaskPayload(task));
    return task;
  }

  async updateTask(uid: string, input: UpdateTaskInput): Promise<Task> {
    const db = requireFirestore(this.getFirestoreInstance());
    const docRef = doc(db, 'users', uid, 'tasks', input.id);
    const now = new Date();
    const normalizedDueDate = normalizeToDayStart(input.dueDate);

    await updateDoc(docRef, {
      title: input.title,
      description: input.description,
      dueDate: Timestamp.fromDate(normalizedDueDate),
      priority: input.priority,
      updatedAt: Timestamp.fromDate(now),
    });

    return {
      id: input.id,
      title: input.title,
      description: input.description,
      dueDate: normalizedDueDate,
      priority: input.priority,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
  }

  async toggleTaskCompletion(
    uid: string,
    taskId: string,
    completed: boolean,
  ): Promise<void> {
    const db = requireFirestore(this.getFirestoreInstance());
    const docRef = doc(db, 'users', uid, 'tasks', taskId);
    await updateDoc(docRef, {
      completed,
      updatedAt: Timestamp.fromDate(new Date()),
    });
  }

  async deleteTask(uid: string, taskId: string): Promise<void> {
    const db = requireFirestore(this.getFirestoreInstance());
    const docRef = doc(db, 'users', uid, 'tasks', taskId);
    await deleteDoc(docRef);
  }

  async restoreTask(uid: string, task: Task): Promise<void> {
    const db = requireFirestore(this.getFirestoreInstance());
    const docRef = doc(db, 'users', uid, 'tasks', task.id);
    await setDoc(docRef, toFirestoreTaskPayload(task));
  }
}
