# Read the code by responsibility

Start at [src/app.js](../src/app.js). It installs the layout, binds controls, keeps the visible settings/state/revision/presets snapshot and chooses a transport. In a normal browser it uses local storage; inside the extension it sends runtime messages to the worker. The shared UI therefore needs the same response shape from two adapters. `src/layout.js` supplies the original timer, artwork, message and settings markup. The new library and recovery controls are appended by the app module with explicitly constructed elements.

[extension/model.js](../extension/model.js) is the data boundary. `normalize` validates a stored snapshot and supplies missing legacy fields. `parsePreview` distinguishes absent storage from malformed stored text. `applyMessage` validates a command and computes a candidate without writing it. Read the allowed keys before following a branch: rejecting unknown fields prevents accidental partial support for a misspelled or future property.

[extension/state.js](../extension/state.js) owns timer arithmetic and phase transitions. It receives a clock value, which makes elapsed-time tests deterministic. A deadline represents the intended finish instant; the displayed countdown is derived from it. Repeated display refreshes should not create new focus sessions. The state tests explain how start, pause, snooze and completion interact with counters.

[extension/background.js](../extension/background.js) serializes worker operations, reads Chrome storage, applies the model, persists the accepted snapshot and reconciles alarms/windows. Follow `synchronize` and then `reconcile`. They deliberately expose a distinction between a failed initial write and a failure after data was accepted. The queue serializes this worker's messages; it is not a cross-device database lock.

The generated `extension/app.js` bundles the UI and dependencies. The manifest starts the background module and points at the options page. `extension/styles.css` and the three bundled artwork files are consumed directly. `server.js` serves the preview; it does not implement a database or CRUD API. The zip is a packaged copy of extension assets, not another implementation.

Read tests in three layers: timer/model tests describe pure rules; worker tests inject storage, alarm and window failures; [browser scenarios](../tests/browser/interlude.spec.js) exercise the actual interface and one unpacked extension. To trace one edit, put breakpoints at the form handler, `applyMessage`, the adapter write and the UI assignment after success. Record the revision at each stop. If the displayed data changes before persistence succeeds, you have crossed the acceptance boundary too early. That ordering is the key relationship to find in this codebase.

## Reading the dense style

The repository is written in a deliberately compressed style: several statements per line, short names, handlers built inline. You are not missing a build step or a formatter; the delivered source looks like this on purpose to stay small. When a block is hard to follow, paste it into Prettier (or read this expansion of `renderPresets` in `src/app.js`):

```js
function renderPresets() {
  $('#preset-list').replaceChildren();
  for (const preset of presets) {
    const card = document.createElement('article');
    card.className = 'preset-card';
    const heading = document.createElement('h3');
    heading.textContent = preset.title;
    const text = document.createElement('p');
    text.textContent = preset.message;
    const actions = document.createElement('div');
    actions.className = 'preset-actions';
    const button = (label, handler) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'secondary';
      node.textContent = label;
      node.addEventListener('click', handler);
      return node;
    };
    actions.append(
      button(`Use ${preset.title}`, () => {
        messageRevision = revision;
        $('#message-input').value = preset.message;
        updateMessagePreview();
        toast('Message copied into your draft. Save message to apply it.');
      }),
      // ... edit and delete buttons follow the same shape; delete sends
      // { type: 'preset', action: 'delete', id, expectedRevision: revision } and re-renders on success
    );
    card.append(heading, text, actions);
    $('#preset-list').append(card);
  }
}
```

The behavior is unchanged by the layout; only the reading cost is.

