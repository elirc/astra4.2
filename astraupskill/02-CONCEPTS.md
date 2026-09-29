# Data invariants, revisions and external effects

A saved reminder contains `id`, `title` and `message`. Identity stays stable when its title changes. Titles are trimmed and bounded at 80 characters, message text at 500, and the library at 30 entries. IDs must be unique. These rules belong in the shared model because browser input attributes can be bypassed by a runtime message or hand-edited storage. Validation also covers durations, boolean settings, artwork choices, image data and timer state.

A draft is a proposal; an accepted snapshot is the last successfully stored value. Suppose two tabs load revision 7. Tab A changes a reminder and saves with `expectedRevision: 7`; the accepted revision becomes 8. Tab B submits its older proposal with 7. The model rejects it. It must not silently retry with 8, because that would turn a detected conflict into an overwrite. The UI retains B's proposal so the learner can copy it, reopen current data and decide how to merge.

The revision covers settings and the saved-message library together. This is intentionally conservative: unrelated edits may conflict. Timer start/pause commands do not increment it, so a running countdown does not continuously invalidate an editor. A future per-reminder version could reduce false conflicts, but would need a separate rule for settings and library limits. There is no single correct version scope independent of the application's invariants.

The browser adapter uses Web Locks to serialize cooperating same-origin tabs while it reads, validates and writes. A lock without a version check would still allow an old form to replace newer data. A version check without serialized read/check/write could let two simultaneous saves both win. Together they protect this local protocol; direct storage manipulation and other origins remain outside it.

The extension has another boundary: persistence versus side effects. Imagine the worker stores a running deadline successfully, then alarm creation fails. Returning only an ordinary save failure would mislead the UI about accepted data. Instead it returns the accepted snapshot with a warning; a later read checks and repairs the alarm. Likewise a saved break state can outlive a failed popup creation. This is reconciliation, not a durable outbox or an atomic transaction across Chrome APIs.

Chrome's [alarm API](https://developer.chrome.com/docs/extensions/reference/api/alarms) supports inspecting scheduled alarms; timing can be delayed, including by sleep. The code compares desired state with observed effects rather than relying on one initial scheduling call. In a server application the analogous design might store an outbox row in the same SQL transaction and process it separately. Implementing that design would require retries, ownership and deduplication beyond this project's current guarantees.

## Predict: what does `applyMessage` return or throw?

Write your answer before running `node --test tests/model.test.js`. Answers are in [06](06-SOLUTIONS-AND-REVIEW.md#predictions-from-02-and-03).

1. `applyMessage(snapshot, { type: 'read' })` when `snapshot` is `undefined`.
2. `applyMessage(snapshot, { type: 'settings', settings: {}, expectedRevision: snapshot.revision })`.
3. `applyMessage(snapshot, { type: 'preset', action: 'update', id, preset, expectedRevision: snapshot.revision - 1 })`.

