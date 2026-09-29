import { createIcons, Timer, Image, MessageSquare, SlidersHorizontal, Pause, Play, ShieldCheck, Flower2, Clock3, Coffee, Pencil, RotateCcw, Expand, Shuffle, Check, Hourglass, Sprout, Upload, X, AlarmClock, ArrowRight, Trash2 } from 'lucide';
import { defaults, freshState, remaining, transition } from '../extension/state.js';
import { layout } from './layout.js';
import { normalize, parsePreview, applyMessage } from '../extension/model.js';
const iconSet = { Timer, Image, MessageSquare, SlidersHorizontal, Pause, Play, ShieldCheck, Flower2, Clock3, Coffee, Pencil, RotateCcw, Expand, Shuffle, Check, Hourglass, Sprout, Upload, X, AlarmClock, ArrowRight, Trash2 };
const icons = () => createIcons({ icons: iconSet });
document.querySelector('#app').innerHTML = layout;
const $ = selector => document.querySelector(selector);
const extension = Boolean(globalThis.chrome?.runtime?.id);
const breakWindow = extension && new URLSearchParams(location.search).has('break');
const key = 'interlude-v1';
const artworks = [
  { id: 'lilies', title: 'Water Lilies', artist: 'Claude Monet, 1906', src: 'assets/lilies.jpg' },
  { id: 'river', title: 'Bordighera', artist: 'Claude Monet, 1884', src: 'assets/river.jpg' },
  { id: 'garden', title: 'Cliff Walk at Pourville', artist: 'Claude Monet, 1882', src: 'assets/garden.jpg' },
];
let settings = { ...defaults }, state = freshState(), previewing = false, busy = false, currentView = 'timer', toastTimeout;

