import { mapFirebaseAuthError } from '@/core/errors/firebaseErrorMapper';
import { err, ok, Result } from '@/core/errors/result';
import { AuthUser } from '@/features/auth/domain/entities/User';
import {
  AuthRepository,
  AuthStateListener,
} from '@/features/auth/domain/repositories/AuthRepository';
import { FirebaseAuthDataSource } from '../datasources/FirebaseAuthDataSource';
import { mapFirebaseUser } from '../mappers/UserMapper';

function isAlreadyFailure(error: unknown): error is { code: string; message: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    typeof (error as { code: unknown }).code === 'string' &&
    typeof (error as { message: unknown }).message === 'string' &&
    !(error instanceof Error)
  );
}

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly dataSource: FirebaseAuthDataSource) {}

  async signIn(email: string, password: string): Promise<Result<AuthUser>> {
    try {
      const firebaseUser = await this.dataSource.signIn(email, password);
      const mapped = mapFirebaseUser(firebaseUser);
      if (!mapped) {
        return err(mapFirebaseAuthError(null));
      }
      return ok(mapped);
    } catch (error) {
      if (isAlreadyFailure(error)) {
        return err(mapFirebaseAuthError({ code: error.code }));
      }
      return err(mapFirebaseAuthError(error));
    }
  }

  async signUp(email: string, password: string): Promise<Result<AuthUser>> {
    try {
      const firebaseUser = await this.dataSource.signUp(email, password);
      const mapped = mapFirebaseUser(firebaseUser);
      if (!mapped) {
        return err(mapFirebaseAuthError(null));
      }
      return ok(mapped);
    } catch (error) {
      if (isAlreadyFailure(error)) {
        return err(mapFirebaseAuthError({ code: error.code }));
      }
      return err(mapFirebaseAuthError(error));
    }
  }

  async signOut(): Promise<Result<void>> {
    try {
      await this.dataSource.signOut();
      return ok(undefined);
    } catch (error) {
      return err(mapFirebaseAuthError(error));
    }
  }

  observeAuthState(listener: AuthStateListener): () => void {
    return this.dataSource.observeAuthState((firebaseUser) => {
      listener(mapFirebaseUser(firebaseUser));
    });
  }
}
