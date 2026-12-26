import { hasUnsavedNote } from '../noteDraft';

describe('hasUnsavedNote', () => {
  it.each([
    ['not editing', null, 'Less salt'],
    ['opened a new note but typed nothing', '', ''],
    ['typed only spaces in a new note', '  \n', ''],
    ['opened a saved note without changing it', 'Less salt', 'Less salt'],
    ['added only a space at the end', 'Less salt ', 'Less salt'],
  ])('is false when the user has %s', (_case, draft, saved) => {
    expect(hasUnsavedNote(draft, saved)).toBe(false);
  });

  it.each([
    ['typed a new note', 'Less salt', ''],
    ['changed a saved note', 'More salt', 'Less salt'],
    ['cleared a saved note', '', 'Less salt'],
  ])('is true when the user has %s', (_case, draft, saved) => {
    expect(hasUnsavedNote(draft, saved)).toBe(true);
  });
});
