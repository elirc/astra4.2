# Screen-share drills on Interlude

Six drills that mimic a live code round. Read each excerpt out loud, then open the answer.

## Drill 1: explain this function

`extension/background.js:6-26`, copied verbatim.

```js
async function reconcile(snapshot) {
  const state = { ...snapshot.state };
  const desired = state.running ? Math.max(Date.now()+500,state.deadline) : null;
  const existing = chrome.alarms.get ? await chrome.alarms.get(alarmName) : null;
  if (desired === null) { if (existing || !chrome.alarms.get) await chrome.alarms.clear(alarmName); }
  else if (!existing || Math.abs(existing.scheduledTime-desired)>500) { await chrome.alarms.clear(alarmName); await chrome.alarms.create(alarmName,{when:desired}); }
  if (state.phase === 'break') {
    const live = state.breakWindow !== null && await chrome.windows.get(state.breakWindow).catch(()=>null);
    if (!live) {
      const win = await chrome.windows.create({url:chrome.runtime.getURL('index.html?break=1'),type:'popup',state:snapshot.settings.fullscreen?'fullscreen':'maximized',focused:true});
      state.breakWindow = win.id;
      try { await chrome.storage.local.set({state}); }
      catch (error) { await chrome.windows.remove(win.id).catch(()=>{}); throw error; }
    }
  } else if (state.breakWindow !== null) {
    const id = state.breakWindow; const live = await chrome.windows.get(id).catch(()=>null);
    if (live) await chrome.windows.remove(id);
    state.breakWindow = null; await chrome.storage.local.set({state});
  }
  return read();
}
```

<details>
<summary>Answer</summary>

This is the repair step, not the write step. The accepted snapshot is already in storage before it runs (`extension/background.js:33`); `reconcile` only makes the outside world agree with it.

Alarms: `desired` is the intended fire time, clamped to at least 500 ms in the future so an already-expired deadline does not schedule in the past. It reads the existing alarm rather than blindly recreating, and only rebuilds when there is no alarm or the scheduled time drifts more than 500 ms. If `chrome.alarms.get` is unavailable it cannot compare, so it falls back to clearing rather than risking duplicates.

Break window: in the break phase it treats "the stored window ID does not resolve" as "open one", and then persists the new ID. If that persist fails it removes the window it just created and rethrows, so the caller reports a warning and no orphan popup is left. Outside the break phase it closes a window if still live and clears the stored ID.

Two honest points. First, this is idempotent by comparison, which is why `tests/worker-reliability.test.js:24` can send two reads and still assert `created.length === 1`. Second, the `.catch(()=>{})` on the cleanup `remove` means orphan cleanup is best effort, exactly as `astraupskill/VERIFICATION.md` states. It returns `read()` so the caller gets the reconciled stored value, not the local `state` copy.
</details>

## Drill 2: explain this function

`extension/state.js:17-21`, the `elapsed` case of `transition`.

```js
    case 'elapsed':
      if (!next.running || remaining(next, now) > 0) return next;
      if (next.phase === 'focus') { if (!next.snoozed) { next.completed += 1; next.focusMinutes += next.total / 60000; } next.snoozed = false; begin('break', settings.breakMinutes); }
      else begin('focus', settings.focus, settings.autoResume);
      break;
```

<details>
<summary>Answer</summary>

`elapsed` is the only command that may be delivered repeatedly, by a Chrome alarm, by startup recovery (`extension/background.js:51`) or by the preview's 250 ms interval (`src/app.js:244`). Line 18 is the idempotence guard: if the timer is not running or time remains, it returns the state unchanged, so a redundant tick cannot count a session.

When a focus period actually ends, it increments `completed` and adds `total / 60000` minutes, then starts a break. Snoozed periods are excluded: `snooze` sets `next.snoozed = true` at `extension/state.js:15`, so the five-minute extension does not count as a focus session, and the flag is cleared afterwards. `tests/timer.test.js:31` asserts exactly that, `completed` 0 and `focusMinutes` 0 after a snoozed period elapses.

When a break ends it returns to focus, and whether the timer auto-starts is `settings.autoResume` passed as the `running` argument to `begin` (`extension/state.js:9`). `tests/timer.test.js:26` checks the `autoResume: false` path leaves `running` false with a full hour remaining.

The clock is a parameter, never `Date.now()` inside the branch, which is what makes `tests/timer.test.js` able to assert exact millisecond deadlines. One more detail: a long sleep does not replay missed hours. `tests/timer.test.js:21` advances two hours past a one-hour deadline and still gets exactly one completion and a full five-minute break.
</details>

