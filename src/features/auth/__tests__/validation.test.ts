import { loginSchema, registerSchema } from '../validation';

const validForm = {
  firstName: 'Nimal',
  lastName: 'Perera',
  email: 'nimal@example.com',
  username: 'nimal_p',
  password: 'cooking123',
  confirmPassword: 'cooking123',
};

/** Returns the first error for each invalid field. */
function errorsFor(changes: Partial<typeof validForm>) {
  const result = registerSchema.safeParse({ ...validForm, ...changes });
  const errors: Record<string, string> = {};
  for (const issue of result.error?.issues ?? []) {
    errors[String(issue.path[0])] ??= issue.message;
  }
  return errors;
}

describe('loginSchema', () => {
  it('requires both fields and ignores spaces around the username', () => {
    expect(loginSchema.safeParse({ username: '   ', password: '' }).error?.issues).toHaveLength(2);
    expect(loginSchema.parse({ username: ' emilys ', password: ' pass ' })).toEqual({
      username: 'emilys',
      password: ' pass ',
    });
  });
});

describe('registerSchema', () => {
  it('accepts a valid form', () => {
    expect(errorsFor({})).toEqual({});
  });

  it.each([
    [{ firstName: '  ' }, { firstName: 'First name is required' }],
    [{ email: '' }, { email: 'Email is required' }],
    [{ email: 'nimal@' }, { email: 'Enter a valid email address' }],
    [{ username: 'ab' }, { username: 'Username must be at least 3 characters' }],
    [{ username: 'nimal p' }, { username: 'Use only letters, numbers and underscores' }],
    [{ confirmPassword: '' }, { confirmPassword: 'Confirm your password' }],
    [{ confirmPassword: 'different1' }, { confirmPassword: 'Passwords do not match' }],
  ])('rejects %j', (changes, expected) => {
    expect(errorsFor(changes)).toEqual(expected);
  });

  it.each([
    ['short1', 'Password must be at least 8 characters'],
    ['12345678', 'Password must include a letter'],
    ['cookingfood', 'Password must include a number'],
  ])('rejects the weak password %s', (password, message) => {
    expect(errorsFor({ password, confirmPassword: password })).toEqual({ password: message });
  });

  it('reports mismatched passwords even when another field is invalid', () => {
    expect(errorsFor({ email: '', confirmPassword: 'different1' })).toEqual({
      email: 'Email is required',
      confirmPassword: 'Passwords do not match',
    });
  });
});
