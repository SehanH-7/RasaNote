/**
 * True when leaving now would lose typed text. `draft` is null when the note is
 * not being edited. Outer spaces are ignored, because saving removes them too.
 */
export function hasUnsavedNote(draft: string | null, savedNote: string): boolean {
  return draft !== null && draft.trim() !== savedNote.trim();
}
