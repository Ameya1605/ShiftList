import { create } from 'zustand';
import { AuthUser } from '@/features/auth/domain/entities/User';
import { ObserveAuthState } from '@/features/auth/domain/usecases/ObserveAuthState';
import { SignIn } from '@/features/auth/domain/usecases/SignIn';
import { SignOut } from '@/features/auth/domain/usecases/SignOut';
import { SignUp } from '@/features/auth/domain/usecases/SignUp';
import { authUseCases } from '@/core/di/container';

export interface AuthUseCases {
  readonly signIn: SignIn;
  readonly signUp: SignUp;
  readonly signOut: SignOut;
  readonly observeAuthState: ObserveAuthState;
}

export interface AuthState {
  readonly user: AuthUser | null;
  readonly isAuthResolved: boolean;
  readonly isSubmitting: boolean;
  readonly errorMessage: string | null;
  startAuthListener: () => () => void;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

export function createAuthStore(useCases: AuthUseCases) {
  return create<AuthState>((set) => ({
    user: null,
    isAuthResolved: false,
    isSubmitting: false,
    errorMessage: null,

    startAuthListener: () => {
      return useCases.observeAuthState.execute((user) => {
        set({ user, isAuthResolved: true });
      });
    },

    signIn: async (email, password) => {
      set({ isSubmitting: true, errorMessage: null });
      const result = await useCases.signIn.execute(email, password);
      if (!result.ok) {
        set({ isSubmitting: false, errorMessage: result.error.message });
        return false;
      }
      set({ user: result.value, isSubmitting: false, errorMessage: null });
      return true;
    },

    signUp: async (email, password) => {
      set({ isSubmitting: true, errorMessage: null });
      const result = await useCases.signUp.execute(email, password);
      if (!result.ok) {
        set({ isSubmitting: false, errorMessage: result.error.message });
        return false;
      }
      set({ user: result.value, isSubmitting: false, errorMessage: null });
      return true;
    },

    signOut: async () => {
      set({ isSubmitting: true, errorMessage: null });
      const result = await useCases.signOut.execute();
      if (!result.ok) {
        set({ isSubmitting: false, errorMessage: result.error.message });
        return;
      }
      set({ user: null, isSubmitting: false, errorMessage: null });
    },

    clearError: () => {
      set({ errorMessage: null });
    },
  }));
}

export const useAuthStore = createAuthStore(authUseCases);