## Drill 3: spot the bug

This is a **mutated** copy of `extension/model.js:58-66`. One line differs from the repository.

```js
  if (!['settings','preset'].includes(message.type)) throw new Error('Unknown message type.');
  if (message.expectedRevision > current.revision) throw new Error('Settings or saved messages changed elsewhere. Reopen this view before saving; your draft is preserved.');
  if (current.revision >= Number.MAX_SAFE_INTEGER) throw new Error('Settings revision is exhausted. Export for recovery.');
  if (message.type === 'settings') {
    plain(message.settings,settingKeys,'settings patch'); if (!Object.keys(message.settings).length) throw new Error('Settings patch is empty.');
    const settings = validateSettings({ ...current.settings, ...message.settings });
    const state = !current.state.running && current.state.phase === 'focus' ? transition(current.state,settings,'reset',now) : current.state;
    return { ...current, settings, state, revision: current.revision + 1 };
  }
```

<details>
<summary>Answer</summary>

The mutation is on the second line. The repository has `if (message.expectedRevision !== current.revision)` at `extension/model.js:59`; the mutant uses `>`.

The mutant only rejects proposals from the future, which never happen, and accepts every stale proposal. Concretely: both tabs load revision 7, tab A saves and the stored revision becomes 8, tab B submits with `expectedRevision: 7`. Seven is not greater than eight, so the check passes and tab B's old text overwrites tab A's. That is the lost update the whole design exists to prevent.

What turns red: `tests/model.test.js:12` (`stale settings revision cannot overwrite another accepted edit`) and `:19`, `tests/worker-reliability.test.js:16` (which asserts exactly one of two same-revision writes errors and `stored.revision === 1`), and browser scenarios 3 and 4 in `tests/browser/interlude.spec.js`.

A subtle second consequence: revisions would drift. An accepted stale write still returns `current.revision + 1`, so the counter advances while the check that gives it meaning does not.
</details>

## Drill 4: spot the bug

A **mutated** copy of the preview branch of `send`, `src/app.js:24-35`.

```js
  else {
    if (!navigator.locks?.request) throw new Error('Open Interlude on localhost in a browser with Web Locks.');
    const stored = localRead(); const next = applyMessage(stored,message);
    if (message.type === 'command' && stored.state.phase !== 'break' && next.state.phase === 'break' && next.settings.shuffle) {
      const choices = artworks.filter(art => art.id !== next.settings.art); next.settings.art = choices[Math.floor(Math.random()*choices.length)].id; next.revision++;
    }
    const accepted = normalize(next);
    if (message.type !== 'read') localStorage.setItem(key,JSON.stringify(accepted));
    data = accepted;
  }
```

<details>
<summary>Answer</summary>

The `navigator.locks.request(key, async () => { ... })` wrapper is gone. The repository wraps the whole read, apply and write sequence at `src/app.js:26` and returns the accepted value from inside the lock.

The guard on the previous line is still there, so the mutant still refuses browsers without Web Locks, which makes the removal look harmless. It is not. Without serialization two tabs can both call `localRead()` while the stored revision is 7, both pass the comparison at `extension/model.js:59`, and both write. The revision check alone cannot stop this: it compares against a value that was already stale by the time the write ran. This is the pairing argued in `astraupskill/02-CONCEPTS.md`: a lock without a version check lets an old form win, a version check without a lock lets two saves win.

The tell when reading: any read/check/write triple that is not inside something that serializes it. The extension side has the equivalent, `serial` at `extension/background.js:4`, which chains every handler onto one promise.
</details>

## Drill 5: predict the status codes

Against the running service (`cd service && npm start`, `http://127.0.0.1:4320`), with `service/server.js` as written. Give the status for each call in order.

```
1. POST /reminders            {"title":"Water","message":"Drink"}        (no x-owner header)
2. POST /reminders            {"title":"Water","message":"Drink"}        x-owner: ada
3. PUT  /reminders/<id>       {"title":"Water","message":"Drink more"}   x-owner: ada, no If-Match
4. PUT  /reminders/<id>       {"title":"Water","message":"Drink more"}   x-owner: ada, If-Match: "1"
5. PUT  /reminders/<id>       {"title":"Water","message":"Drink again"}  x-owner: ada, If-Match: "1"
6. GET  /reminders/<id>                                                  x-owner: grace
7. POST /reminders            {"title":"","message":"Drink"}             x-owner: ada
```

