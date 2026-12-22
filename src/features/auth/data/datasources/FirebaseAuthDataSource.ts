import {
  Auth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { createFailure } from '@/core/errors/failure';

function requireAuth(auth: Auth | null): Auth {
  if (!auth) {
    throw createFailure(
      'auth/unknown',
      'Firebase is not configured. Add your EXPO_PUBLIC_FIREBASE_* keys to .env.',
    );
  }
  return auth;
}

export class FirebaseAuthDataSource {
  constructor(private readonly getAuthInstance: () => Auth | null) {}

  async signIn(email: string, password: string): Promise<User> {
    const auth = requireAuth(this.getAuthInstance());
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return credential.user;
  }

  async signUp(email: string, password: string): Promise<User> {
    const auth = requireAuth(this.getAuthInstance());
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    return credential.user;
  }

  async signOut(): Promise<void> {
    const auth = requireAuth(this.getAuthInstance());
    await signOut(auth);
  }

  observeAuthState(listener: (user: User | null) => void): () => void {
    const auth = this.getAuthInstance();
    if (!auth) {
      listener(null);
      return () => undefined;
    }
    return onAuthStateChanged(auth, listener);
  }
}
