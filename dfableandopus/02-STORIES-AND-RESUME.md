# Stories, bullets, spoken summary

## Story 1: a reminder library without lost updates

**Situation.** Interlude stored one active reminder. The change was a library of reusable reminders edited in the settings view, in a preview that can be open in several tabs.

**Task.** Add create, update and delete without letting an old form overwrite newer data, and without discarding typed text on conflict.

**Action.** I extended the single write function rather than adding a second path: `applyMessage` in `extension/model.js:48` gained a `preset` type with `create`, `update` and `delete` branches (lines 68 to 75), all after the revision comparison at line 59. `update` refuses an identity change (line 71) and a missing row (line 72); `create` refuses a duplicate ID (line 69). The form captures the revision when the user first types (`src/app.js:209`), and the failure path writes the error into `#preset-error` without clearing fields (line 213).

**Result.** 18 model cases pass, plus browser scenario `stale saved-message edit conflicts instead of replacing a newer revision`, which asserts the loser's textarea still holds `Stale library edit` while the winner's text is stored. All 39 Node tests and 10 Chromium scenarios passed with no retries or skips.

## Story 2: reporting partial success

**Situation.** An accepted write to `chrome.storage.local` is followed by external effects: a `chrome.alarms` deadline and a break popup. Those fail independently of the write.

**Task.** Make the failure legible instead of a generic save error that lies about acceptance.

**Action.** `synchronize` at `extension/background.js:27` does one accepting write at line 33, then calls `reconcile` in a try/catch (lines 34 to 35). The catch returns the freshly read snapshot plus a `warning`, surfaced at `src/app.js:133`. `reconcile` compares desired against observed: it rebuilds the alarm only when drift exceeds 500 ms (line 11), and opens a popup only when `chrome.windows.get` rejects (lines 13 to 14).

**Result.** Twelve worker-reliability cases cover the injected faults. `tests/worker-reliability.test.js:20` asserts the warning matches `/was saved/`, the deadline is stored, and one later read repairs the alarm with no warning. The unpacked-extension scenario confirmed it on real Chrome APIs: `alarm.scheduledTime` equals stored `state.deadline` (`tests/browser/interlude.spec.js:41`).

## Story 3: the concurrency rule ported to HTTP and SQL

**Situation.** The course claimed the local revision rule transfers to a server, easy to assert and hard to prove.

**Task.** Build the smallest service that demonstrates it, proven with concurrency rather than a mock.

**Action.** I wrote `service/` on `node:http` and `node:sqlite`: a `reminders` table with `version INTEGER NOT NULL DEFAULT 1` and bounded-text CHECKs (`service/schema.sql:4-6`), and a conditional `UPDATE ... WHERE id = ? AND owner = ? AND version = ?` at `service/server.js:33`. The route returns 428 without `If-Match` (line 30), then distinguishes 409 from 404 by re-querying when zero changes occurred (line 34).

**Result.** `service/test/reminders.test.js` passes 2 of 2 against real in-memory SQLite. The first case fires two unawaited PUTs with the same `If-Match: "1"` and asserts sorted statuses `[200, 409]`, `version` 2 and the winner's message on the row. Root `npm test` stayed at 39 of 39.

## Resume bullets

- Designed the single write boundary for a local-first Chrome extension: one pure `applyMessage` validating every command, rejecting unknown fields and enforcing optimistic concurrency, under 18 unit tests.
- Added CRUD for a 30-entry reminder library across two transports (`localStorage` under a Web Lock, a Chrome service worker) behind one validation module and one response shape.
- Built a 12-case fault-injection suite with a fake Chrome API proving failures before persistence create no side effects and failures after it return accepted data plus a warning.
- Made external-effect repair idempotent by reconciling desired against observed alarm and window state, verified by an unpacked-extension Playwright scenario checking `chrome.alarms` against stored deadlines.
- Ported the concurrency rule to a zero-dependency `node:http` and `node:sqlite` service with per-row versions and `If-Match`, proven by a two-concurrent-PUT test asserting one 200 and one 409.

## 60-second spoken summary

Interlude is a focus timer that opens an art break, shipped as a Chrome extension with a browser preview. The interesting part is the write path. Exactly one function can change stored data, `applyMessage`, and it is pure: it validates the command, refuses unknown fields, compares an expected revision against the stored one, and returns a candidate without touching storage. Two transports adopt it. The browser does read, check and write inside a Web Lock. The extension worker serializes messages, does one storage write, then reconciles external effects like the alarm and the break window. If the write succeeds and the effect fails, it returns the saved data with a warning instead of pretending the save failed, and a later read repairs the effect. I proved that with 39 Node tests, twelve injecting Chrome API failures, and ten Chromium scenarios, one loading the real unpacked extension. Then I ported the rule to HTTP and SQLite: two simultaneous PUTs resolve to one 200 and one 409.

## What I would do next

Practice item 3 in `astraupskill/05-PRACTICE.md`: conflict recovery that shows the current snapshot beside the preserved draft and makes the user resubmit against the fresh revision, including when the record was deleted elsewhere. Today the app preserves the draft but never shows what it lost to. Then item 5: replace the `x-owner` stand-in at `service/server.js:11` with a session, keep every `AND owner = ?` predicate, and add a `jobs` table written in the reminder's transaction. That is the outbox `astraupskill/VERIFICATION.md` refuses to claim exists today.
