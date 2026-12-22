import { Result } from '@/core/errors/result';
import { AuthUser } from '../entities/User';
import { AuthRepository } from '../repositories/AuthRepository';

export class SignIn {
  constructor(private readonly repository: AuthRepository) {}

  execute(email: string, password: string): Promise<Result<AuthUser>> {
    return this.repository.signIn(email.trim(), password);
  }
}
