import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Platform } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import { Screen } from '@/components/Screen';
import { login } from '@/features/auth/authSlice';
import { FormTextField } from '@/features/auth/components/FormTextField';
import { DEMO_ACCOUNT } from '@/features/auth/demoAccount';
import { loginSchema, type LoginForm } from '@/features/auth/validation';
import { useAppDispatch } from '@/store/hooks';

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { registered } = useLocalSearchParams<{ registered?: string }>();
  const { control, handleSubmit, reset, clearErrors, setError, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onTouched',
  });
  const { errors, isSubmitting } = formState;

  // After a successful login, the route guards in the root layout open Home.
  const onSubmit = handleSubmit(async (form) => {
    const result = await dispatch(login(form));
    if (login.rejected.match(result)) {
      setError('root', { message: result.payload });
    }
  });

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']} avoidKeyboard>
      <AppText variant="title">Welcome to RasaNote</AppText>
      <AppText color="textMuted">Log in to discover recipes and keep your cooking journal.</AppText>

      {registered ? (
        <Notice>
          Your details were accepted, but this was only a simulation. DummyJSON does not save new
          accounts, so please log in with the demo account below.
        </Notice>
      ) : null}
      {errors.root?.message ? <Notice type="error">{errors.root.message}</Notice> : null}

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
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        editable={!isSubmitting}
        returnKeyType="go"
        onSubmitEditing={() => onSubmit()}
      />
      <Button label="Log in" loading={isSubmitting} onPress={() => onSubmit()} />
      <Button
        label="Create an account"
        variant="secondary"
        disabled={isSubmitting}
        onPress={() => {
          clearErrors();
          router.push('/register');
        }}
      />

      <Notice>
        {`RasaNote uses DummyJSON, a practice service with ready-made accounts. Try username "${DEMO_ACCOUNT.username}" and password "${DEMO_ACCOUNT.password}".`}
        {Platform.OS === 'web' ? ' In the web preview, refreshing the page logs you out.' : ''}
      </Notice>
      <Button
        label="Fill in demo account"
        variant="secondary"
        disabled={isSubmitting}
        onPress={() => reset(DEMO_ACCOUNT)}
      />
    </Screen>
  );
}
