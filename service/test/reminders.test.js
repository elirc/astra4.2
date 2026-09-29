import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';

async function withServer(fn) {
  const server = createApp(':memory:');
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = (method, path, { body, headers = {} } = {}) => fetch(base + path, { method, headers: { 'content-type': 'application/json', 'x-owner': 'ada', ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
  try { await fn(call); } finally { server.close(); }
}

test('two competing PUTs: the loser gets 409 and the winner\'s text stays', async () => {
  await withServer(async (call) => {
    const created = await (await call('POST', '/reminders', { body: { title: 'Stretch', message: 'Stand up' } })).json();
    const a = call('PUT', `/reminders/${created.id}`, { body: { title: 'Stretch', message: 'From tab A' }, headers: { 'if-match': '"1"' } });
    const b = call('PUT', `/reminders/${created.id}`, { body: { title: 'Stretch', message: 'From tab B' }, headers: { 'if-match': '"1"' } });
    const [ra, rb] = await Promise.all([a, b]);
    const statuses = [ra.status, rb.status].sort();
    assert.deepEqual(statuses, [200, 409]);
    const row = await (await call('GET', `/reminders/${created.id}`)).json();
    assert.equal(row.version, 2);
    const winner = ra.status === 200 ? 'From tab A' : 'From tab B';
    assert.equal(row.message, winner);
  });
});

test('validation and preconditions: 400 on a long title, 428 without If-Match, 404 for another owner', async () => {
  await withServer(async (call) => {
    assert.equal((await call('POST', '/reminders', { body: { title: 'x'.repeat(81), message: '' } })).status, 400);
    const created = await (await call('POST', '/reminders', { body: { title: 'Water', message: 'Drink' } })).json();
    assert.equal((await call('PUT', `/reminders/${created.id}`, { body: { title: 'Water', message: 'Drink more' } })).status, 428);
    assert.equal((await call('GET', `/reminders/${created.id}`, { headers: { 'x-owner': 'grace' } })).status, 404);
  });
});
