import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, it, vi} from 'vitest';
import Rooms from '../src/Rooms.jsx';

const ROOMS = [
  {id: 1, name: 'Phòng Sen', capacity: 6},
  {id: 2, name: 'Phòng Trúc', capacity: 10},
  {id: 3, name: 'Phòng Mai', capacity: 20},
];

const BOOKINGS = [
  {
    id: 1,
    roomId: 1,
    roomName: 'Phòng Sen',
    owner: 'Nam',
    title: 'Họp nhóm tuần',
    date: '2026-12-14',
    startTime: '09:00',
    endTime: '10:00',
  },
  {
    id: 2,
    roomId: 3,
    roomName: 'Phòng Mai',
    owner: 'Nam',
    title: 'Demo cho khách',
    date: '2026-12-15',
    startTime: '14:00',
    endTime: '15:30',
  },
];

function stubAppApis() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      if (url === '/api/rooms') {
        return {ok: true, json: async () => ROOMS};
      }
      if (url === '/api/bookings?owner=Nam') {
        return {ok: true, json: async () => BOOKINGS};
      }
      return {ok: false, json: async () => ({error: 'Not found'})};
    }),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
  vi.resetModules();
});

describe('Hồi quy và cô lập phạm vi Ex10 (chỉ làm Việc 1, chưa làm Việc 2 và Việc 3)', () => {
  it('màn Phòng họp giữ nguyên hiện trạng (chưa triển khai Việc 2: không có chọn ngày hay số lịch)', async () => {
    stubAppApis();
    const {container} = render(<Rooms onBookRoom={vi.fn()} />);

    expect(await screen.findByText('Phòng Sen')).toBeInTheDocument();
    expect(screen.getByText('Sức chứa: 6 người')).toBeInTheDocument();
    expect(screen.getByText('Phòng Trúc')).toBeInTheDocument();
    expect(screen.getByText('Phòng Mai')).toBeInTheDocument();
    expect(container.querySelector('input[type="date"]')).toBeNull();
  });

  it('màn Đặt phòng giữ nguyên tiêu đề gốc (chưa triển khai Việc 3) và điều hướng sang Lịch của tôi có ô tìm', async () => {
    stubAppApis();
    const user = userEvent.setup();
    const root = document.createElement('div');
    root.id = 'root';
    document.body.appendChild(root);

    await import('../src/main.jsx');

    expect(await screen.findByRole('heading', {level: 1, name: 'Phòng họp'})).toBeInTheDocument();

    // Việc 3 chưa được triển khai trong Ex10: tiêu đề vẫn là 'Đặt phòng họp'
    await user.click(screen.getByRole('button', {name: 'Đặt phòng'}));
    expect(screen.getByRole('heading', {level: 1, name: 'Đặt phòng họp'})).toBeInTheDocument();
    expect(screen.queryByRole('heading', {level: 1, name: 'Đặt phòng mới'})).not.toBeInTheDocument();

    // Điều hướng sang Lịch của tôi: Việc 1 hoạt động end-to-end qua App
    await user.click(screen.getByRole('button', {name: 'Lịch của tôi'}));
    expect(screen.getByRole('heading', {level: 1, name: 'Lịch của tôi'})).toBeInTheDocument();
    const searchInput = await screen.findByLabelText(/tìm theo nội dung/i);
    await user.type(searchInput, 'demo');
    expect(screen.getByText('Demo cho khách')).toBeInTheDocument();
    expect(screen.queryByText('Họp nhóm tuần')).not.toBeInTheDocument();
  });
});
