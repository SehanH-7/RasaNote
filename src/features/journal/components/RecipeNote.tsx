import { usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Notice } from '@/components/Notice';
import { TextField } from '@/components/TextField';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createThemedStyles, radius, spacing } from '@/theme';

import { saveNote, selectEntry } from '../journalSlice';
import { hasUnsavedNote } from '../noteDraft';

const MAX_LENGTH = 1000;

/** Shows the note, or a text field while it is being written. */
export function RecipeNote({ recipeId }: { recipeId: string }) {
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const savedNote = useAppSelector((state) => selectEntry(state, recipeId)?.noteText ?? '');
  /** The text being written, or null when the note is not being edited. */
  const [draft, setDraft] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  /** Repeats the "back" that was stopped, or null when the user is not leaving. */
  const [leave, setLeave] = useState<(() => void) | null>(null);

  // Stops every way back: the header arrow, a swipe and Android's back button.
  usePreventRemove(hasUnsavedNote(draft, savedNote), ({ repeat }) => setLeave(() => repeat));

  const discardAndLeave = () => {
    setLeave(null);
    setDraft(null);
    leave?.();
  };

  const edit = (text: string | null) => {
    setErrorMessage(null);
    setDraft(text);
  };

  /** Keeps the text field open if saving fails, so nothing has to be typed again. */
  const save = async (noteText: string) => {
    setIsConfirming(false);
    setErrorMessage(null);
    setIsSaving(true);
    const result = await dispatch(saveNote({ recipeId, noteText }));
    setIsSaving(false);
    if (saveNote.fulfilled.match(result)) {
      setDraft(null);
      setLeave(null);
    } else {
      setErrorMessage(result.payload ?? 'Something went wrong.');
    }
  };

  const error = errorMessage ? <Notice type="error">{errorMessage}</Notice> : null;

  if (draft !== null) {
    return (
      <>
        <TextField
          label="My note"
          value={draft}
          onChangeText={setDraft}
          placeholder="What would you change next time?"
          multiline
          autoFocus
          maxLength={MAX_LENGTH}
          editable={!isSaving}
          style={styles.input}
        />
        {error}
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button
              label="Cancel"
              variant="secondary"
              disabled={isSaving}
              onPress={() => edit(null)}
            />
          </View>
          <View style={styles.action}>
            <Button
              label="Save note"
              loading={isSaving}
              disabled={!draft.trim()}
              onPress={() => save(draft)}
            />
          </View>
        </View>
        <ConfirmDialog
          visible={leave !== null}
          title="Discard your changes?"
          message="Your note has changes that are not saved."
          confirmLabel="Discard"
          cancelLabel="Keep editing"
          onConfirm={discardAndLeave}
          onCancel={() => setLeave(null)}
        />
      </>
    );
  }

  if (!savedNote) {
    return <Button label="Add a note" variant="secondary" onPress={() => edit('')} />;
  }

  return (
    <>
      <AppText style={styles.note}>{savedNote}</AppText>
      {error}
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label="Delete note"
            variant="secondary"
            loading={isSaving}
            onPress={() => setIsConfirming(true)}
          />
        </View>
        <View style={styles.action}>
          <Button
            label="Edit note"
            variant="secondary"
            disabled={isSaving}
            onPress={() => edit(savedNote)}
          />
        </View>
      </View>
      <ConfirmDialog
        visible={isConfirming}
        title="Delete this note?"
        message="This cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => save('')}
        onCancel={() => setIsConfirming(false)}
      />
    </>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    input: { minHeight: 120, textAlignVertical: 'top' },
    note: {
      padding: spacing.md,
      borderLeftWidth: 4,
      borderLeftColor: colors.accent,
      borderRadius: radius.sm,
      backgroundColor: colors.surface,
    },
    actions: { flexDirection: 'row', gap: spacing.md },
    action: { flex: 1 },
  }),
);
