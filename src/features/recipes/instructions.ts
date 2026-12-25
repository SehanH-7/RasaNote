import type { InstructionLine } from './types';

/** A line with only a step marker: "step 1", "1", "2." or "▢". The app shows its own numbers. */
const MARKER_LINE = /^(?:step\s*\d+|\d{1,2})?[\s.:)▢\u200b-]*$/i;

/** A marker before the text: "1. Mix", "01.Mix", "2) Mix" or "STEP 1 - Mix", but not "1.5 cups". */
const MARKER_PREFIX = /^(?:step\s*\d+[\s.:)-]*|\d+[.)](?!\d)\s*)/i;

const MAX_HEADING_LENGTH = 60;
const SMALL_WORDS = /^(?:a|an|and|for|in|into|of|on|or|the|to|with)$/;

/**
 * TheMealDB does not mark headings, so this looks for short lines written like
 * one: "Make the sauce:", "STIR FRY", "Notes" or "Prepare the Dough".
 */
function looksLikeHeading(text: string): boolean {
  if (text.length > MAX_HEADING_LENGTH) {
    return false;
  }
  if (text.endsWith(':')) {
    return true;
  }
  // Numbers and sentence punctuation suggest an instruction or an amount.
  if (/[\d.,;!?]/.test(text)) {
    return false;
  }
  const words = text.split(/\s+/);
  const isTitleCase = words.every(
    (word, index) => !/^[a-z]/.test(word) || (index > 0 && SMALL_WORDS.test(word)),
  );
  return words.length === 1 || isTitleCase;
}

/**
 * Some recipes write "1 Mix" without a full stop, which looks like an amount
 * such as "2 Eggs". So these numbers are removed only if they run 1, 2, 3...
 */
function removePlainNumbers(lines: string[]): string[] {
  const plainNumber = /^(\d+)\s+(?=[A-Z])/;
  const numbers = lines.flatMap((line) => plainNumber.exec(line)?.[1] ?? []);
  const isSequence = numbers.length > 1 && numbers.every((n, index) => Number(n) === index + 1);
  return isSequence ? lines.map((line) => line.replace(plainNumber, '')) : lines;
}

/**
 * Splits the instructions into headings and numbered steps. The wording and
 * order stay the same: only the original step markers are removed.
 */
export function toInstructions(instructions: string | null): InstructionLine[] {
  const lines = (instructions ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => !MARKER_LINE.test(line))
    .map((line) => line.replace(MARKER_PREFIX, ''));

  let number = 0;
  return removePlainNumbers(lines).map((text, index) => {
    // A heading introduces something, so the last line is always a step.
    const isHeading = index < lines.length - 1 && looksLikeHeading(text);
    return { text, number: isHeading ? null : ++number };
  });
}
