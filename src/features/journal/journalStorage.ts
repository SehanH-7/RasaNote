import { z } from 'zod';

import { createAccountList } from '@/services/accountStorage';

const journalEntrySchema = z.object({
  recipeId: z.string().min(1),
  /** Empty when there is only a photo. */
  noteText: z.string(),
  /**
   * Only the file name. The full path can change when the app is updated, so it
   * is worked out each time. The pattern keeps the name inside our own folder.
   */
  photoName: z
    .string()
    .regex(/^[\w-]+\.\w+$/)
    .nullable()
    .catch(null),
  createdAt: z.number().catch(0),
  updatedAt: z.number().catch(0),
});

/** The user's note and photo for one favourite recipe. */
export type JournalEntry = z.infer<typeof journalEntrySchema>;

export type JournalChange = Partial<Pick<JournalEntry, 'noteText' | 'photoName'>>;

const savedJournal = createAccountList('journal', journalEntrySchema);

export function loadEntries(userId: number): Promise<JournalEntry[]> {
  return savedJournal.load(userId);
}

/**
 * Changes the note, the photo or both, and leaves the rest as it was. An entry
 * with no note and no photo is removed. `oldPhoto` is a photo that is no longer
 * used, so its file can be deleted.
 */
export async function updateEntry(
  userId: number,
  recipeId: string,
  change: JournalChange,
): Promise<{ entries: JournalEntry[]; oldPhoto: string | null }> {
  let oldPhoto: string | null = null;

  const entries = await savedJournal.update(userId, (saved) => {
    const now = Date.now();
    const before = saved.find((entry) => entry.recipeId === recipeId);
    const after: JournalEntry = {
      recipeId,
      noteText: '',
      photoName: null,
      createdAt: now,
      ...before,
      ...change,
      updatedAt: now,
    };
    if (before?.photoName && before.photoName !== after.photoName) {
      oldPhoto = before.photoName;
    }

    const isEmpty = !after.noteText && !after.photoName;
    if (isEmpty && !before) {
      return saved;
    }
    const others = saved.filter((entry) => entry !== before);
    return isEmpty ? others : [after, ...others];
  });

  return { entries, oldPhoto };
}
