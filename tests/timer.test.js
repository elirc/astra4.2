import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, freshState, remaining, transition } from '../extension/state.js';
const now = new Date(2026, 8, 6, 12).getTime();
test('starts with a full hour and pauses without losing elapsed time', () => {
  const running = transition(freshState(), defaults, 'start', now);
  assert.equal(remaining(running, now + 90000), 3510000);
  const paused = transition(running, defaults, 'pause', now + 90000);
  assert.equal(remaining(paused, now + 300000), 3510000);
  const resumed = transition(paused, defaults, 'start', now + 300000);
  assert.equal(resumed.deadline, now + 3810000);
});
test('deadline opens a five-minute break and records focus exactly once', () => {
  const running = transition(freshState(), defaults, 'start', now);
  assert.equal(transition(running, defaults, 'elapsed', now + 100).phase, 'focus');
  const resting = transition(running, defaults, 'elapsed', now + 3600000);
  assert.equal(resting.phase, 'break'); assert.equal(resting.completed, 1);
  assert.equal(resting.focusMinutes, 60); assert.equal(resting.deadline, now + 3900000);
  assert.equal(transition(resting, defaults, 'elapsed', now + 3600000).completed, 1);
});
test('sleep recovery grants a complete break instead of replaying missed hours', () => {
  const running = transition(freshState(), defaults, 'start', now);
  const resting = transition(running, defaults, 'elapsed', now + 7200000);
  assert.equal(resting.completed, 1); assert.equal(remaining(resting, now + 7200000), 300000);
});
test('break completion honors automatic resume setting', () => {
  const resting = transition(freshState(), defaults, 'break', now);
  const focus = transition(resting, { ...defaults, autoResume: false }, 'elapsed', now + 300000);
  assert.equal(focus.phase, 'focus'); assert.equal(focus.running, false); assert.equal(focus.remaining, 3600000);
});
test('snooze delays the break without counting another focus session', () => {
  const snoozed = transition(freshState(), defaults, 'snooze', now);
  const resting = transition(snoozed, defaults, 'elapsed', now + 300000);
  assert.equal(resting.phase, 'break'); assert.equal(resting.completed, 0);
  assert.equal(resting.focusMinutes, 0);
});
test('new day clears statistics and reset applies updated timing', () => {
  const initial = { ...freshState(), completed: 4, focusMinutes: 240, day: 'old date' };
  const reset = transition(initial, { ...defaults, focus: 25 }, 'reset', now);
  assert.equal(reset.completed, 0); assert.equal(reset.focusMinutes, 0);
  assert.equal(reset.remaining, 1500000); assert.equal(reset.running, false);
});
