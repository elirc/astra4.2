# Practice toward a mid-level CRUD application

The following changes are exercises, not delivered features. Start each in a separate working branch or copy, preserve the existing tests and write acceptance criteria before implementation. Use synthetic reminders and a disposable browser profile. Finish a small vertical change before attempting a server rewrite.

## 1. Search the saved-message library

Add a labeled search field that filters cards by title and message without modifying stored data. For example, Water and Walk should both match `wa`, while `sip` matches only Water's text. Decide how whitespace and case are handled. Clearing the query restores every card. An empty result should explain that no reminders match, not claim the library is empty. Evidence: model or small pure-filter tests plus one browser scenario proving that clearing the search restores a hidden card after reload-independent filtering.

## 2. Duplicate a reminder safely

Add Duplicate to each card. Copy the text, choose a new UUID and propose a distinct title in the editor. Require the learner to save rather than silently adding a record. The thirty-entry limit still applies at acceptance time; two tabs cannot bypass it by both seeing twenty-nine records. Evidence: canceled duplication creates nothing, the new item has another identity, editing the copy preserves the original, and a stale save keeps its proposal.

## 3. Improve conflict recovery

Show the current server-equivalent snapshot beside the preserved draft after a conflict. Let the user choose which text to keep and explicitly submit a new command against the freshly displayed revision. Do not automatically change `expectedRevision` and retry. Acceptance: another intervening edit can cause a second conflict without losing either proposal. Include a test where the selected record was deleted elsewhere, since merging an update into a missing identity needs a product decision.

## 4. Design a local HTTP and SQL version

Move reminders into a small service with collection and item routes. Propose tables for reminders and owner settings, row versions, bounded text checks and a migration from browser exports. Describe response bodies and status codes for invalid data, missing IDs and stale versions. Implement transactions around constraints spanning several rows. Keep the timer's clock-driven model separate from transport. Evidence must include real database integration tests for two competing updates and an update after deletion; an in-memory mock cannot demonstrate SQL concurrency.

## 5. Add ownership and a reliable job boundary

Only after the local service works, derive the owner from authenticated server context. Test that one owner cannot read or mutate another owner's reminders even with a known ID. If server-side notifications are added, commit an outbox item with the relevant database change, then deliver with a stable event identity. Explain duplicate delivery and retry policy. This is a larger capstone: do not describe it as a small validation patch or assume Chrome's local worker queue supplies those guarantees.
