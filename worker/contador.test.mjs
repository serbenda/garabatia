// Tests for the counter Worker against an in-memory SQLite database that behaves like D1.
// Run with: node --test worker/contador.test.mjs   (Node 22 or later, for node:sqlite)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from './contador.js';

function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const DB = {
    prepare(sql) {
      let args = [];
      const st = {
        bind(...a) { args = a; return st; },
        async first() { return db.prepare(sql).get(...args) ?? null; },
        async run() { return db.prepare(sql).run(...args); }
      };
      return st;
    }
  };
  const env = { DB, SALT: 'test' };
  const call = async (method, { origin = 'https://garabatia.com', ip = '1.2.3.4', path = '/arcoiris' } = {}) => {
    const res = await worker.fetch(new Request('https://api.garabatia.com' + path, { method, headers: { Origin: origin, 'CF-Connecting-IP': ip } }), env);
    return { status: res.status, body: await res.json().catch(() => null), headers: res.headers };
  };
  return { db, call };
}

test('starts at zero and counts', async () => {
  const { call } = setup();
  assert.deepEqual((await call('GET')).body, { total: 0 });
  assert.deepEqual((await call('POST')).body, { total: 1 });
  assert.deepEqual((await call('GET')).body, { total: 1 });
});

test('other websites cannot add rainbows', async () => {
  const { call } = setup();
  const r = await call('POST', { origin: 'https://example.com' });
  assert.equal(r.status, 403);
  assert.deepEqual((await call('GET')).body, { total: 0 });
});

test('one connection adds at most 40 a day', async () => {
  const { call } = setup();
  for (let i = 0; i < 45; i++) await call('POST');
  assert.equal((await call('GET')).body.total, 40);
  assert.equal((await call('POST', { ip: '5.6.7.8' })).body.total, 41);
});

test('the IP address is never stored', async () => {
  const { db, call } = setup();
  await call('POST', { ip: '9.9.9.9' });
  const rows = db.prepare('SELECT * FROM visitas').all();
  assert.equal(rows.length, 1);
  assert.ok(!JSON.stringify(rows).includes('9.9.9.9'));
  assert.match(rows[0].clave, /^[0-9a-f]{32}$/);
});

test('CORS answers only garabatia.com and localhost', async () => {
  const { call } = setup();
  assert.equal((await call('GET', { origin: 'http://localhost:8000' })).headers.get('access-control-allow-origin'), 'http://localhost:8000');
  assert.equal((await call('GET', { origin: 'https://evil.example' })).headers.get('access-control-allow-origin'), 'https://garabatia.com');
  assert.equal((await call('OPTIONS')).status, 204);
});

test('unknown paths and methods', async () => {
  const { call } = setup();
  assert.equal((await call('GET', { path: '/' })).status, 404);
  assert.equal((await call('DELETE')).status, 405);
});
