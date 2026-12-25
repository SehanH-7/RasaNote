import { toInstructions } from '../instructions';

/** Shows headings as "# Notes" and steps as "1 Mix.", which is easier to compare. */
const outline = (instructions: string | null) =>
  toInstructions(instructions).map(({ text, number }) => `${number ?? '#'} ${text}`);

describe('step markers', () => {
  // These are the styles found in real TheMealDB recipes.
  it.each([
    ['"step 1" lines', 'step 1\r\nMix.\r\n\r\nstep 2\r\nBake.'],
    ['number lines', '1\r\nMix.\r\n2\r\nBake.'],
    ['numbered sentences', '1. Mix.\r\n2) Bake.'],
    ['numbers without a space', '01.Mix.\r\n02.Bake.'],
    ['numbers without a full stop', '1 Mix.\r\n2 Bake.'],
    ['"STEP 1 -" prefixes', 'STEP 1 - Mix.\r\nSTEP 2 - Bake.'],
    ['checkbox lines', '▢\r\nMix.\r\n▢\r\nBake.'],
  ])('replaces %s with our own numbers', (_name, instructions) => {
    expect(outline(instructions)).toEqual(['1 Mix.', '2 Bake.']);
  });

  it('removes plain numbers when some lines have none', () => {
    expect(outline('1 Mix.\nRest it.\n2 Bake.')).toEqual(['1 Mix.', '2 Rest it.', '3 Bake.']);
  });

  it('keeps plain numbers that are not in order', () => {
    expect(outline('2 Eggs go in.\n1 Cup of milk is next.')).toEqual([
      '1 2 Eggs go in.',
      '2 1 Cup of milk is next.',
    ]);
  });

  it('keeps amounts at the start of a line', () => {
    expect(outline('1.5 cups of milk go in.\n2 eggs go next.\n180 g flour is last.')).toEqual([
      '1 1.5 cups of milk go in.',
      '2 2 eggs go next.',
      '3 180 g flour is last.',
    ]);
  });
});

describe('headings', () => {
  it.each(['Notes', 'Make the sauce:', 'STIR FRY', 'Prepare the Dough'])(
    'does not number "%s"',
    (heading) => {
      expect(outline(`Mix.\n${heading}\nBake.`)).toEqual(['1 Mix.', `# ${heading}`, '2 Bake.']);
    },
  );

  it.each([
    'Add the noodles to the wok',
    'Stir well.',
    'Preheat Oven to 180C',
    'Whisk the eggs, then slowly pour in the warm milk and the sugar while you stir:',
  ])('numbers the step "%s"', (step) => {
    expect(outline(`${step}\nBake.`)).toEqual([`1 ${step}`, '2 Bake.']);
  });

  it('treats the last line as a step, because a heading needs text after it', () => {
    expect(outline('Bake.\nEnjoy')).toEqual(['1 Bake.', '2 Enjoy']);
  });

  it('finds a heading that has a step marker', () => {
    expect(outline('STEP 1 - MAKE THE SAUCE\nMix.\nSTEP 2 - STIR FRY\nFry.')).toEqual([
      '# MAKE THE SAUCE',
      '1 Mix.',
      '# STIR FRY',
      '2 Fry.',
    ]);
  });
});

it('keeps lines in any alphabet', () => {
  expect(outline('බත් උයන්න.\nBake.')).toEqual(['1 බත් උයන්න.', '2 Bake.']);
});

it.each([null, '', ' \r\n '])('returns nothing for empty instructions (%p)', (instructions) => {
  expect(toInstructions(instructions)).toEqual([]);
});
