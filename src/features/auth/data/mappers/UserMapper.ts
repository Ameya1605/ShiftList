import { User } from 'firebase/auth';
import { AuthUser } from '@/features/auth/domain/entities/User';

export function mapFirebaseUser(user: User | null): AuthUser | null {
  if (!user) {
    return null;
  }
  return {
    uid: user.uid,
    email: user.email ?? '',
  };
}
