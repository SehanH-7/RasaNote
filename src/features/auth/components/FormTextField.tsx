import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { TextField, type TextFieldProps } from '@/components/TextField';

type FormTextFieldProps<T extends FieldValues> = Omit<
  TextFieldProps,
  'error' | 'value' | 'onChangeText' | 'onBlur' | 'ref'
> & {
  control: Control<T>;
  name: FieldPath<T>;
  /** Other fields to check again when this one changes. */
  revalidates?: FieldPath<T>[];
};

/** Connects our TextField to react-hook-form. */
export function FormTextField<T extends FieldValues>({
  control,
  name,
  revalidates,
  ...props
}: FormTextFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      rules={{ deps: revalidates }}
      render={({ field, fieldState }) => (
        <TextField
          {...props}
          ref={field.ref}
          value={field.value}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
