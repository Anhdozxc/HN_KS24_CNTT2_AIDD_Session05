// @vitest-environment node
import {spawn} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import path from 'node:path';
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

describe('Real backend API contract for Room Schedule & legacy screens', () => {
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

  it('GET /api/rooms returns real SQLite rooms', async () => {
    const response = await fetch(`${API_BASE}/api/rooms`);
    expect(response.status).toBe(200);
    const rooms = await response.json();
    expect(rooms).toEqual([
      {id: 1, name: 'Phòng Sen', capacity: 6},
      {id: 2, name: 'Phòng Trúc', capacity: 10},
      {id: 3, name: 'Phòng Mai', capacity: 20},
    ]);
  });

  it('GET /api/bookings excludes cancelled bookings and sorts by date ASC, startTime ASC', async () => {
    const testTitleA = '__TDD_SORT_LATE__';
    const testTitleB = '__TDD_SORT_EARLY__';
    const testTitleCancelled = '__TDD_CANCELLED__';

    const dbPath = path.join(process.cwd(), 'server', 'data.db');

    try {
      // Create 3 bookings on far-future dates in reverse order
      const r1 = await fetch(`${API_BASE}/api/bookings`, {
        method: 'POST',
        body: JSON.stringify({
          roomId: 1,
          owner: 'QA',
          title: testTitleA,
          date: '2099-05-10',
          startTime: '15:00',
          endTime: '16:00',
        }),
      });
      expect(r1.status).toBe(201);

      const r2 = await fetch(`${API_BASE}/api/bookings`, {
        method: 'POST',
        body: JSON.stringify({
          roomId: 1,
          owner: 'QA',
          title: testTitleB,
          date: '2099-05-10',
          startTime: '08:30',
          endTime: '09:30',
        }),
      });
      expect(r2.status).toBe(201);

      const r3 = await fetch(`${API_BASE}/api/bookings`, {
        method: 'POST',
        body: JSON.stringify({
          roomId: 1,
          owner: 'QA',
          title: testTitleCancelled,
          date: '2099-05-09',
          startTime: '10:00',
          endTime: '11:00',
        }),
      });
      expect(r3.status).toBe(201);

      // Find the booking to cancel via GET /api/bookings
      const beforeCancelRes = await fetch(`${API_BASE}/api/bookings`);
      expect(beforeCancelRes.status).toBe(200);
      const beforeCancel = await beforeCancelRes.json();
      const target = beforeCancel.find((b) => b.title === testTitleCancelled);
      expect(target).toBeDefined();

      // Cancel it
      const cancelRes = await fetch(`${API_BASE}/api/bookings/${target.id}/cancel`, {method: 'PATCH'});
      expect(cancelRes.status).toBe(200);

      // Verify GET /api/bookings excludes cancelled row and keeps remaining sorted ASC
      const afterCancelRes = await fetch(`${API_BASE}/api/bookings`);
      expect(afterCancelRes.status).toBe(200);
      const afterCancel = await afterCancelRes.json();

      expect(afterCancel.some((b) => b.title === testTitleCancelled)).toBe(false);

      const qaBookings = afterCancel.filter((b) => b.owner === 'QA');
      expect(qaBookings.map((b) => b.title)).toEqual([testTitleB, testTitleA]);

      // Verify whole response is sorted by date ASC, startTime ASC
      for (let i = 1; i < afterCancel.length; i += 1) {
        const prevKey = `${afterCancel[i - 1].date} ${afterCancel[i - 1].startTime}`;
        const currKey = `${afterCancel[i].date} ${afterCancel[i].startTime}`;
        expect(prevKey <= currKey).toBe(true);
      }
    } finally {
      const cleanupDb = new DatabaseSync(dbPath);
      cleanupDb.prepare('DELETE FROM bookings WHERE owner = ?').run('QA');
      cleanupDb.close();
    }
  });

  it('GET /api/bookings?owner=Nam continues returning only Nam active bookings', async () => {
    const response = await fetch(`${API_BASE}/api/bookings?owner=Nam`);
    expect(response.status).toBe(200);
    const rows = await response.json();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(row.owner).toBe('Nam');
    }
  });
});
