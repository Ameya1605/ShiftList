import { createFailure, Failure } from './failure';

const AUTH_ERROR_MESSAGES: Record<string, { code: Failure['code']; message: string }> = {
  'auth/invalid-credential': {
    code: 'auth/invalid-credential',
    message: 'Email or password does not match an existing account.',
  },
  'auth/user-not-found': {
    code: 'auth/invalid-credential',
    message: 'Email or password does not match an existing account.',
  },
  'auth/wrong-password': {
    code: 'auth/invalid-credential',
    message: 'Email or password does not match an existing account.',
  },
  'auth/email-already-in-use': {
    code: 'auth/email-already-in-use',
    message: 'An account already exists with this email address.',
  },
  'auth/weak-password': {
    code: 'auth/weak-password',
    message: 'Password must be at least 6 characters long.',
  },
  'auth/invalid-email': {
    code: 'auth/invalid-email',
    message: 'Enter a valid email address.',
  },
  'auth/network-request-failed': {
    code: 'auth/network-request-failed',
    message: 'No internet connection. Check your network and try again.',
  },
  'auth/too-many-requests': {
    code: 'auth/too-many-requests',
    message: 'Too many attempts. Wait a few minutes before trying again.',
  },
};

function extractFirebaseCode(error: unknown): string | null {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'string'
  ) {
    return (error as { code: string }).code;
  }
  return null;
}

export function mapFirebaseAuthError(error: unknown): Failure {
  const code = extractFirebaseCode(error);
  if (code && code in AUTH_ERROR_MESSAGES) {
    const mapped = AUTH_ERROR_MESSAGES[code];
    return createFailure(mapped.code, mapped.message);
  }
  return createFailure(
    'auth/unknown',
    'Could not complete sign-in. Try again in a moment.',
  );
}

export function mapFirestoreError(error: unknown, fallbackMessage: string): Failure {
  const code = extractFirebaseCode(error);
  if (code === 'permission-denied') {
    return createFailure(
      'permission-denied',
      'You do not have permission to change this task.',
    );
  }
  if (code === 'not-found') {
    return createFailure('not-found', 'This task no longer exists.');
  }
  if (code === 'unavailable' || code === 'network-request-failed') {
    return createFailure('network', 'Connection lost. Changes could not be saved.');
  }
  return createFailure('unknown', fallbackMessage);
}
