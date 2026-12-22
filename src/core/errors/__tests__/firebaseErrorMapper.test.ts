import { mapFirebaseAuthError, mapFirestoreError } from '../firebaseErrorMapper';

describe('firebaseErrorMapper', () => {
  it('maps all required Firebase Auth error codes to plain specific messages', () => {
    const codes = [
      'auth/invalid-credential',
      'auth/email-already-in-use',
      'auth/weak-password',
      'auth/invalid-email',
      'auth/network-request-failed',
      'auth/too-many-requests',
    ] as const;

    for (const code of codes) {
      const failure = mapFirebaseAuthError({ code });
      expect(failure.code).toBe(code);
      expect(failure.message.length).toBeGreaterThan(10);
      expect(failure.message).not.toContain('Firebase');
      expect(failure.message).not.toContain(code);
    }
  });

  it('returns safe fallback for unknown auth errors', () => {
    const failure = mapFirebaseAuthError(new Error('raw internal error'));
    expect(failure.code).toBe('auth/unknown');
    expect(failure.message).not.toContain('raw internal error');
  });

  it('maps Firestore permission and network errors cleanly', () => {
    expect(mapFirestoreError({ code: 'permission-denied' }, 'Fallback').code).toBe(
      'permission-denied',
    );
    expect(mapFirestoreError({ code: 'unavailable' }, 'Fallback').code).toBe('network');
    expect(mapFirestoreError(null, 'Custom fallback').message).toBe('Custom fallback');
  });
});
