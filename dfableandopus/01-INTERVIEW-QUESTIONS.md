# Interview questions on Interlude

30 questions, each marked **junior** or **mid**. Every technical answer names a file, symbol or line in this repository.

## Group A: screening

### A1. What does this application store, and in what shape? (junior)

One snapshot object with exactly four keys, enforced by `plain(data,['settings','state','revision','presets'],'stored snapshot')` in `normalize` at `extension/model.js:38`. `settings` holds timer configuration, artwork and the active reminder text; `state` holds the timer phase and counters (`validateState`, line 17); `revision` is one integer counter; `presets` is the saved-message library, at most 30 entries (line 30), each `{ id, title, message }` (line 32). It is stored as one value, under `localStorage` key `interlude-v1` (`src/app.js:11`) in preview and `chrome.storage.local` in the extension (`extension/background.js:5`).

### A2. Walk me through the request path from a form submit to persisted data. (junior)

Take the saved-message form. The submit handler at `src/app.js:210` builds `{type:'preset',action:...,id,preset,expectedRevision:presetRevision}` and calls `send` (line 21), which picks a transport. In preview it takes a Web Lock on the same key (line 26), reads and parses storage with `localRead`, calls `applyMessage`, and only then writes with `localStorage.setItem` (line 32). In the extension it sends a runtime message to the listener at `extension/background.js:45`, which queues it with `serial` into `handle` (line 37). On success the UI adopts the returned snapshot at `src/app.js:37`; on failure the error goes into `#preset-error` (line 213) and typed values stay put.

### A3. Where is the validation boundary, and why there? (junior)

`extension/model.js`. `applyMessage` at line 48 is the only way to change a snapshot, and it normalizes the current value first (line 50). Validation lives in the shared model rather than the DOM because the same rules must hold for a runtime message from another page and for hand-edited storage; `maxlength="80"` on the input at `src/app.js:193` is a convenience, not a guarantee. `tests/worker-reliability.test.js:17` proves the worker rejects `{fullscreen:'false'}` and writes nothing.

### A4. What is `revision` and who increments it? (junior)

One optimistic-concurrency counter for the whole snapshot. `applyMessage` compares `message.expectedRevision !== current.revision` at `extension/model.js:59` and throws if they differ. Accepted settings and preset writes return `revision: current.revision + 1` (lines 65 and 76). Timer commands deliberately do not increment it: the `command` branch at line 56 leaves `revision` untouched, so a running countdown does not invalidate an open editor. `tests/model.test.js:14` asserts that.

### A5. Is unknown-field rejection a real thing here or just style? (mid)

Real, and it is the first check. `plain(value, keys, label)` at `extension/model.js:4` throws on any key outside the allow list, and `applyMessage` looks up permitted keys per message type in the map at line 51, so `{type:'command',command:'start',settings:{focus:1}}` throws `Invalid message fields.` (`tests/model.test.js:22`). A misspelled or future field never gets silently half-supported.

### A6. How does the app avoid rendering user text as HTML? (junior)

Cards are built with `document.createElement` and `textContent`: `heading.textContent = preset.title` and `text.textContent = preset.message` at `src/app.js:199-200`; the preview uses `$('#preview-message').textContent` at `src/app.js:82`. `tests/browser/interlude.spec.js:10` saves `Drink water. <b>Just text.</b>` and asserts `#preview-message b` has count 0.

### A7. What are the two transports and why do they need the same response shape? (junior)

`extension = Boolean(globalThis.chrome?.runtime?.id)` at `src/app.js:9` selects them. Both must return a normalized snapshot because the UI destructures it unconditionally at `src/app.js:37`. The worker calls `normalize(next)` before writing (`extension/background.js:33`) and returns `read()` (line 25); the preview does the same at `src/app.js:31`.

## Group B: deep dive

### B1. The course's worked change adds a saved-message library. What was the concurrency bug it had to avoid? (mid)

Lost update. Two tabs load revision 7; A saves and the stored revision becomes 8; B submits its older form. The naive fix is for the client to reread the revision and retry with 8, which silently overwrites A. The code refuses instead: `extension/model.js:59` throws `Settings or saved messages changed elsewhere. Reopen this view before saving; your draft is preserved.` The client never rewrites `expectedRevision`; it renders the message in `#preset-error` (`src/app.js:213`) and leaves the textarea alone. `tests/browser/interlude.spec.js:20` checks both halves: the loser's error contains `changed elsewhere` and its textarea still holds `Stale library edit`.

### B2. Why does the preview need both a Web Lock and a revision check? Is one enough? (mid)

Neither alone is sufficient. The lock at `src/app.js:26` serializes read/check/write for cooperating same-origin tabs, but without a version check a tab that acquires the lock late would still overwrite newer data with an old form. The version check without serialization would let two saves read revision 7, both pass the comparison at `extension/model.js:59`, and both write. Together they cover cooperating tabs at one origin. They do not cover another origin or a direct `localStorage` write from devtools, a limit stated in `astraupskill/VERIFICATION.md`.

### B3. What breaks if you delete line `extension/model.js:59`? (mid)

