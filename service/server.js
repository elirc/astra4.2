import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

// Starter for practice items 4-5. Same rules as extension/model.js applyMessage: a saved message
// carries an expectedRevision; here every row has its own version and PUT carries it in If-Match.
export function createApp(dbPath = ':memory:') {
  const db = new DatabaseSync(dbPath);
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const owner = (req) => String(req.headers['x-owner'] ?? '').trim();   // practice item 5 replaces this with a session
  const json = (res, status, body, headers = {}) => { res.writeHead(status, { 'content-type': 'application/json', ...headers }); res.end(JSON.stringify(body)); };
  const body = (req) => new Promise((resolve, reject) => { let raw = ''; req.on('data', (c) => { raw += c; if (raw.length > 64_000) reject(new Error('too large')); }); req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error('bad json')); } }); });
  const valid = (r) => typeof r.title === 'string' && r.title.trim().length >= 1 && r.title.length <= 80 && typeof r.message === 'string' && r.message.length <= 500;

  return createServer(async (req, res) => {
    const who = owner(req); if (!who) return json(res, 401, { error: 'x-owner required' });
    const url = new URL(req.url, 'http://localhost'); const m = /^\/reminders(?:\/([^/]+))?$/.exec(url.pathname);
    if (!m) return json(res, 404, { error: 'not found' });
    try {
      if (req.method === 'GET' && !m[1]) return json(res, 200, db.prepare('SELECT * FROM reminders WHERE owner = ? ORDER BY updated_at DESC').all(who));
      if (req.method === 'GET') { const row = db.prepare('SELECT * FROM reminders WHERE id = ? AND owner = ?').get(m[1], who); return row ? json(res, 200, row, { etag: `"${row.version}"` }) : json(res, 404, { error: 'not found' }); }
      if (req.method === 'POST' && !m[1]) {
        const r = await body(req); if (!valid(r)) return json(res, 400, { error: 'title 1-80 chars, message up to 500' });
        const row = { id: randomUUID(), owner: who, title: r.title.trim(), message: r.message, version: 1, updated_at: new Date().toISOString() };
        db.prepare('INSERT INTO reminders (id, owner, title, message, version, updated_at) VALUES (?, ?, ?, ?, ?, ?)').run(row.id, row.owner, row.title, row.message, 1, row.updated_at);
        return json(res, 201, row, { etag: '"1"' });
      }
      if (req.method === 'PUT' && m[1]) {
        const match = /^"(\d+)"$/.exec(req.headers['if-match'] ?? ''); if (!match) return json(res, 428, { error: 'If-Match with the version you loaded is required' });
        const r = await body(req); if (!valid(r)) return json(res, 400, { error: 'title 1-80 chars, message up to 500' });
        const expected = Number(match[1]);
        const result = db.prepare('UPDATE reminders SET title = ?, message = ?, version = version + 1, updated_at = ? WHERE id = ? AND owner = ? AND version = ?').run(r.title.trim(), r.message, new Date().toISOString(), m[1], who, expected);
        if (result.changes === 0) return db.prepare('SELECT 1 FROM reminders WHERE id = ? AND owner = ?').get(m[1], who) ? json(res, 409, { error: 'Changed elsewhere. Reopen this view before saving; your draft is preserved.' }) : json(res, 404, { error: 'not found' });
        return json(res, 200, db.prepare('SELECT * FROM reminders WHERE id = ?').get(m[1]), { etag: `"${expected + 1}"` });
      }
      if (req.method === 'DELETE' && m[1]) { const r = db.prepare('DELETE FROM reminders WHERE id = ? AND owner = ?').run(m[1], who); res.writeHead(r.changes ? 204 : 404); return res.end(); }
      return json(res, 405, { error: 'method not allowed' });
    } catch (error) { return json(res, error.message === 'bad json' || error.message === 'too large' ? 400 : 500, { error: error.message }); }
  });
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'))) {
  const port = Number(process.env.PORT ?? 4320);
  createApp(process.env.REMINDERS_DB ?? 'reminders.sqlite').listen(port, '127.0.0.1', () => console.log(`reminders service on http://127.0.0.1:${port}`));
}
