# AI usage

I used two AI tools for this assignment: **ChatGPT** and **Claude Code**. A substantial part of the code,
tests and documentation was written by Claude Code. This file explains what each tool did, what I did,
and one case where I corrected the output.

## What I used AI for

| Tool | Used for |
|---|---|
| ChatGPT | Planning, preparing prompts, technical guidance and troubleshooting |
| Claude Code | **Implementation:** the screens, navigation, Redux state, API requests, storage, notes and photos, and dark mode |
| Claude Code | **Testing:** writing and running the Jest tests, typecheck and lint, and testing the app in a browser |
| Claude Code | **Documentation:** the README, progress notes, demo script and this file, using the details I gave it |

From Phase 4 onwards, Claude Code also created the commits on my feature branches. I asked it to do this
with my Git identity.

## What I did

- Set the requirements and limits for each phase, such as keeping login tokens in SecureStore and keeping
  each account's favourites separate.
- Reviewed the progress and approved the checkpoints before the work continued.
- Gave the reasons for the key decisions in the [README](README.md#key-decisions). Claude Code helped
  with the wording.

## A case where I corrected the output

**What the AI did:** TheMealDB sends the cooking instructions as one block of text. In the first version
from Claude Code, every line became a numbered step. Some recipes have a heading such as "Notes" on its
own line, so the heading would have been numbered as a cooking step too.

**What I asked for:** headings such as "Notes" should not be numbered. The original text and order should
stay the same, with nothing invented or left out.

**Why:** "Notes" is not something the cook has to do. Numbering it changes the meaning of the original
recipe.

**What changed:** the old `toSteps` function was replaced by `toInstructions` in
[`src/features/recipes/instructions.ts`](src/features/recipes/instructions.ts). It finds lines that look
like headings, and the Details screen shows them in bold without a number.

| Before | After |
|---|---|
| 1. Bake for 20 minutes. | 1. Bake for 20 minutes. |
| 2. Notes | **Notes** |
| 3. Use less sugar if you like. | 2. Use less sugar if you like. |

This is a short example, not a real recipe. The tests are in
[`instructions.test.ts`](src/features/recipes/__tests__/instructions.test.ts).

The result is not perfect. TheMealDB does not mark its headings, so the app has to guess from how a line
is written. For example, "Almond filling" still gets a number.

## How the work was checked

- **Automated checks:** 203 Jest tests, TypeScript and ESLint pass.
- **Browser testing:** completed for the main features, including errors and both themes.
- **Physical Android phone:** still pending. The camera, gallery, permissions, SecureStore and app
  restarts have not been confirmed on a real device.

The full results and known limits are in [docs/PROGRESS.md](docs/PROGRESS.md).
