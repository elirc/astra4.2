# Take-home: archive a saved message

Budget 3 to 4 hours. Work in a branch off this repository. You may not add a runtime dependency.

## The brief

Interlude's saved-message library holds up to 30 reminders (`extension/model.js:30`). Users who curate a long library want to keep an old reminder without it crowding the list. Add an **archive** flag to a saved message.

Required behaviour:

1. A saved message carries a boolean `archived`, defaulting to `false` for every record that does not have one (existing stored snapshots must keep loading).
2. Two new actions on the existing `preset` message: `archive` and `restore`, both carrying `id` and `expectedRevision`, both refusing a missing identity the way `delete` does at `extension/model.js:74`.
3. The cap stays at 30 **total** records. Archiving does not free a slot. State that rule in your submission and make a test prove it.
4. In `src/app.js`, `renderPresets` (line 196) shows unarchived cards by default with an Archive button beside Edit and Delete, and a toggle reveals archived cards with a Restore button instead of Archive. Archived cards keep the Use button.
5. Mirror the rule in the service: `service/server.js` gains `archived INTEGER NOT NULL DEFAULT 0` on the `reminders` table and honours `archived` on `PUT`, keeping the conditional `UPDATE ... AND version = ?` at line 33 as the only write path. `GET /reminders` returns unarchived rows unless the request carries `?archived=1`.

## Acceptance criteria

- `applyMessage` remains the only function that changes a snapshot. The new keys are added to the `preset` entry of the allow-list map at `extension/model.js:51`; an `archive` message carrying an extra field still throws `Invalid message fields.`
- The revision comparison at `extension/model.js:59` runs before either new branch touches `presets`, and both accepted branches return `revision: current.revision + 1`, like lines 65 and 76.
- `validatePresets` (line 29) accepts `archived` in the `plain(preset, ...)` allow-list on line 32 and rejects a non-boolean.
- A snapshot stored before this change (no `archived` key anywhere) loads without error and reports every record as unarchived.
- Archiving does not touch `settings.message`. The active reminder is independent, the property browser scenario 2 already guards.
- On the service: `PUT` without `If-Match` still returns 428 (`service/server.js:30`), a stale `If-Match` still returns 409 (line 34), another owner still gets 404 (line 22).
- No existing test is edited. The 39 Node tests and the 2 service tests keep passing.

## What to submit

A branch plus a `NOTES.md` of at most one page containing: the cap decision and why, what you did about snapshots written before the change, one thing you would do differently with another day, and the exact output of the commands below.

```powershell
npm run build          # required: extension/app.js is generated from src/
npm test               # node --test tests/*.test.js  -> 39 existing + yours
cd service; npm test   # node --test test/*.test.js   -> 2 existing + yours
npm run test:browser   # playwright, 10 existing scenarios + yours
```

New tests belong in the existing files: model cases in `tests/model.test.js`, worker persistence in `tests/worker-reliability.test.js`, the service case in `service/test/reminders.test.js`, and one scenario appended to `tests/browser/interlude.spec.js`. If your machine has no Chromium channel, run `npx.cmd playwright test --grep-invert "unpacked extension"` and say so in `NOTES.md`; nine of ten is not a full pass.

## Grading rubric

| Criterion | Strong | Weak |
|---|---|---|
| Validation placement | `archived` added to the allow-lists at `extension/model.js:32` and `:51` and type-checked in `validatePresets`; unknown fields still throw | Validation added in the submit handler in `src/app.js`, leaving the worker path open |
| Concurrency | Both new actions sit after the check at line 59 and increment the revision; a test fires two same-revision archives and asserts one error, like `tests/worker-reliability.test.js:16` | New branch returns `{ ...current, presets }` without a revision bump, so the next stale write is accepted |
| Backward compatibility | Missing `archived` normalized to `false` inside `validatePresets`, proven on a snapshot literal with no such key | Old snapshots throw `Invalid saved message fields.`, or the code silently drops presets it cannot read |
| Cap reasoning | The 30-entry limit at line 30 still counts archived rows, tested with 30 records, and the decision is argued in `NOTES.md` | Archived rows excluded from the cap with no test and no note, so two tabs can push the library past 30 |
| Service parity | Schema gains a defaulted column, list filtering is a `WHERE` clause with `AND owner = ?`, and the competing-PUT test still asserts `[200, 409]` | `archived` handled with a second non-conditional `UPDATE`, bypassing the version check |
| Tests | New cases in the existing files, one browser scenario, all commands' output pasted | Tests only for the happy path, or an existing assertion loosened to make room |
| UI honesty | Failures render into `#preset-error` like `src/app.js:204` and the typed draft survives | Error swallowed in a `catch {}`, so a rejected archive looks like it worked |

## Reviewer's notes

The first thing read is the diff of `extension/model.js`. If a new branch returns before `validatePresets(presets)` on line 76, or omits `revision: current.revision + 1`, that decides the review on its own; the same two mistakes are the planted defects in `03-CODE-READING-DRILL.md`.

The second is the tests. A submission adding a branch and no case in `tests/model.test.js` reads as unfinished, regardless of how the UI looks. Reviewers look for one negative case per new failure mode: missing identity, non-boolean `archived`, extra field, stale revision.

Third is migration safety, on both sides. In the model, whether a pre-change snapshot still loads. In SQL, whether the new column is nullable or defaulted; `ALTER TABLE ... ADD COLUMN archived INTEGER NOT NULL DEFAULT 0` is safe, a `NOT NULL` with no default is not, and `service/schema.sql` is created with `CREATE TABLE IF NOT EXISTS`, so editing that file alone does not migrate an existing `reminders.sqlite`. Say which you did.

Last is the error path in the UI. Interlude's convention is that a rejected write leaves the user's typed text alone and prints the model's sentence next to the form; a submission that closes the editor or clears fields on failure has lost the point of the revision check.
