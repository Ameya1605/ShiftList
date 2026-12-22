import { getFirebaseAuth, getFirebaseFirestore } from '@/core/config/firebase';
import { FirebaseAuthDataSource } from '@/features/auth/data/datasources/FirebaseAuthDataSource';
import { AuthRepositoryImpl } from '@/features/auth/data/repositories/AuthRepositoryImpl';
import { ObserveAuthState } from '@/features/auth/domain/usecases/ObserveAuthState';
import { SignIn } from '@/features/auth/domain/usecases/SignIn';
import { SignOut } from '@/features/auth/domain/usecases/SignOut';
import { SignUp } from '@/features/auth/domain/usecases/SignUp';
import { AsyncStorageTaskDataSource } from '@/features/tasks/data/datasources/AsyncStorageTaskDataSource';
import { FirestoreTaskDataSource } from '@/features/tasks/data/datasources/FirestoreTaskDataSource';
import { TaskRepositoryImpl } from '@/features/tasks/data/repositories/TaskRepositoryImpl';
import { CreateTask } from '@/features/tasks/domain/usecases/CreateTask';
import { DeleteTask, RestoreTask } from '@/features/tasks/domain/usecases/DeleteTask';
import { ToggleTaskCompletion } from '@/features/tasks/domain/usecases/ToggleTaskCompletion';
import { UpdateTask } from '@/features/tasks/domain/usecases/UpdateTask';
import {
  LoadCachedTasks,
  SaveCachedTasks,
  WatchTasks,
} from '@/features/tasks/domain/usecases/WatchTasks';

const authDataSource = new FirebaseAuthDataSource(getFirebaseAuth);
const authRepository = new AuthRepositoryImpl(authDataSource);

export const authUseCases = {
  signIn: new SignIn(authRepository),
  signUp: new SignUp(authRepository),
  signOut: new SignOut(authRepository),
  observeAuthState: new ObserveAuthState(authRepository),
};

const remoteTaskDataSource = new FirestoreTaskDataSource(getFirebaseFirestore);
const localTaskDataSource = new AsyncStorageTaskDataSource();
const taskRepository = new TaskRepositoryImpl(
  remoteTaskDataSource,
  localTaskDataSource,
);

export const taskUseCases = {
  loadCachedTasks: new LoadCachedTasks(taskRepository),
  saveCachedTasks: new SaveCachedTasks(taskRepository),
  watchTasks: new WatchTasks(taskRepository),
  createTask: new CreateTask(taskRepository),
  updateTask: new UpdateTask(taskRepository),
  deleteTask: new DeleteTask(taskRepository),
  restoreTask: new RestoreTask(taskRepository),
  toggleTaskCompletion: new ToggleTaskCompletion(taskRepository),
};
