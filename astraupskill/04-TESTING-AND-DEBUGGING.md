# Choose evidence for the boundary you changed

Run `npm.cmd test` for the 39 Node cases. Six timer cases cover transitions, three original background cases preserve earlier behavior, eighteen model cases cover validation and CRUD rules, and twelve reliability cases inject worker failures. These tests do not require a personal Chrome profile. Read [model tests](../tests/model.test.js) before adding another rule: they show how to provide an explicit clock and construct a minimal valid snapshot.

Use `npm.cmd run test:browser` for ten Chromium scenarios after building. The tenth scenario, `unpacked extension persists CRUD and reconciles real alarms and break windows`, loads the built extension into a real Chromium and needs a Chromium **channel** (Playwright's bundled Chromium or Chrome with `--load-extension` support); on a machine without it, run `npx.cmd playwright test --grep-invert "unpacked extension"` and read a 9/10 pass as "every page-level behavior verified, the real-alarm reconciliation not verified here". Playwright starts a strict-port preview server; an occupied test port fails instead of accidentally testing a different app. The suite covers timer controls, literal reminder persistence, library CRUD, two-tab conflicts, quota failure, corrupt-data recovery, artwork upload/removal, elapsed deadlines, layouts and a real unpacked extension. The extension case checks actual stored reminders, scheduled deadlines, popup creation and removal after snooze.

A successful UI assertion is strongest when paired with persisted evidence. For example, after a quota error the form should retain its text, the active reminder should remain unchanged and storage should still contain the old value. Checking only the toast would miss a bug that changes accepted state before the write. Similarly, a stale edit test needs both the rejected draft and the other tab's winning value.

To debug a save, classify its last successful boundary. Did validation run? Did the revision match? Did the initial storage write complete? Did alarm creation or popup reconciliation fail afterward? The worker's warning explicitly identifies the latter category. A failure before persistence must not create an alarm. A failure after persistence can leave data accepted while an effect needs repair. The reliability suite injects both cases rather than treating every exception as equivalent.

For a deterministic experiment, copy a reliability test and make `chrome.windows.create` fail once. Issue a break command, inspect the accepted break state and warning, then restore the fake API and read again. Exactly one live window should result. Another test fails saving its newly created window ID; the worker attempts to remove that orphan before later recovery. If both cleanup and persistence fail, the implementation cannot promise perfect cleanup.

Keep logs, the failing assertion and the smallest reproduction together. Do not add arbitrary sleeps to hide a race. Prefer awaiting the visible accepted state or querying the effect being asserted. [Verification](VERIFICATION.md) records the delivered evidence, including the distinction between simulated failures and actual extension integration. No test here proves all browser versions, operating-system fullscreen behavior, power-loss durability or accessibility conformance.

## The commands, including the extension-free run

These are the scripts from `package.json` plus the grep-invert form described above, which is how you run the browser suite on a machine without an extension-capable Chromium channel.

```bash
npm.cmd test                 # node --test tests/*.test.js
npm.cmd run build            # esbuild src/app.js -> extension/app.js
npm.cmd run test:browser     # playwright test
npx.cmd playwright test --grep-invert "unpacked extension"
npm.cmd run verify           # build && test && test:browser
```

