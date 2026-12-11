// @vitest-environment node
import {spawn} from 'node:child_process';
import {afterAll, beforeAll, describe, expect, it} from 'vitest';

const API_BASE = 'http://127.0.0.1:5191';

async function isServerUp() {
  try {
    const res = await fetch(`${API_BASE}/api/rooms`);
    return res.ok;
  } catch {
    return false;
  }
}

async function waitForServer(timeoutMs = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isServerUp()) return;
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Backend server did not start on port 5191 in time');
}

describe('Real backend API GET /api/rooms', () => {
  let serverProc = null;

  beforeAll(async () => {
    if (!(await isServerUp())) {
      serverProc = spawn(process.execPath, ['server/index.js'], {
        cwd: process.cwd(),
        stdio: 'ignore',
      });
      await waitForServer();
    }
  });

  afterAll(() => {
    if (serverProc && !serverProc.killed) {
      serverProc.kill();
    }
  });

  it('returns the real SQLite seeded rooms and excludes mockup rooms', async () => {
    const response = await fetch(`${API_BASE}/api/rooms`);
    expect(response.status).toBe(200);

    const rooms = await response.json();
    expect(rooms).toEqual([
      {id: 1, name: 'Phòng Sen', capacity: 6},
      {id: 2, name: 'Phòng Trúc', capacity: 10},
      {id: 3, name: 'Phòng Mai', capacity: 20},
    ]);

    for (const room of rooms) {
      expect(Object.keys(room).sort()).toEqual(['capacity', 'id', 'name']);
    }
  });
});
