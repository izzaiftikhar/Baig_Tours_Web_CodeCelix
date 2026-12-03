import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../../src/app.js';

test('GET /api/v1/health returns a healthy API response without a database connection', async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/v1/health`);
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.success, true);
  assert.equal(payload.statusCode, 200);
  assert.match(payload.message, /healthy/i);
});
