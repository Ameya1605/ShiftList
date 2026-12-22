import { Result } from '@/core/errors/result';
import { AuthUser } from '../entities/User';

export type AuthStateListener = (user: AuthUser | null) => void;

export interface AuthRepository {
  signIn(email: string, password: string): Promise<Result<AuthUser>>;
  signUp(email: string, password: string): Promise<Result<AuthUser>>;
  signOut(): Promise<Result<void>>;
  observeAuthState(listener: AuthStateListener): () => void;
}
