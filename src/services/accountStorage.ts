import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ZodType } from 'zod';

/**
 * Saves a list for each account with AsyncStorage. AsyncStorage is not
 * encrypted, so login tokens must stay in SecureStore (see tokenStorage.ts).
 */
export function createAccountList<T>(name: string, itemSchema: ZodType<T>) {
  /** Each account has its own key, so accounts on one phone never share data. */
  const keyFor = (userId: number) => `rasanote.${name}.${userId}`;

  let lastTask: Promise<unknown> = Promise.resolve();

  /**
   * Runs storage tasks one at a time. Without this, two quick taps could both
   * read the old list, and the second save would undo the first.
   */
  function inOrder<R>(task: () => Promise<R>): Promise<R> {
    const result = lastTask.then(task);
    lastTask = result.catch(() => {});
    return result;
  }

  /** Damaged text becomes an empty list, and damaged items are skipped. */
  function parse(saved: string | null): T[] {
    let items: unknown;
    try {
      items = JSON.parse(saved ?? '[]');
    } catch {
      return [];
    }
    if (!Array.isArray(items)) {
      return [];
    }
    return items.flatMap((item) => {
      const result = itemSchema.safeParse(item);
      return result.success ? [result.data] : [];
    });
  }

  /** Fails if the phone's storage cannot be read, which is different from an empty list. */
  const read = async (userId: number) => parse(await AsyncStorage.getItem(keyFor(userId)));

  return {
    load: (userId: number): Promise<T[]> => inOrder(() => read(userId)),

    /**
     * Changes the saved list and returns the new one. If reading fails, nothing
     * is written, so data we could not read is never replaced.
     */
    update: (userId: number, change: (items: T[]) => T[]): Promise<T[]> =>
      inOrder(async () => {
        const before = await read(userId);
        const after = change(before);
        if (after !== before) {
          await AsyncStorage.setItem(keyFor(userId), JSON.stringify(after));
        }
        return after;
      }),
  };
}
