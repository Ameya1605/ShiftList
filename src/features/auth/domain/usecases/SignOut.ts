import { Result } from '@/core/errors/result';
import { AuthRepository } from '../repositories/AuthRepository';

export class SignOut {
  constructor(private readonly repository: AuthRepository) {}

  execute(): Promise<Result<void>> {
    return this.repository.signOut();
  }
}
