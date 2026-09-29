# Now scale it: eight follow-ups on Interlude

Each answer starts from what this repository does today and names what it costs to change.

## The shape today

```
  preview tab                     extension page
  +-----------------+             +-----------------+
  | src/app.js send |             | src/app.js send |
  +--------+--------+             +--------+--------+
           | navigator.locks.request(key)  | chrome.runtime.sendMessage
           |  (src/app.js:26)              |  (src/app.js:23)
           v                               v
  +-----------------+             +---------------------------+
  | localStorage    |             | background.js serial queue |
  | 'interlude-v1'  |             |  (extension/background.js:4)
  +-----------------+             +-------------+-------------+
           ^                                    |
           |            applyMessage(model.js:48) validates + checks revision
           |                                    v
           |                      +---------------------------+
           +----------------------| chrome.storage.local.set   |  one accepting write (:33)
                                  +-------------+-------------+
                                                | then, best effort
                                                v
                                  reconcile(:6): chrome.alarms + break window
                                                |
                                     failure -> warning, data already saved (:35)

  server port (service/):  HTTP --If-Match--> UPDATE ... AND version = ?  --> 200 / 409 / 404
                                                 (service/server.js:33-35)
```

## 1. Make it multi-tenant. Where does `owner` go?

Today there is no tenant at all in the extension: storage is per browser profile, and `src/app.js:11` keys the preview by origin, which is why the course warns that changing the preview port changes the visible data. The service already carries the shape: every statement in `service/server.js` ends in `AND owner = ?` (lines 21, 22, 33, 34, 37), sourced from the `x-owner` header at line 11, and `reminders_owner` in `service/schema.sql:9` indexes `(owner, updated_at)` so a tenant's list is one index range. The change is to replace the header with a session, as `astraupskill/08-SERVER-PORT.md` sets out for practice item 5. The trade-off already taken: a missing row for another owner returns 404 rather than 403 (line 34's else branch, asserted at `service/test/reminders.test.js:33`), so an attacker cannot use status codes to enumerate IDs, at the cost of a confusing error for a user who genuinely lost permission.

## 2. Two hundred concurrent writers on one record. Does the current rule hold?

It holds, and it degrades in a specific way. The rule is a conditional update: `UPDATE ... WHERE id = ? AND owner = ? AND version = ?` (`service/server.js:33`), so only one of N writers holding version 7 can match, and the rest read `result.changes === 0` and become 409. The concurrency proof is real rather than mocked: `service/test/reminders.test.js:16-20` fires two unawaited PUTs and asserts sorted statuses `[200, 409]`. At 200 writers the correctness is unchanged but 199 humans lose their edit, so optimistic concurrency stops being the right model. The next step is narrowing the unit of conflict, not removing the check: per-field or per-paragraph versions, or a merge UI. The extension side is coarser still, one `revision` for the whole snapshot (`extension/model.js:59`), which by design makes an artwork change conflict with an unrelated library edit.

## 3. Pagination at one million reminders per owner.

The list route today is unbounded: `SELECT * FROM reminders WHERE owner = ? ORDER BY updated_at DESC` (`service/server.js:21`) with no LIMIT, and the extension holds the whole library in one JSON value, which is why the cap at `extension/model.js:30` is 30 rather than unlimited. At a million rows, offset pagination is the wrong tool because `OFFSET 900000` still walks those rows, and an insert between pages shifts every later page. Keyset pagination fits the existing index: `WHERE owner = ? AND (updated_at, id) < (?, ?) ORDER BY updated_at DESC, id DESC LIMIT 50`, with `(updated_at, id)` as an opaque cursor, served by `reminders_owner` (`service/schema.sql:9`) once `id` is added as the tiebreak. Cost: no random page jumps and no total count without a separate query.

## 4. Where do background jobs belong, and why does this code not have one?

The closest thing today is `reconcile` (`extension/background.js:6`), and it is deliberately not a job queue. It runs inline after the accepting write at line 33, and when it fails the caller still returns the saved data with a warning (line 35) rather than retrying. Recovery is at the next read, because `reconcile` compares desired against observed instead of replaying: `tests/worker-reliability.test.js:24` sends two reads and asserts `created.length === 1`. That is convergent repair, cheap and lossy. A server needs the durable form: a `jobs` row written in the same transaction as the reminder, drained by a worker with a stable event identity so retries are idempotent. `astraupskill/VERIFICATION.md` is explicit that no durable outbox exists here and that the outbox work is proposed, not delivered. Claiming this app has one is the fastest way to fail the follow-up.

## 5. What breaks first if reads go up a hundred times?

Reads are not free here: `handle` routes a `read` through `reconcile` (`extension/background.js:40`), which calls `chrome.alarms.get` and possibly `chrome.windows.get`, and every read is serialized behind the single promise chain at line 4. Under load the queue becomes the bottleneck and a slow effect delays unrelated writes. On the server, `GET /reminders/:id` returns `etag: "<version>"` (`service/server.js:22`), so the cheap win already half-built is honouring `If-None-Match` and returning 304; the version column doubles as the cache validator. The trade-off is that a shared cache plus per-owner rows needs `Vary` or a private cache, or one tenant sees another's list.

## 6. Observability: what would you instrument, given this code?

The failure classes are already named by the code, so the metrics write themselves. Count 409s per endpoint (`service/server.js:34`) as the conflict rate; a spike means the conflict unit is too coarse, which is exactly the argument in question 2. Count 428s (line 30) as clients that forgot the precondition, a client bug rather than a user one. On the extension side, the warning string at `extension/background.js:35` is the one signal that a write succeeded while its side effect did not, and it is currently rendered as a toast (`src/app.js:133`) and nothing else. The first change is a counter for that path plus the drift observed at line 11, because a chronically drifting alarm is invisible today. The constraint is privacy: reminder text is personal, so events carry IDs and durations, never `settings.message`.

## 7. Migrating the storage shape without breaking installed clients.

The snapshot is validated strictly on read: `normalize` rejects any key outside `['settings','state','revision','presets']` (`extension/model.js:38`), and `parsePreview` refuses to replace unreadable data with defaults (line 45). That strictness makes a rename a breaking change, which is the point. The workable sequence is expand then contract: add the new field with a default inside the validator so old snapshots keep loading, write both fields for one release, then stop reading the old one. On SQL the equivalent is a defaulted `ADD COLUMN`, never a `NOT NULL` without a default, and never a rename in one deploy. The safety net that already exists is export: `src/app.js:218` writes the raw stored JSON to a file, and the reset path at line 224 compares against the exact bytes it read before replacing them.

## 8. Port it to .NET or a Node API server. What actually moves?

Very little of the thinking. `expectedRevision` becomes a `rowversion` or `xmin` column and `If-Match` becomes the transport for it, as `service/server.js:30` already shows. The Web Lock at `src/app.js:26` becomes a database transaction, and the worker's serial queue (`extension/background.js:4`) becomes the database's own write serialization, which is what makes the competing-PUT test pass. `applyMessage` becomes a domain service returning a new aggregate, still pure, still the only writer, with the allow-list at `extension/model.js:51` becoming a request DTO whose unknown properties are rejected rather than ignored. What does not survive the port is `reconcile`: repairing external effects on the next read is a client trick, and on a server it must become a durable job with retries and a dead letter.
