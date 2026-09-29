# Review your decisions after the exercises

A good search solution computes visible reminders from the accepted library and query, leaving the stored array untouched. A common mistake is assigning filtered results back to `presets`; the next save can then erase hidden entries. Another mistake is inserting highlighted user text with `innerHTML`. Build text nodes or keep highlighting out of the first implementation. The browser test should search, clear and verify both original identities still exist in storage.

Duplication should create a new identity at the point a new draft is prepared. A copied array reference is not enough: the copied reminder must remain independent when edited. The save still goes through `applyMessage`, where the latest library length and revision are checked. A button disabled at thirty entries is useful feedback but is not the constraint. Review a boundary case in which another tab creates the thirtieth item after your draft begins.

For conflict recovery, distinguish refreshing the accepted snapshot from replacing the user's draft. Display both, capture the displayed revision, and let the user deliberately construct a new proposal. If the reminder was deleted, present an explicit create-as-new action with a new ID or let the user discard the draft. Quietly converting every failed update into a create can resurrect deliberately removed data. A second conflict during review should remain possible and understandable.

A SQL implementation might update one row with a condition on identity, owner and expected version. A zero-row result needs a deliberate response policy: distinguish missing from stale only when doing so does not reveal another owner's data. Unique constraints protect identity independently of the HTTP validator. For a per-owner library limit, checking `COUNT(*)` outside a transaction can race; design an owner-row lock or another database-enforced allocation mechanism before claiming the limit is safe.

A reviewable migration reads and validates the entire export, presents a summary and commits all accepted rows atomically or clearly reports a partial-import policy. Preserve original IDs only if they fit the new ownership model. Uploaded images require separate size and content handling; a browser data URL should not automatically become an unlimited database field or public URL. The current export feature does not implement this import.

Use this review checklist in prose when presenting your change: explain the user-visible result, identify the data invariant, locate the acceptance boundary, show a failure case and state the remaining limit. For the delivered project, the boundary is local persistence and subsequent Chrome-effect reconciliation. For your server capstone, it may be a SQL commit followed by an outbox worker. The names of the layers matter less than proving that the response describes what was actually accepted. [The trace lab](07-TRACE-LAB.md) provides concrete examples you can use as a baseline review demonstration.

## Identity and the revision check, in the code you must reuse

Whatever the duplicate button does in the UI, the accepted write still goes through `applyMessage`, which owns identity and the revision comparison. From `extension/model.js:67-76`:

```js
  let presets = structuredClone(current.presets);
  if (message.action === 'create') {
    const [preset] = validatePresets([message.preset]); if (presets.some(p=>p.id===preset.id)) throw new Error('Saved-message identity already exists.'); presets.push(preset);
  } else if (message.action === 'update') {
    const [preset] = validatePresets([message.preset]); if (preset.id !== message.id) throw new Error('Saved-message identity cannot change.');
    if (!presets.some(p=>p.id===message.id)) throw new Error('Saved message not found.'); presets = presets.map(p=>p.id===message.id?preset:p);
  } else if (message.action === 'delete') {
    if (!presets.some(p=>p.id===message.id)) throw new Error('Saved message not found.'); presets = presets.filter(p=>p.id!==message.id);
  } else throw new Error('Unknown saved-message command.');
  return { ...current, presets: validatePresets(presets), revision: current.revision + 1 };
```

## Predictions from 02 and 03

**02.1** Returns the normalized default snapshot: `normalize(undefined)` fills defaults, and a `read` returns `current` without writing. **02.2** Throws `Settings patch is empty.`: the revision matches, but `plain()` accepts the empty object and the explicit emptiness check refuses it, so nothing changes. **02.3** Throws `Settings or saved messages changed elsewhere. Reopen this view before saving; your draft is preserved.`: the `expectedRevision` check runs before the action is even looked at.

**03 (a)** The same "changed elsewhere" error, because tab B's `expectedRevision` is 7 and the stored revision is 8. **(b)** Nothing: the error is thrown before any write and the form is not cleared; the popup shows the message next to the form. **(c)** Reopen (re-read the snapshot, which sets `presetRevision`/`messageRevision` to 8) and resubmit; the text it typed is still in the inputs.