<details>
<summary>Answer</summary>

1. **401**. `owner(req)` reads and trims `x-owner`; an empty value short-circuits the whole handler at `service/server.js:17` before routing.
2. **201**, body includes `version: 1`, header `etag: "1"` (`service/server.js:27`).
3. **428**. The `If-Match` regex `/^"(\d+)"$/` finds nothing, so the precondition-required branch at `service/server.js:30` returns before the body is even parsed.
4. **200**. The conditional `UPDATE ... AND version = ?` at line 33 matches one row, so `result.changes` is 1 and line 35 returns the refreshed row with `etag: "2"`.
5. **409**. `changes` is 0 because the row is now at version 2, and the follow-up `SELECT 1 ... WHERE id = ? AND owner = ?` at line 34 confirms the row exists, so it is a conflict rather than a miss. Body: `Changed elsewhere. Reopen this view before saving; your draft is preserved.`
6. **404**, not 403. Every statement carries `AND owner = ?` (line 22), so another owner cannot even learn the ID exists. `service/test/reminders.test.js:33` asserts this.
7. **400**. `valid(r)` at line 14 requires `r.title.trim().length >= 1`, so the empty title fails before any SQL runs. The `CHECK (length(title) BETWEEN 1 AND 80)` in `service/schema.sql:4` is the second line of defense, not the first.
</details>

## Drill 6: review this diff

A proposed "Duplicate" button for the reminder library. Find the defects.

```diff
--- a/extension/model.js
+++ b/extension/model.js
@@
-  const keys = { read:['type'], command:['type','command'], settings:['type','settings','expectedRevision'], preset:['type','action','preset','id','expectedRevision'] }[message?.type];
+  const keys = { read:['type'], command:['type','command'], settings:['type','settings','expectedRevision'], preset:['type','action','preset','id','expectedRevision'] }[message?.type];
@@
   } else if (message.action === 'delete') {
     if (!presets.some(p=>p.id===message.id)) throw new Error('Saved message not found.'); presets = presets.filter(p=>p.id!==message.id);
+  } else if (message.action === 'duplicate') {
+    const source = presets.find(p=>p.id===message.sourceId);
+    if (!source) throw new Error('Saved message not found.');
+    presets.push({ id: source.id, title: `${source.title} copy`, message: source.message });
+    return { ...current, presets };
   } else throw new Error('Unknown saved-message command.');

--- a/src/app.js
+++ b/src/app.js
@@
-    actions.append(button(`Use ${preset.title}`,()=>{
+    actions.append(button(`Duplicate ${preset.title}`,async()=>{
+      try { await send({type:'preset',action:'duplicate',sourceId:preset.id,expectedRevision:revision}); renderPresets(); } catch { }
+    }), button(`Use ${preset.title}`,()=>{
```

<details>
<summary>Answer</summary>

**Defect 1: the message can never reach the new branch.** The `keys` map at `extension/model.js:51` is unchanged, so `preset` messages are only allowed `type`, `action`, `preset`, `id` and `expectedRevision`. `plain(message,keys,'message')` on line 52 sees `sourceId` and throws `Invalid message fields.` before any action branch runs. The diff must add `sourceId` to that allow list, which is the deliberate cost of the deny-by-default design.

**Defect 2: the copy reuses the source ID.** `id: source.id` collides with the row it copied. `validatePresets` rejects duplicate IDs at `extension/model.js:33`, but this branch returns early and skips the `validatePresets(presets)` call on line 76, so the duplicate is written and the snapshot becomes unloadable on the next `normalize`. The UI's own convention is `crypto.randomUUID()` (`src/app.js:211`). `astraupskill/05-PRACTICE.md` item 2 also asks that a duplicate propose a distinct title in the editor rather than silently inserting a record.

**Defect 3: the revision is not incremented.** `return { ...current, presets }` omits `revision: current.revision + 1`, unlike the two accepted paths at `extension/model.js:65` and `:76`. An accepted write that leaves the counter alone makes every open editor's `expectedRevision` still look current, so the next stale save is accepted. It also skips the 30-entry cap, which is only enforced by the `validatePresets(presets)` this branch bypasses.

Worth raising in review even though it is not a correctness defect: the client's `catch { }` at the new button swallows every error, so all three failures above would be invisible. Every other library action writes the message into `#preset-error` (`src/app.js:204` and `:213`).
</details>
