# Worked change: create and revise a reusable reminder

The implemented library adds CRUD to an app that previously stored one active message. Follow [the model](../extension/model.js) and [the app](../src/app.js) while reproducing the following sequence. Start from an isolated preview with an empty library and revision zero. The library form captures the editing revision when a new draft first changes. Editing an existing card captures the revision when Edit is chosen.

The command has this shape:

```js
const request = {
  type: 'preset',
  action: 'create',
  expectedRevision: 0,
  preset: { id: 'water-1', title: 'Water', message: 'Take a sip' }
};
const next = applyMessage(normalize(), request, 1000);
// next.presets has one item; next.revision is 1.
```

The browser UI uses a generated UUID rather than this teaching ID. `applyMessage` first normalizes the current snapshot, checks the command shape, compares the expected revision, validates the reminder and rejects an existing identity. It constructs a new array and returns a candidate. Nothing in this function writes local storage, creates a DOM node or contacts Chrome. You can assert that the input snapshot still has an empty array.

In preview mode the adapter executes the read/check/write sequence inside the same-origin Web Lock. Only after `localStorage.setItem` succeeds does the UI adopt the response. In extension mode the worker serializes messages and saves the whole accepted snapshot to Chrome storage. It then reconciles effects. A storage rejection prevents acceptance; an effect rejection after storage produces a warning alongside the saved response. These are different outcomes and deserve different user messages.

The UI builds each card using `textContent`. A title such as `<b>Water</b>` remains text. Update submits the same identity and a new title/message with the editor's revision. Delete requires confirmation and removes only that saved item. Use copies message text to the active-message editor; a separate Save message performs the settings patch. Therefore deleting Water does not erase a reminder already copied into settings.

Now open two tabs and edit Water in both. Save A first, then B. B keeps its typed text and displays the conflict. Reopening the view refreshes the baseline but clears its library draft, so copy useful text first. Notice why sending the entire settings object would be dangerous: an old message form could also undo an unrelated artwork change. The improved handlers send partial settings patches, and the revision check still guards the fields they intend to change. Partial updates and optimistic concurrency solve different parts of the lost-update problem.

## Predict: the stale form

Before reading on: tab A and tab B both load revision 7. Tab A saves settings (revision becomes 8). Tab B, still showing 7, submits its form. (a) What does `applyMessage` throw? (b) What happens to tab B's typed text? (c) What must tab B do before its save can succeed? Answers in [06](06-SOLUTIONS-AND-REVIEW.md#predictions-from-02-and-03).

