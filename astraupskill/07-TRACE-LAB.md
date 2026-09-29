# Trace a stale edit and a repaired break

Use an isolated preview origin and open two tabs, A and B. In both, enter My message. In A, create Water and wait for the saved card. Refresh B and choose Edit Water in both tabs. Write Accepted in A and Proposal in B. Before saving, predict the result and inspect each editor's captured revision in the debugger. The displayed timer can refresh while those editor revisions remain unchanged.

Save A, then B. Record the stored revision and reminder text after each operation. B should show a conflict and retain Proposal in the field. Storage should contain Accepted. Copy B's text somewhere temporary, reopen the message view and observe that the library editor clears. This explicit refresh behavior is why preserving a failed draft and preserving a draft across navigation are different promises. Make a deliberate new edit if you want to apply Proposal against the current revision.

Now inspect [src/app.js](../src/app.js) at `saveSettings` and the preset handler. Write down which variables represent accepted data, which represent draft metadata, and where the asynchronous persistence call returns. Trigger a quota failure through the isolated Playwright test rather than filling your personal browser's storage. The expected path throws before accepted UI assignment. Compare that with a normal save to understand why a try/catch alone is insufficient if state is mutated too early.

For the worker experiment, open [worker reliability tests](../tests/worker-reliability.test.js). Find the case that rejects alarm creation once. Follow this sequence on paper: read snapshot, apply start, persist running deadline, fail alarm creation, return accepted data with warning, read again, inspect missing alarm, create it. The second read must preserve the original deadline. Resetting the deadline during repair would make infrastructure failure extend a focus session accidentally.

Repeat with break-window creation. A successful popup creation followed by a failed ID write is a different failure from creation itself failing. The implementation attempts to remove the newly created orphan. The test then restores the API and observes a later successful repair. Explain which operations are durable and which are only best-effort cleanup. There is no transaction that rolls back Chrome storage, alarms and windows together.

Finally run the unpacked-extension browser case. It starts a fresh Chromium profile, creates a library entry, reloads, starts focus, checks the real alarm deadline, enters a break and snoozes. Compare its evidence with the fake worker tests: integration proves that these actual APIs cooperate in the tested runtime, while injected failures make otherwise rare branches deterministic. Submit a short trace table with operation, revision, stored phase, external effect and visible response for each step. That artifact is more useful than a screenshot of a passing test count alone.

## The function to put a breakpoint in

Here is `saveSettings`, from `src/app.js:128-135`. Everything after `await send(...)` runs only on acceptance — the captured `expectedRevision` is what tab B sends and what the model compares against.

```js
async function saveSettings(patch, confirmation, expectedRevision = revision) {
  try {
    const saved = await send({ type: 'settings', settings: patch, expectedRevision });
    if (currentView === 'message') messageRevision = revision; if (currentView === 'settings') settingsRevision = revision;
    renderArt(); renderTimer(); if (currentView === 'art') renderGallery();
    toast(saved.warning || confirmation);
  } catch (error) { toast(error.message || 'Your changes could not be saved.'); }
}
```

