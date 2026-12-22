export type FailureCode =
  | 'auth/invalid-credential'
  | 'auth/email-already-in-use'
  | 'auth/weak-password'
  | 'auth/invalid-email'
  | 'auth/network-request-failed'
  | 'auth/too-many-requests'
  | 'auth/unknown'
  | 'network'
  | 'permission-denied'
  | 'not-found'
  | 'validation'
  | 'storage'
  | 'unknown';

export interface Failure {
  readonly code: FailureCode;
  readonly message: string;
}

export function createFailure(code: FailureCode, message: string): Failure {
  return { code, message };
}
