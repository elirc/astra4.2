# 08. Server port: reminders behind HTTP and SQLite

[Course index](README.md) · carries practice items 4 and 5 from proposal to scaffold

`service/` is a zero-dependency starter (`node:http`, `node:sqlite`, Node 22.5+): `service/server.js`, `service/schema.sql`, and `service/test/reminders.test.js`. Run it:

```powershell
cd service
npm test        # two node:test cases, in-memory database
npm start       # http://127.0.0.1:4320, file reminders.sqlite
```

## What maps to what

| extension (`applyMessage` in `extension/model.js`) | service |
|---|---|
| one `revision` for the whole snapshot; `expectedRevision` on every write | one `version` per row; `If-Match: "<version>"` on `PUT` |
| "Settings or saved messages changed elsewhere. Reopen this view before saving; your draft is preserved." | 409 with the same sentence; the client keeps its draft |
| `plain(message, keys)` refusing unknown keys | the `valid()` check, `CHECK (length(title) BETWEEN 1 AND 80)` in the schema as the last line of defense |
| the popup is the only writer, so a lease is unnecessary | SQLite's write transaction serializes the two competing `PUT`s in the reference test |
| `chrome.storage` quota failure keeps the draft | 400 for an oversized body; nothing written |

## The reference test

`two competing PUTs` fires two updates with the same `If-Match: "1"` at once and asserts exactly one 200 and one 409, `version` 2, and the winner's text on the row. It is the server-side form of the browser scenario "stale saved-message edit conflicts instead of replacing a newer revision".

## Practice item 5, from here

`x-owner` is a stand-in. Replace it with a session (a `sessions` table and a cookie), make `owner` come from the session, and keep every `WHERE ... AND owner = ?`; then add a background job boundary (a `jobs` table written in the same transaction as the reminder, drained by a worker) and the test that a job is never visible before its reminder is.
