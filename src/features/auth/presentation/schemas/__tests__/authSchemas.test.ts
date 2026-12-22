import { signInSchema, signUpSchema } from '../authSchemas';

describe('authSchemas', () => {
  it('validates sign-in fields', () => {
    expect(
      signInSchema.safeParse({
        email: 'rider@example.com',
        password: 'password123',
      }).success,
    ).toBe(true);

    expect(
      signInSchema.safeParse({
        email: 'invalid-email',
        password: '',
      }).success,
    ).toBe(false);
  });

  it('validates sign-up password length and confirmation match', () => {
    expect(
      signUpSchema.safeParse({
        email: 'rider@example.com',
        password: 'short',
        confirmPassword: 'short',
      }).success,
    ).toBe(false);

    const mismatch = signUpSchema.safeParse({
      email: 'rider@example.com',
      password: 'password123',
      confirmPassword: 'password456',
    });
    expect(mismatch.success).toBe(false);

    expect(
      signUpSchema.safeParse({
        email: 'rider@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      }).success,
    ).toBe(true);
  });
});
