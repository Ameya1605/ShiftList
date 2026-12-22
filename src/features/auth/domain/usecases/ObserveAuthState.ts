import { AuthRepository, AuthStateListener } from '../repositories/AuthRepository';

export class ObserveAuthState {
  constructor(private readonly repository: AuthRepository) {}

  execute(listener: AuthStateListener): () => void {
    return this.repository.observeAuthState(listener);
  }
}
