# Interlude

Local Pomodoro timer, artwork breaks, and a reusable reminder library. Runs as a browser preview or a self-contained Manifest V3 Chrome extension. Start the detailed junior-to-mid-level learning course in [astraupskill](astraupskill/README.md).

## Run and develop

Use Node 22. From this folder:

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Open the loopback URL printed by the preview server (normally port 43210). An occupied port selects a free port. The extension folder is already built: enable Developer mode at `chrome://extensions`, choose Load unpacked, and select `extension`. The toolbar action opens its dashboard. After changing source, rebuild and reload the extension. `interlude-extension.zip` contains the same delivered extension files; extract it before loading. Do not edit generated `extension/app.js`; edit `src/app.js`.

## Implemented behavior

Focus defaults to 60 minutes followed by a five-minute art break. Pause, reset, snooze, presets, custom durations, rotation, uploaded art and daily counters remain available. My message now includes create, read, update and confirmed delete for up to 30 saved reminders. Use copies a library message into the active reminder draft; Save message applies it. Deleting a library entry preserves the active reminder.

Settings and library edits carry the revision captured when editing starts. A competing save rejects the stale proposal and keeps its text. Reopen the view to load current values after copying any draft you want to keep. Navigating back to the message view clears the library editor. Timer commands do not consume settings revisions. Uploaded artwork is resized locally and never sent to a service.

Accepted extension data is persisted before alarms/windows are reconciled. A warning can mean the data saved but an external effect failed. A later dashboard read retries that effect. The preview requires its tab to stay open; extension alarms require Chrome to remain running and can be delayed by sleep. Break windows are dismissible. Browser preview storage and extension storage are independent.

Settings offers Export local data. Corrupt preview JSON is preserved for export; Reset browser preview data explicitly confirms replacement and checks that data did not change while confirming. This export is a recovery artifact, not an implemented import format. Extension reset is not provided. There is no server account, SQL database, authentication, shared workspace or durable distributed outbox.

## Verify

```powershell
npx.cmd playwright install chromium
npm.cmd run verify
```

Verification builds the bundle, runs 39 Node tests and ten Chromium scenarios. The browser runner starts its own strict-port server (25431 by default) and an isolated unpacked-extension profile. Set `PLAYWRIGHT_BROWSERS_PATH` when reusing a managed browser installation. Set `INTERLUDE_RESULTS_DIR` to retain four screenshots. `node tests/browser-check.mjs` invokes the same browser suite. Tests use synthetic browser data and never attach to a personal profile. See [verification evidence and limits](astraupskill/VERIFICATION.md).

## Artwork and icons

The bundled paintings are public-domain works by Claude Monet, provided by the Art Institute of Chicago's open-access collection:

- [Water Lilies, 1906](https://www.artic.edu/artworks/16568/water-lilies)
- [Bordighera, 1884](https://www.artic.edu/artworks/81537/bordighera)
- [Cliff Walk at Pourville, 1882](https://www.artic.edu/artworks/14620/cliff-walk-at-pourville)

Icons are from [Lucide](https://lucide.dev), distributed under the ISC license. Chrome implementation references: [alarms](https://developer.chrome.com/docs/extensions/reference/api/alarms) and [windows](https://developer.chrome.com/docs/extensions/reference/api/windows).
