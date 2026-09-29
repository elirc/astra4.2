import test from 'node:test';
import assert from 'node:assert/strict';
const events = {};
const event = name => ({ addListener(callback) { events[name] = callback; } });
let stored = {}, alarm = null, created = [], removed = [], windows = new Map();
globalThis.chrome = {
  runtime: { id: 'test-extension', getURL: path => 'chrome-extension://test-extension/' + path, onMessage: event('message'), onStartup: event('startup'), onInstalled: event('installed'), openOptionsPage: async () => {} },
  storage: { local: { get: async () => structuredClone(stored), set: async patch => { stored = { ...stored, ...structuredClone(patch) }; } } },
  alarms: { clear: async () => { alarm = null; }, create: async (name, value) => { alarm = { name, ...value }; }, onAlarm: event('alarm') },
  windows: { create: async options => { created.push(options); const win = { id: created.length }; windows.set(win.id, win); return win; }, get: async id => { if (!windows.has(id)) throw Error('Missing window'); return windows.get(id); }, remove: async id => { removed.push(id); windows.delete(id); }, onRemoved: event('removed') },
  action: { onClicked: event('action') },
};
await import('../extension/background.js');
const send = message => new Promise(resolve => events.message(message, { id: chrome.runtime.id }, resolve));
test('worker schedules persisted deadlines, opens full-screen art, and cleans up after snooze', async () => {
  await send({ type: 'command', command: 'start' });
  assert.equal(alarm.when, stored.state.deadline);
  stored.state.deadline = Date.now() - 10;
  events.alarm({ name: 'interlude-timer' });
  await send({ type: 'read' });
  assert.equal(stored.state.phase, 'break'); assert.equal(created.length, 1);
  assert.equal(created[0].state, 'fullscreen'); assert.match(created[0].url, /index.html\?break=1$/);
  await send({ type: 'command', command: 'snooze' });
  assert.equal(stored.state.phase, 'focus'); assert.equal(stored.state.total, 300000);
  assert.deepEqual(removed, [1]); assert.equal(stored.state.breakWindow, null);
});
test('worker rejects invalid settings and restores a missing alarm at startup', async () => {
  const result = await send({ type: 'settings', settings: { focus: 0 } });
  assert.ok(result.error);
  alarm = null; events.startup(); await send({ type: 'read' });
  assert.equal(alarm.when, stored.state.deadline);
});
test('closing a break window resumes focus and startup recovers a missing break window', async () => {
  await send({ type: 'command', command: 'break' });
  const id = stored.state.breakWindow; windows.delete(id);
  events.startup(); await send({ type: 'read' });
  assert.notEqual(stored.state.breakWindow, id);
  events.removed(stored.state.breakWindow); await send({ type: 'read' });
  assert.equal(stored.state.phase, 'focus'); assert.equal(stored.state.running, true);
});
