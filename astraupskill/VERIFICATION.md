# Delivered evidence and practical limits

The implementation was verified in an isolated copy using Node 22.16.0, Playwright 1.60.0 and Chromium 148. The source bundle built successfully. All 39 Node tests passed: six timer tests, three existing background tests, eighteen shared-model tests and twelve worker-reliability tests. All ten Chromium scenarios passed without retries or skips. One scenario loaded the actual unpacked extension in a new persistent test profile and checked Chrome storage, an alarm deadline and popup lifecycle.

The browser scenarios also checked timer controls, persistence after reload, reusable-message CRUD, independent active reminders, stale edits across two tabs, storage quota rejection, literal text rendering, corrupt preview export and confirmed replacement, art upload/removal, elapsed focus behavior and narrow/desktop layouts. Four screenshots were inspected; the saved-message textarea was subsequently widened and the affected layout scenario rerun. See the [desktop dashboard](images/dashboard-desktop.png), [desktop messages](images/messages-desktop.png), [narrow dashboard](images/dashboard-narrow.png) and [narrow messages](images/messages-narrow.png). Screenshots demonstrate the captured layouts, not a complete accessibility or cross-device certification.

The extension archive was regenerated from the delivered extension directory, and each archive member was checked against its corresponding file. The generated UI bundle is included so Load unpacked does not require Node at runtime. Development still requires rebuilding after source edits. Test logs and a machine-readable result are retained in the parent workspace's implementation evidence; the central report links this project's delivered learning folder and records the finite file manifest.

No personal extension profile, live account or existing browser storage was used. Model and worker fault tests use simulated Chrome APIs; the one unpacked integration scenario uses real APIs but does not simulate operating-system sleep, browser crashes, power loss or all Chrome releases. The preview stores data under its own origin and is separate from extension storage. Changing the preview port changes the origin and therefore the visible saved data.

This remains a local app with no server database, authentication, multi-user access control or durable distributed outbox. Worker serialization covers cooperating messages in that worker. Preview Web Locks cover cooperating tabs at the same origin. Direct storage writers can bypass the protocol. Alarms can run late; a repaired alarm or break window does not imply exact real-time execution. If popup cleanup itself fails after an ID-save failure, orphan cleanup is best effort. Raw export aids recovery but no general import or extension reset UI was added. The SQL, ownership and outbox work in [practice](05-PRACTICE.md) is proposed follow-on learning, not functionality counted as delivered.

## The ten browser scenarios and what each guards

| # | scenario (`tests/browser/interlude.spec.js`) | guards |
|---|---|---|
| 1 | timer settings and literal reminder persist across reload | settings CRUD survives a reload; the literal reminder is not templated |
| 2 | saved messages create update use and delete without removing the active reminder | preset CRUD is independent of the active reminder |
| 3 | stale reminder form keeps its proposal after another tab saves | the revision check refuses a stale save and keeps the draft |
| 4 | stale saved-message edit conflicts instead of replacing a newer revision | per-preset stale edits conflict (the 409 of the server port) |
| 5 | preview quota failure preserves active data and the reminder draft | a storage quota error loses nothing |
| 6 | corrupt preview data can be exported and requires explicit reset | corrupt data is exportable and never silently reset |
| 7 | art selection upload and removal retain the existing image workflow | the image workflow regression guard |
| 8 | expired preview deadline transitions once and snooze retains the completed count | timer transitions are idempotent; snooze keeps counters |
| 9 | dashboard and message library fit desktop and narrow layouts | responsive layout |
| 10 | unpacked extension persists CRUD and reconciles real alarms and break windows | real chrome.alarms and windows reconcile with stored state |

If you break something, the scenario in the right column is the one that should turn red; if it does not, that is a coverage gap worth a test.

