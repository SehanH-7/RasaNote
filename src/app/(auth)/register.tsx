import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import { Screen } from '@/components/Screen';
import { register } from '@/features/auth/authSlice';
import { FormTextField } from '@/features/auth/components/FormTextField';
import { registerSchema, type RegisterForm } from '@/features/auth/validation';
import { useAppDispatch } from '@/store/hooks';

export default function RegisterScreen() {
  const dispatch = useAppDispatch();
  const { control, handleSubmit, setError, formState } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });
  const { errors, isSubmitting } = formState;

  const onSubmit = handleSubmit(async (form) => {
    const result = await dispatch(register(form));
    if (register.rejected.match(result)) {
      setError('root', { message: result.payload });
    } else {
      router.dismissTo({ pathname: '/login', params: { registered: 'true' } });
    }
  });

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']} avoidKeyboard>
      <AppText variant="title">Create an account</AppText>
      <Notice>
        This is a demonstration. DummyJSON replies as if your account was created but does not save
        it, so you will not be able to log in with these details. Your password is not sent anywhere.
      </Notice>
      {errors.root?.message ? <Notice type="error">{errors.root.message}</Notice> : null}

      <FormTextField
        control={control}
        name="firstName"
        label="First name"
        autoComplete="given-name"
        editable={!isSubmitting}
      />
      <FormTextField
        control={control}
        name="lastName"
        label="Last name"
        autoComplete="family-name"
        editable={!isSubmitting}
      />
      <FormTextField
        control={control}
        name="email"
        label="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        editable={!isSubmitting}
      />
      <FormTextField
        control={control}
        name="username"
        label="Username"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        editable={!isSubmitting}
      />
      <FormTextField
        control={control}
        name="password"
        label="Password"
        revalidates={['confirmPassword']}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        editable={!isSubmitting}
      />
      <FormTextField
        control={control}
        name="confirmPassword"
        label="Confirm password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        editable={!isSubmitting}
        returnKeyType="go"
        onSubmitEditing={() => onSubmit()}
      />
      <Button label="Create account" loading={isSubmitting} onPress={() => onSubmit()} />
      <Button
        label="Back to login"
        variant="secondary"
        disabled={isSubmitting}
        onPress={() => router.dismissTo('/login')}
      />
    </Screen>
  );
}
