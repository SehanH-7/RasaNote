import { z } from 'zod';

const nameField = (label: string) =>
  z.string().trim().min(1, `${label} is required`).max(50, `${label} must be 50 characters or fewer`);

/** Login only checks that both fields are filled in; DummyJSON checks the rest. */
export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    firstName: nameField('First name'),
    lastName: nameField('Last name'),
    email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username must be 20 characters or fewer')
      .regex(/^[A-Za-z0-9_]+$/, 'Use only letters, numbers and underscores'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password must include a letter')
      .regex(/[0-9]/, 'Password must include a number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((form) => form.password === form.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
    // By default Zod skips this check while any other field is invalid.
    when: ({ value }) => Boolean((value as { confirmPassword?: string }).confirmPassword),
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
