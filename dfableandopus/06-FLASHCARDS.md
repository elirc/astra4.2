# Flashcards: Interlude

36 pairs. Cover the right column, answer aloud, move a card to tomorrow only when you name the file too.

| Question | Answer |
|---|---|
| The one function allowed to change a snapshot | `applyMessage`, `extension/model.js:48` |
| The four top-level keys of a stored snapshot | `settings`, `state`, `revision`, `presets` (`extension/model.js:38`) |
| The helper that rejects unknown keys | `plain(value, keys, label)`, `extension/model.js:4`, throws `Invalid <label> fields.` |
| Line that compares expected against stored revision | `extension/model.js:59` |
| Exact conflict sentence | `Settings or saved messages changed elsewhere. Reopen this view before saving; your draft is preserved.` |
| Maximum saved messages | 30, `extension/model.js:30` |
| Saved-message ID format | `/^[a-zA-Z0-9_-]{1,80}$/`, duplicates rejected (`extension/model.js:33`) |
| Title and message length limits | title 80 chars trimmed non-empty, message 500 (`extension/model.js:34`) |
| Which message type does not bump the revision | `command`; the timer branch returns at `extension/model.js:56` without touching `revision` |
| Which two branches return `current.revision + 1` | settings (`:65`) and preset (`:76`) |
| Guard when the counter is exhausted | `extension/model.js:60`, `Settings revision is exhausted. Export for recovery.` |
| Empty settings patch | rejected at `extension/model.js:62`, `Settings patch is empty.` |
| How settings writes merge | `validateSettings({ ...current.settings, ...message.settings })`, `extension/model.js:63` |
| Allowed keys per message type | the map at `extension/model.js:51`: `read`, `command`, `settings`, `preset` |
| Behaviour on unparseable stored text | `parsePreview` throws `Saved preview data is unreadable. Export it before resetting; no data was changed.` (`extension/model.js:45`) |
| Behaviour when stored value is `null` | `normalize()` defaults, `extension/model.js:43` |
| Three preset actions | `create` (`:69`), `update` (`:70`), `delete` (`:73`) |
| Why `update` compares `preset.id` to `message.id` | identity cannot change, `extension/model.js:71` |
| Preview serialization primitive | `navigator.locks.request(key, ...)`, `src/app.js:26` |
| localStorage key | `interlude-v1`, `src/app.js:11` |
| How the app detects it is the extension | `Boolean(globalThis.chrome?.runtime?.id)`, `src/app.js:9` |
| Worker serialization primitive | `serial`, a promise chain at `extension/background.js:4` |
| The single accepting write in the worker | `await chrome.storage.local.set(accepted)`, `extension/background.js:33` |
| What runs after that write | `reconcile` in a try/catch, `extension/background.js:34-35` |
| Warning text on a post-write effect failure | `Timer data was saved, but an alarm or break window could not be synchronized. Reopen Interlude to retry.` |
| Alarm drift tolerance | 500 ms, `extension/background.js:11` |
| Why the desired alarm time is clamped | `Math.max(Date.now()+500, state.deadline)` avoids scheduling in the past (`extension/background.js:8`) |
| Orphan popup cleanup | remove the window and rethrow if storing its ID fails, `extension/background.js:18` |
| Cross-extension guard | `if (sender.id !== chrome.runtime.id) return false;`, `extension/background.js:46` |
| The only idempotent timer command | `elapsed`; it returns unchanged when not running or time remains (`extension/state.js:18`) |
| Why a snoozed period does not count | `snooze` sets `next.snoozed = true` (`extension/state.js:15`), checked at `:19` |
| Service status for a missing `If-Match` | 428, `service/server.js:30` |
| Service status for a stale version | 409, `service/server.js:34` |
| Service status for another owner's ID | 404, not 403, `service/server.js:22` |
| The conditional update statement | `UPDATE ... WHERE id = ? AND owner = ? AND version = ?`, `service/server.js:33` |
| Test proving one 200 and one 409 | `service/test/reminders.test.js:13`, two unawaited PUTs with `if-match: "1"` |
| Root test command and count | `npm test` = `node --test tests/*.test.js`, 39 passing per `astraupskill/VERIFICATION.md` |
| Browser suite command and count | `npm run test:browser`, 10 Chromium scenarios |
| Fallback when no Chromium channel is installed | `npx.cmd playwright test --grep-invert "unpacked extension"`, 9 of 10, not a full pass |
| Guarantees the project refuses to claim | no server database, no auth, no multi-user access control, no durable outbox (`astraupskill/VERIFICATION.md`) |