let revision = 0, presets = [], messageRevision = 0, settingsRevision = 0, presetRevision = 0, editingPresetId = null, presetDirty = false;
function localRead() { return parsePreview(localStorage.getItem(key)); }
async function send(message = { type: 'read' }) {
  let data;
  if (extension) data = await chrome.runtime.sendMessage(message);
  else {
    if (!navigator.locks?.request) throw new Error('Open Interlude on localhost in a browser with Web Locks.');
    data = await navigator.locks.request(key, async () => {
      const stored = localRead(); const next = applyMessage(stored,message);
      if (message.type === 'command' && stored.state.phase !== 'break' && next.state.phase === 'break' && next.settings.shuffle) {
        const choices = artworks.filter(art => art.id !== next.settings.art); next.settings.art = choices[Math.floor(Math.random()*choices.length)].id; next.revision++;
      }
      const accepted = normalize(next);
      if (message.type !== 'read') localStorage.setItem(key,JSON.stringify(accepted));
      return accepted;
    });
  }
  if (data?.error) throw new Error(data.error);
  settings = data.settings; state = data.state; revision = data.revision; presets = data.presets;
  return data;
}
function toast(message) {
  $('#toast').textContent = message; $('#toast').hidden = false;
  clearTimeout(toastTimeout); toastTimeout = setTimeout(() => $('#toast').hidden = true, 3500);
}
function selectedArt() {
  if (settings.art === 'custom' && settings.customArt) return { id: 'custom', title: settings.customName || 'Your artwork', artist: 'Personal collection', src: settings.customArt };
  return artworks.find(art => art.id === settings.art) || artworks[0];
}
function format(ms) { const seconds = Math.ceil(ms / 1000); return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0'); }
function renderTimer() {
  const left = remaining(state), inBreak = state.phase === 'break';
  $('#countdown').textContent = format(left);
  document.title = (state.running ? format(left) + ' - ' : '') + 'Interlude';
  $('#progress-ring').style.strokeDashoffset = String(885.93 * (1 - Math.min(1, left / state.total)));
  $('#timer-status').textContent = state.running ? (inBreak ? 'A moment to breathe' : 'Finding your focus') : (left < state.total ? 'On pause' : 'Ready when you are');
  $('#timer-kicker').textContent = inBreak ? 'A LITTLE ROOM TO BREATHE' : 'TIME TO SETTLE IN';
  $('#timer-caption').textContent = inBreak ? 'Until a fresh start' : 'Until your next art break';
  const label = state.running ? 'Pause timer' : left < state.total ? 'Resume timer' : 'Start focus';
  if ($('#toggle-timer').dataset.label !== label) {
    $('#toggle-timer').innerHTML = '<i data-lucide="' + (state.running ? 'pause' : 'play') + '"></i><span>' + label + '</span>';
    $('#toggle-timer').dataset.label = label; icons();
  }
  document.querySelectorAll('[data-mode]').forEach(button => { const active = button.dataset.mode === state.phase; button.classList.toggle('selected', active); button.setAttribute('aria-pressed', String(active)); });
  const isToday = state.day === new Date().toLocaleDateString();
  const completed = isToday ? state.completed : 0;
  $('#completed-stat').textContent = completed;
  $('#minutes-stat').textContent = isToday ? Math.round(state.focusMinutes) : 0;
  $('#session-count').textContent = completed ? completed + (completed === 1 ? ' session today' : ' sessions today') : 'A fresh start today';
  document.querySelectorAll('.session-dots>span:not(.session-text)').forEach((dot, index) => dot.classList.toggle('done', index < completed));
  $('#footer-status').textContent = state.running ? (inBreak ? 'Take your time. This moment is yours.' : 'Your next pause at ' + new Date(state.deadline).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.') : 'Your next pause is a start away.';
  $('#break-countdown').textContent = previewing ? 'YOUR MOMENT OF PAUSE' : format(left) + '  /  BREATHE A LITTLE';
  if (inBreak && (!extension || breakWindow) && !$('#break-dialog').open) showBreak(false);
  if (!inBreak && !previewing && $('#break-dialog').open) closeDialog();
}
function renderArt() {
  const art = selectedArt();
  for (const id of ['preview-art', 'message-art', 'break-art']) {
    if ($( '#' + id).getAttribute('src') !== art.src) $('#' + id).src = art.src;
    $('#' + id).alt = art.title + ' - ' + art.artist;
  }
  $('#art-title').textContent = art.title; $('#art-artist').textContent = art.artist;
  $('#art-index').textContent = art.id === 'custom' ? 'YOURS' : String(artworks.indexOf(art) + 1).padStart(2, '0') + ' / 03';
  $('#preview-message').textContent = settings.message; $('#break-message').textContent = settings.message;
  $('#break-credit').textContent = art.title + ' - ' + art.artist;
  $('#focus-summary').textContent = settings.focus; $('#break-summary').textContent = settings.breakMinutes;
  $('#shuffle-art').checked = settings.shuffle;
  $('#remove-art').hidden = !settings.customArt;
}
function renderGallery() {
  const collection = [...artworks];
  if (settings.customArt) collection.push({ id: 'custom', title: settings.customName || 'Your artwork', artist: 'Personal collection', src: settings.customArt });
  $('#art-grid').replaceChildren();
  for (const art of collection) {
    const card = document.createElement('button');
    card.className = 'art-card' + (art.id === settings.art ? ' selected' : '');
    card.setAttribute('aria-pressed', String(art.id === settings.art));
    card.innerHTML = '<img><div class="art-info"><strong></strong><span class="muted"></span></div>' + (art.id === settings.art ? '<span class="selected-check"><i data-lucide="check"></i></span>' : '');
    card.querySelector('img').src = art.src; card.querySelector('img').alt = art.title;
    card.querySelector('strong').textContent = art.title;
    card.querySelector('.muted').textContent = art.artist;
    card.addEventListener('click', () => saveSettings({ art: art.id }, 'Artwork selected'));
    $('#art-grid').append(card);
  }
  icons();
}
function fillEditors() {
  messageRevision = revision; settingsRevision = revision;
  $('#message-input').value = settings.message; updateMessagePreview();
  $('#focus-length').value = settings.focus; $('#break-length').value = settings.breakMinutes;
  $('#fullscreen-setting').checked = settings.fullscreen; $('#auto-resume').checked = settings.autoResume;
}
function updateMessagePreview() {
  $('#live-message').textContent = $('#message-input').value;
  $('#character-count').textContent = $('#message-input').value.length + ' / 500';
}
function navigate(view) {
  currentView = view;
  document.querySelectorAll('.view').forEach(el => el.hidden = el.id !== view + '-view');
  document.querySelectorAll('[data-view]').forEach(button => {
    button.classList.toggle('active', button.dataset.view === view);
    if (button.dataset.view === view) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  const headings = { timer: ['YOUR DAILY RHYTHM', 'Make space for a pause.', 'A little focus. A little art. A fresh perspective.'], art: ['A WINDOW INTO SOMETHING ELSE', 'Find your quiet.', 'A collection for wandering eyes and resting minds.'], message: ['WORDS TO COME BACK TO', 'Leave yourself a little kindness.', 'A reminder from you, to you.'], settings: ['AT YOUR OWN PACE', 'Find your rhythm.', 'A little structure. Plenty of room to breathe.'] };
  ['eyebrow', 'page-title', 'page-description'].forEach((id, i) => $('#' + id).textContent = headings[view][i]);
  if (view === 'art') renderGallery();
  if (view === 'message' || view === 'settings') fillEditors();
  if (view === 'message') { clearPreset(); renderPresets(); }
}
async function saveSettings(patch, confirmation, expectedRevision = revision) {
  try {
    const saved = await send({ type: 'settings', settings: patch, expectedRevision });
    if (currentView === 'message') messageRevision = revision; if (currentView === 'settings') settingsRevision = revision;
    renderArt(); renderTimer(); if (currentView === 'art') renderGallery();
    toast(saved.warning || confirmation);
  } catch (error) { toast(error.message || 'Your changes could not be saved.'); }
}
async function command(action) {
  if (busy) return;
  busy = true;
  try { const saved = await send({ type: 'command', command: action }); renderArt(); renderTimer(); if (saved.warning) toast(saved.warning); }
  catch (error) { toast(error.message || 'The timer could not be updated.'); }
  finally { busy = false; }
}
function showBreak(preview) {
  previewing = preview; renderArt();
  $('#snooze').hidden = preview;
  $('#end-break').innerHTML = '<i data-lucide="arrow-right"></i>' + (preview ? 'Back to timer' : 'Back to focus');
  $('#break-countdown').textContent = preview ? 'YOUR MOMENT OF PAUSE' : format(remaining(state)) + '  /  BREATHE A LITTLE';
  if (!$('#break-dialog').open) $('#break-dialog').showModal();
  icons();
}
function closeDialog() {
  $('#break-dialog').close();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
async function dismiss(action = 'finish') {
  if (previewing) { previewing = false; closeDialog(); return; }
  await command(action);
}
document.querySelectorAll('[data-view],[data-go]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.view || button.dataset.go)));
$('#toggle-timer').addEventListener('click', () => command(state.running ? 'pause' : 'start'));
$('#reset-timer').addEventListener('click', () => command('reset'));
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => command(button.dataset.mode === 'break' ? 'break' : 'reset')));
$('#preview').addEventListener('click', async () => {
  if (settings.fullscreen && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen().catch(() => {});
  showBreak(true);
});
$('#close-break').addEventListener('click', () => dismiss());
$('#end-break').addEventListener('click', () => dismiss());
$('#snooze').addEventListener('click', () => dismiss('snooze'));
$('#break-dialog').addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
$('#message-input').addEventListener('input', updateMessagePreview);
$('#message-form').addEventListener('submit', event => { event.preventDefault(); saveSettings({ message: $('#message-input').value }, 'Your message is saved', messageRevision); });
$('#settings-form').addEventListener('submit', event => {
  event.preventDefault();
  saveSettings({ focus: Number($('#focus-length').value), breakMinutes: Number($('#break-length').value), fullscreen: $('#fullscreen-setting').checked, autoResume: $('#auto-resume').checked }, state.running ? 'Settings saved for your next session' : 'Your rhythm is saved', settingsRevision);
});
document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click', () => { $('#focus-length').value = button.dataset.preset; $('#break-length').value = button.dataset.preset === '50' ? 10 : 5; }));
$('#shuffle-art').addEventListener('change', () => saveSettings({ shuffle: $('#shuffle-art').checked }, 'Art rotation updated'));
$('#art-upload').addEventListener('change', async event => {
  const file = event.target.files[0]; if (!file) return; const uploadRevision = revision;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) { toast('Choose a JPG, PNG, or WebP under 10 MB.'); event.target.value = ''; return; }
  try {
    const bitmap = await createImageBitmap(file), scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas'); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fafbf8'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
    await saveSettings({ customArt: canvas.toDataURL('image/jpeg', .85), customName: file.name.replace(/\.[^.]+$/, '').slice(0, 70), art: 'custom' }, 'Your artwork is ready', uploadRevision);
  } catch { toast('This image could not be opened. Try another file.'); }
  event.target.value = '';
});
$('#remove-art').addEventListener('click', () => saveSettings({ customArt: null, customName: null, art: 'lilies' }, 'Uploaded artwork removed'));

const library = document.createElement('section'); library.className = 'saved-messages';
library.innerHTML = '<h2>Saved messages</h2><p class="muted">Keep up to 30 reminders. Use copies one into your message draft.</p><div id="preset-list"></div><form id="preset-form"><label for="preset-title">Title</label><input id="preset-title" maxlength="80" required><label for="preset-message">Saved message text</label><textarea id="preset-message" maxlength="500" rows="3" required></textarea><div class="preset-actions"><button class="primary" id="preset-save" type="submit">Create saved message</button><button class="secondary" id="preset-cancel" type="button">Clear saved-message form</button></div><p id="preset-error" role="alert"></p></form>';
$('#message-view').append(library);
function clearPreset() { presetDirty = false; editingPresetId = null; presetRevision = revision; $('#preset-title').value = ''; $('#preset-message').value = ''; $('#preset-save').textContent = 'Create saved message'; $('#preset-error').textContent = ''; }
function renderPresets() {
  $('#preset-list').replaceChildren();
  for (const preset of presets) {
    const card = document.createElement('article'); card.className = 'preset-card'; const heading = document.createElement('h3'); heading.textContent = preset.title;
    const text = document.createElement('p'); text.textContent = preset.message; const actions = document.createElement('div'); actions.className = 'preset-actions';
    const button = (label, handler) => { const node = document.createElement('button'); node.type = 'button'; node.className = 'secondary'; node.textContent = label; node.addEventListener('click',handler); return node; };
    actions.append(button(`Use ${preset.title}`,()=>{ messageRevision = revision; $('#message-input').value = preset.message; updateMessagePreview(); toast('Message copied into your draft. Save message to apply it.'); }), button(`Edit ${preset.title}`,()=>{ editingPresetId = preset.id; presetDirty = true; presetRevision = revision; $('#preset-title').value = preset.title; $('#preset-message').value = preset.message; $('#preset-save').textContent = 'Update saved message'; $('#preset-error').textContent = ''; $('#preset-title').focus(); }), button(`Delete ${preset.title}`,async()=>{
      if (!confirm(`Delete saved message "${preset.title}"? Your active reminder stays unchanged.`)) return;
      try { await send({type:'preset',action:'delete',id:preset.id,expectedRevision:revision}); if(editingPresetId===preset.id)clearPreset();renderPresets();toast('Saved message deleted.'); } catch(error) { $('#preset-error').textContent = error.message; }
    }));card.append(heading,text,actions);$('#preset-list').append(card);
  }
}
$('#preset-cancel').addEventListener('click',clearPreset);
for (const id of ['preset-title','preset-message']) $('#'+id).addEventListener('input',()=>{ if(!presetDirty){presetRevision=revision;presetDirty=true;} });
$('#preset-form').addEventListener('submit',async event=>{
  event.preventDefault(); const preset = {id:editingPresetId || crypto.randomUUID(),title:$('#preset-title').value,message:$('#preset-message').value};
  try { await send({type:'preset',action:editingPresetId?'update':'create',id:editingPresetId || undefined,preset,expectedRevision:presetRevision});clearPreset();renderPresets();toast('Saved message stored.'); }
  catch(error) { $('#preset-error').textContent = error.message; }
});
const recovery = document.createElement('section'); recovery.className = 'data-tools';
recovery.innerHTML = '<h2>Your local data</h2><p class="muted">Export settings, timer state and saved messages. The preview and extension use separate storage.</p><button class="secondary" id="export-data">Export local data</button><button class="secondary" id="reset-preview">Reset browser preview data</button>';
$('#settings-view').append(recovery);$('#reset-preview').hidden = extension;
$('#export-data').addEventListener('click',async()=>{
  try { const raw = extension ? JSON.stringify(await chrome.storage.local.get(['settings','state','revision','presets']),null,2) : localStorage.getItem(key) || '{}';const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='interlude-local-data.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000); }
  catch(error){toast('Export failed: '+error.message);}
});
$('#reset-preview').addEventListener('click',async()=>{
  if(extension)return;const expected=localStorage.getItem(key);if(!confirm('Replace browser preview settings, timer and saved messages with defaults? Export first to keep a copy.'))return;
  try { await navigator.locks.request(key,async()=>{if(localStorage.getItem(key)!==expected)throw new Error('Preview changed elsewhere. Review before resetting.');localStorage.setItem(key,JSON.stringify(normalize()));});location.reload(); }
  catch(error){toast('Reset failed: '+error.message);}
});
async function refresh() {
  if (busy) return;
  try { const loaded = await send(); renderTimer(); renderArt(); renderPresets(); if (loaded.warning) toast(loaded.warning); }
  catch { /* Keep the last visible state if the extension is reloading. */ }
}
if (extension) chrome.storage.onChanged.addListener((changes, area) => { if (area === 'local' && (changes.state || changes.settings)) refresh(); });
else window.addEventListener('storage', event => { if (event.key === key) refresh(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
async function initialize() {
  await send(); fillEditors(); clearPreset(); renderPresets(); renderArt(); renderTimer(); icons();
  $('#today').textContent = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  $('#environment-label').textContent = extension ? 'Chrome extension' : 'Browser timer';
  if (breakWindow) {
    if (state.phase === 'break') { document.body.classList.add('break-window'); showBreak(false); }
    else location.replace('index.html');
  }
  setInterval(() => {
    if (!extension && state.running && remaining(state) <= 0) command('elapsed');
    else renderTimer();
  }, 250);
}
initialize().catch(error => toast('Unable to load Interlude: ' + error.message));
