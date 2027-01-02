# Documentation Style Guide

The docs under `docs/` explain how the main parts of the site are designed: how a board works, how skills work, how a team is stored. They are for someone who wants to understand the design before opening the code.

They are not a record of features. What a button does, which options a menu has and what changed last week are in the code and its history.

## When a doc changes

A feature adds nothing to the docs, however large it is. A doc changes only when a main part starts to work in a different way, so that what the doc says is no longer true. Then the sentence that is wrong is rewritten, and nothing is added at the end.

A new doc needs a new main part.

What a later reader of one file has to know goes in a comment in that file. A format that is stored or shared goes in [Saved Data and Links](./architecture/SAVED_DATA.md), the one page that gives exact shapes.

## What a doc says

1. What the part is for, and what makes it hard.
2. How the pieces fit together, usually with a diagram.
3. The ideas the design rests on, each in a few short paragraphs, with the reason where there is one.

Leave out:

- Features, options, buttons, sizes, limits and special cases
- Names of files, functions and fields, except a folder or a file the reader should open next
- Names of single heroes, artifacts or phantimals
- Code, and anything about the data pack's files
- Steps for a task, which go in [Getting Started](./CONTRIBUTING.md) when they are needed often

The test for every sentence: would it still be true after the next ten features? If not, it belongs in the code.

## Voice

Write as you would explain the design to a colleague at a whiteboard: plain words, short paragraphs, one idea in a sentence. Explain a term before using it. Describe the site as it is, with no "now" or "previously". Use a list only for things that are truly parallel, and no em dashes.

Give a reason only when it is known, from the code or from the owner. A likely reason is not a reason.

Diagrams are drawn with box characters and fit in 80 columns. Use one when three or more parts connect.

## Length

A doc stays under 1,500 words, and most need about 1,000 or fewer. `npm run check` names one that grows past that. Cut it back to the design instead of splitting it. Saved Data and Links is the exception.

## Before it lands

Check every claim against the code, and drop one you can't check. Every link must resolve. Run `npm run format`. The list of docs is in [AGENTS.md](../AGENTS.md).

Links in `CONTRIBUTING.md` start from the repository root (`/docs/architecture/GRID.md`), because GitHub also shows that page on the repository's front page.