Every stale save wins. `tests/model.test.js:12` and `:19` fail immediately, as does `tests/worker-reliability.test.js:16`, which asserts two same-revision writes produce exactly one error and `stored.revision === 1`. Browser scenarios 3 and 4 turn red. The line's position also matters: revision is checked before create, update or delete does any work.

### B4. Explain the storage-versus-effects split in the worker. (mid)

`synchronize` at `extension/background.js:27` performs exactly one accepting write, `await chrome.storage.local.set(accepted)` at line 33, then calls `reconcile` inside a try/catch at lines 34-35. A failure before the write propagates as an ordinary error, so no alarm or window exists (`tests/worker-reliability.test.js:19` asserts `stored` is still `{}` and `created.length === 0`). A failure after it returns the freshly read snapshot plus `warning: 'Timer data was saved, but an alarm or break window could not be synchronized. Reopen Interlude to retry.'` The UI prints that warning at `src/app.js:133`.

### B5. `reconcile` runs on every read. Why is that not a bug? (mid)

Because it compares desired state with observed effects instead of re-creating them blindly. `extension/background.js:8` computes the desired alarm time, line 9 reads the existing alarm, and line 11 clears and recreates only when there is no alarm or the drift exceeds 500 ms. The break window is created only when `chrome.windows.get(state.breakWindow)` rejects (lines 13-14). `tests/worker-reliability.test.js:24` sends two reads and asserts `created.length === 1`.

### B6. Walk me through the orphan-window cleanup. What is the honest limit? (mid)

`reconcile` creates the popup, assigns `state.breakWindow = win.id`, then persists (`extension/background.js:15-17`). If that persist throws, the catch at line 18 removes the window it just created and rethrows, so a window whose ID nobody stored does not linger. `tests/worker-reliability.test.js:22` injects a failure on the second write and asserts `windows.size === 0`, `removed` equals `[1]`, and the next read creates window 2. The honest limit, stated in `astraupskill/VERIFICATION.md`: if that cleanup `remove` itself fails, the `.catch(()=>{})` on line 18 swallows it so the original storage error is reported, and orphan cleanup is best effort.

### B7. Why is the revision scope the whole snapshot rather than per reminder? (mid)

A deliberate conservative choice. One counter means an artwork change can conflict with an unrelated saved-message edit, which `astraupskill/02-CONCEPTS.md` admits produces false conflicts. The benefit: library limits and settings invariants are checked against one baseline, so the 30-entry cap at `extension/model.js:30` cannot be bypassed by two tabs that each saw 29. The server port takes the opposite trade with `version` per row (`service/schema.sql:6`), where a cross-row limit would need its own transaction.

### B8. Settings writes are patches. Show me where and say why it matters. (mid)

`applyMessage` merges at `extension/model.js:63` with `validateSettings({ ...current.settings, ...message.settings })`, after refusing an empty patch at line 62. Callers send only what they changed: `{ message: ... }` from the reminder form (`src/app.js:172`), `{ shuffle: ... }` from the toggle (`src/app.js:178`). A whole-object write from the message form would also revert an artwork change made in another view. Patches and optimistic concurrency solve different halves of the lost-update problem.

### B9. How does the server port express the same rule, and what status codes does it use? (mid)

`service/server.js:29-36`. A `PUT` without a parseable `If-Match: "<n>"` is rejected with 428 (line 30). The update is a conditional `UPDATE ... WHERE id = ? AND owner = ? AND version = ?` at line 33, which checks and increments in one statement. If `result.changes === 0`, line 34 distinguishes 409 (row exists, version stale) from 404 (no such row for this owner). Success returns 200 with `etag: "<expected+1>"` (line 35). `POST` returns 201 with `etag: "1"` (line 27), `DELETE` returns 204 or 404 (line 37), invalid bodies 400 (line 24), a missing `x-owner` header 401 (line 17).

### B10. How is the competing-write behavior actually proven on the server side? (mid)

`service/test/reminders.test.js:13` fires two PUTs at the same row with the same `if-match: "1"` without awaiting the first, then asserts the sorted statuses are `[200, 409]`, the row's `version` is 2, and the surviving `message` belongs to whichever call got the 200 (lines 19-24). SQLite's write transaction serializes the two `UPDATE` statements, so exactly one sees `version = 1`. `astraupskill/05-PRACTICE.md` item 4 demands a real database test for this reason.

### B11. What stops another extension from driving your worker? (mid)

`extension/background.js:46`: `if (sender.id !== chrome.runtime.id) return false;` returns before any read or write. `tests/worker-reliability.test.js:26` calls the listener with `{id:'other-extension'}` and asserts the return value is `false`, no reply was sent and `writes` is 0.

### B12. Corrupt stored data: what happens and why is that the right call? (mid)

`parsePreview` at `extension/model.js:42` separates three cases: `null` returns defaults (line 43); unparseable text throws `Saved preview data is unreadable. Export it before resetting; no data was changed.` (line 45); parseable but structurally wrong falls through to `normalize` and throws `Invalid ...`. Nothing is auto-reset. The reset button at `src/app.js:222` requires a confirm and compare-and-swaps inside the lock at line 224. Scenario 6 (`tests/browser/interlude.spec.js:25`) exports the literal `{broken` bytes and asserts a dismissed confirm leaves them in place.

