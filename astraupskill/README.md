# Learn CRUD and failure handling through Interlude

Interlude gives you a small, visible application in which a save has consequences beyond changing a label. It stores timer settings, reusable reminders and a deadline; the extension also creates alarms and break windows. Your learning target is to explain how a proposal becomes accepted data, how a stale proposal fails, and how a later read repairs an external effect. Those skills transfer directly to a CRUD web application with a database and background jobs.

Begin with the root [setup guide](../README.md), then open the preview. Create a saved message called Water with text Take a sip. Edit its title to Hydrate, use it, save the active message and delete the library entry. Reload. The active reminder remains because it is a copied value, not a foreign-key reference. Explain this behavior before reading the implementation: the product decision determines the data relationship.

Read these lessons in order:

1. [Codebase map](01-CODEBASE-MAP.md): find the UI, pure model, timer transitions and storage adapters.
2. [Concepts](02-CONCEPTS.md): compare drafts, revisions, validation and committed side effects.
3. [Worked change](03-WORKED-CHANGE.md): trace saved-message creation through both persistence paths.
4. [Testing and debugging](04-TESTING-AND-DEBUGGING.md): distinguish model evidence, simulated worker failures and real browser behavior.
5. [Practice](05-PRACTICE.md): build progressively harder changes with explicit acceptance criteria.
6. [Solutions and review](06-SOLUTIONS-AND-REVIEW.md): compare your reasoning after trying the exercises.
7. [Trace lab](07-TRACE-LAB.md): reproduce a conflict and an interrupted effect deliberately.
8. [Verification](VERIFICATION.md): understand exactly what was tested and what remains unproven.

Allow a first session for running and tracing, a second for model tests, and later sessions for the exercises. Progress depends on the evidence you produce, not elapsed hours. Before advancing, show a reviewer one successful save, one rejected save that preserves its draft, and one saved operation whose external effect needs repair. Use the browser storage inspector only with this isolated learning profile.

The implemented app remains local. The HTTP API, SQL model and authentication described in later exercises are proposed extensions. You are ready to move toward mid-level work when you can describe their transaction boundaries, authorization decisions and failure responses without claiming the current local version already provides them. Keep a short engineering journal containing your prediction, observed result and explanation for each failure experiment.

Chapter 08, [08-SERVER-PORT.md](08-SERVER-PORT.md), scaffolds practice items 4-5 as a runnable `service/` (HTTP + SQLite, per-row versions, a competing-PUT test).

## Prerequisites and glossary

**Prerequisites:** JavaScript modules and `async`/`await`, browser storage, and reading a small Node test file. Chapter 08 adds a server port, so basic HTTP status codes help but are introduced there.

| Term | Meaning here | Where in this project |
|---|---|---|
| snapshot | The whole stored value read at once: settings, timer state, revision and presets. | `normalize` in `extension/model.js` |
| message | The only way to change a snapshot: a typed command the model applies. | `applyMessage(snapshot, message)` in `extension/model.js` |
| expectedRevision | The revision a form was opened from, sent back with the change. | the `settings` and `preset` message keys in `applyMessage`, `extension/model.js` |
| revision | The counter raised by one on every accepted write. | `revision: current.revision + 1` in `applyMessage`, `extension/model.js` |
| stale proposal | A save whose expected revision no longer matches; refused, and the draft is kept. | the revision comparison in `applyMessage`, `extension/model.js` |
| timer transition | A pure state change for start, pause or finish, separate from persistence. | `transition` in `extension/state.js` |
| external effect | Something outside the stored data, such as an alarm or a break window. | `reconcile` in `extension/background.js` |
| reconciliation | A later read repairing an effect that did not match the accepted data. | `reconcile` called from `synchronize`, `extension/background.js` |
| partial success | Data saved, effect not; reported instead of hidden. | the `warning` field returned by `synchronize`, `extension/background.js` |
| copied value | Using a preset copies its text; deleting the preset leaves the active message intact. | the preset branch of `applyMessage`, `extension/model.js` |
| per-row version | The server-side form of the same rule in the chapter 08 port. | `version` column in `service/schema.sql`, `If-Match` handling in `service/server.js` |

