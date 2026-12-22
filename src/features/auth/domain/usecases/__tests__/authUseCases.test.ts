import { createFailure, Failure } from '@/core/errors/failure';
import { err, ok, Result } from '@/core/errors/result';
import { AuthUser } from '../../entities/User';
import { AuthRepository, AuthStateListener } from '../../repositories/AuthRepository';
import { ObserveAuthState } from '../ObserveAuthState';
import { SignIn } from '../SignIn';
import { SignOut } from '../SignOut';
import { SignUp } from '../SignUp';

class FakeAuthRepository implements AuthRepository {
  public lastEmail: string | null = null;
  public nextFailure: Failure | null = null;
  public signedOut = false;

  async signIn(email: string, _password: string): Promise<Result<AuthUser>> {
    this.lastEmail = email;
    if (this.nextFailure) return err(this.nextFailure);
    return ok({ uid: 'u-1', email });
  }

  async signUp(email: string, _password: string): Promise<Result<AuthUser>> {
    this.lastEmail = email;
    if (this.nextFailure) return err(this.nextFailure);
    return ok({ uid: 'u-2', email });
  }

  async signOut(): Promise<Result<void>> {
    this.signedOut = true;
    if (this.nextFailure) return err(this.nextFailure);
    return ok(undefined);
  }

  observeAuthState(listener: AuthStateListener): () => void {
    listener({ uid: 'u-1', email: 'driver@example.com' });
    return () => undefined;
  }
}

describe('auth use cases', () => {
  it('SignIn trims email and returns user', async () => {
    const repo = new FakeAuthRepository();
    const useCase = new SignIn(repo);

    const result = await useCase.execute('  courier@example.com  ', 'secret123');
    expect(result).toEqual(ok({ uid: 'u-1', email: 'courier@example.com' }));
    expect(repo.lastEmail).toBe('courier@example.com');
  });

  it('SignUp propagates repository failures', async () => {
    const repo = new FakeAuthRepository();
    repo.nextFailure = createFailure(
      'auth/email-already-in-use',
      'An account already exists with this email address.',
    );
    const useCase = new SignUp(repo);

    const result = await useCase.execute('courier@example.com', 'secret123');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('auth/email-already-in-use');
    }
  });

  it('SignOut calls repository signOut', async () => {
    const repo = new FakeAuthRepository();
    const useCase = new SignOut(repo);

    const result = await useCase.execute();
    expect(result).toEqual(ok(undefined));
    expect(repo.signedOut).toBe(true);
  });

  it('ObserveAuthState emits auth state updates', () => {
    const repo = new FakeAuthRepository();
    const useCase = new ObserveAuthState(repo);
    const seen: (AuthUser | null)[] = [];

    const unsubscribe = useCase.execute((user) => seen.push(user));
    expect(seen).toEqual([{ uid: 'u-1', email: 'driver@example.com' }]);
    unsubscribe();
  });
});
