export const defaults = { focus: 60, breakMinutes: 5, message: 'Step away. Take a breath.\nThere is more to life than getting things done.', art: 'lilies', shuffle: false, autoResume: true, fullscreen: true };
export function freshState(settings = defaults) {
  return { phase: 'focus', running: false, deadline: null, remaining: settings.focus * 60000, total: settings.focus * 60000, completed: 0, focusMinutes: 0, day: new Date().toLocaleDateString(), breakWindow: null };
}
export function remaining(state, now = Date.now()) { return Math.max(0, state.running ? state.deadline - now : state.remaining); }
export function transition(state, settings, command, now = Date.now()) {
  const next = { ...state };
  if (next.day !== new Date(now).toLocaleDateString()) { next.day = new Date(now).toLocaleDateString(); next.completed = 0; next.focusMinutes = 0; }
  const begin = (phase, minutes, running = true) => { next.phase = phase; next.total = next.remaining = minutes * 60000; next.running = running; next.deadline = running ? now + next.total : null; };
  switch (command) {
    case 'start': next.deadline = now + remaining(next, now); next.running = true; break;
    case 'pause': next.remaining = remaining(next, now); next.running = false; next.deadline = null; break;
    case 'reset': begin('focus', settings.focus, false); break;
    case 'break': begin('break', settings.breakMinutes); break;
    case 'snooze': begin('focus', 5); next.snoozed = true; break;
    case 'finish': begin('focus', settings.focus, settings.autoResume); next.snoozed = false; break;
    case 'elapsed':
      if (!next.running || remaining(next, now) > 0) return next;
      if (next.phase === 'focus') { if (!next.snoozed) { next.completed += 1; next.focusMinutes += next.total / 60000; } next.snoozed = false; begin('break', settings.breakMinutes); }
      else begin('focus', settings.focus, settings.autoResume);
      break;
    default: throw new Error('Unknown timer command');
  }
  if (command === 'reset') next.snoozed = false;
  return next;
}