## Group C: behavioral (STAR)

### C1. Tell me about a time you chose to fail loudly instead of recovering silently. (junior)

**S** The saved-message library added a second writer to a snapshot two tabs can hold open. **T** Decide what happens when a save arrives against an old revision. **A** I made `applyMessage` throw at `extension/model.js:59` and kept the client from rewriting `expectedRevision`; the error renders next to the form at `src/app.js:213` and `clearPreset` is not called on that path, so typed values survive. **R** Browser scenario 4 passes with the loser's textarea still holding `Stale library edit`, alongside 18 model cases in the 39-test Node run.

### C2. Describe a risk you found by writing a test rather than by reading code. (mid)

**S** The worker creates a break window and then stores its ID, two operations that can fail independently. **T** Prove the app does not leak a popup nobody can close. **A** I built a fake `chrome` surface with injectable faults (`tests/worker-reliability.test.js:5-11`) and failed the second storage write, forcing the cleanup path at `extension/background.js:17-18`. **R** The test asserts `windows.size === 0`, `removed` equals `[1]`, and a later read opens window 2. Twelve reliability cases now run in the same `npm test`.

### C3. Tell me about a limit you documented instead of hiding. (mid)

**S** The worker's promise queue and the preview's Web Lock look like locking, so the app could easily be called concurrency-safe. **T** State exactly what is guaranteed. **A** I wrote the scope into `astraupskill/VERIFICATION.md`: the queue covers cooperating messages in that worker, Web Locks cover cooperating tabs at one origin, direct storage writers bypass the protocol, no durable outbox exists. **R** That page maps all ten Chromium scenarios to the behavior each guards and records the SQL and outbox work as proposed, not delivered.

### C4. When did evidence change your design? (mid)

**S** After building `reconcile` I needed to know whether repeated reads were safe. **T** Verify idempotence rather than assume it. **A** I wrote `repeated reads do not duplicate a live break window or stable alarm` (`tests/worker-reliability.test.js:24`) and added the 500 ms drift tolerance at `extension/background.js:11`. **R** Two consecutive reads leave `created.length` at 1 and the scheduled count unchanged; the real-Chromium scenario at `tests/browser/interlude.spec.js:41` then confirmed `alarm.scheduledTime` equals the stored `state.deadline`.

### C5. A reviewer disagrees with a decision you made. Walk me through it. (mid)

**S** A reviewer wanted per-reminder versions to stop unrelated edits conflicting. **T** Decide from the invariants. **A** The 30-entry cap at `extension/model.js:30` is checked against one baseline, so a per-row version needs its own rule for library size; I kept the snapshot revision and put the per-row form in the server port (`service/schema.sql:6`). **R** Both designs exist side by side and `astraupskill/08-SERVER-PORT.md` maps them row by row.

## Group D: follow-ups an interviewer asks next

### D1. You said the revision check is before the action. Prove it. (mid)

Line 59 is the revision comparison, line 60 the overflow guard, and the first touch of `presets` is `structuredClone(current.presets)` at line 67. Nothing between them writes.

### D2. You said nothing is mutated. Does `applyMessage` mutate its input? (mid)

No. `normalize` rebuilds a fresh object (`extension/model.js:40`), `validateState` clones (line 18), and the preset branch clones before editing (line 67). `tests/model.test.js:6` serializes the input before and after `normalize` and asserts the string is unchanged; `tests/model.test.js:15` mutates the returned preset and asserts the source is untouched.

### D3. You mentioned 39 tests. Which command, and what is in them? (junior)

`npm test`, which is `node --test tests/*.test.js`. Six timer cases in `tests/timer.test.js`, three original worker cases in `tests/background.test.js`, eighteen model cases in `tests/model.test.js`, twelve reliability cases in `tests/worker-reliability.test.js`. The browser suite is separate: `npm run test:browser`.

### D4. If the 10th browser scenario cannot run on my laptop, what do you tell me? (mid)

It loads the unpacked extension and needs a Chromium channel. `astraupskill/04-TESTING-AND-DEBUGGING.md` gives the fallback `npx.cmd playwright test --grep-invert "unpacked extension"` and what 9/10 means: every page-level behavior verified, real-alarm reconciliation not verified on that machine. I would not report 9/10 as a full pass.

### D5. Your alarm repair depends on `chrome.alarms.get`. What if it is absent? (mid)

`extension/background.js:9` guards with `chrome.alarms.get ? ... : null`, and line 10 then clears unconditionally when `!chrome.alarms.get`, because without an inspection API the code cannot tell a stale alarm from a correct one. It degrades toward clearing, not toward duplicate alarms.

### D6. You claim the timer is deterministic in tests. How? (junior)

`transition` takes `now` as a defaulted parameter (`extension/state.js:6`) and `applyMessage` threads it through (`extension/model.js:48`, used at line 56). `tests/timer.test.js:4` pins `now` to a fixed date and asserts exact millisecond values such as `3510000`.
