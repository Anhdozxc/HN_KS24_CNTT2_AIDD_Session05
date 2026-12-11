import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import RoomSchedule from '../src/RoomSchedule.jsx';

const MOCK_ROOMS = [
  {id: 1, name: 'Phòng Sen', capacity: 6},
  {id: 2, name: 'Phòng Trúc', capacity: 10},
  {id: 3, name: 'Phòng Mai', capacity: 20},
];

const MOCK_BOOKINGS = [
  {
    id: 10,
    roomId: 1,
    roomName: 'Phòng Sen',
    owner: 'Lan',
    title: 'Họp tổng kết chiều',
    date: '2026-12-16',
    startTime: '15:00',
    endTime: '16:30',
  },
  {
    id: 11,
    roomId: 1,
    roomName: 'Phòng Sen',
    owner: 'Nam',
    title: 'Họp giao ban trưa',
    date: '2026-12-14',
    startTime: '13:30',
    endTime: '14:30',
  },
  {
    id: 12,
    roomId: 1,
    roomName: 'Phòng Sen',
    owner: 'Nam',
    title: 'Họp nhóm tuần',
    date: '2026-12-14',
    startTime: '09:00',
    endTime: '10:00',
  },
  {
    id: 13,
    roomId: 1,
    roomName: 'Phòng Sen',
    owner: 'Minh',
    title: 'Lịch đã hủy (camelCase)',
    date: '2026-12-14',
    startTime: '10:30',
    endTime: '11:30',
    cancelledAt: '2026-12-11T09:00:00.000Z',
  },
  {
    id: 14,
    roomId: 1,
    roomName: 'Phòng Sen',
    owner: 'An',
    title: 'Lịch đã hủy (snake_case)',
    date: '2026-12-15',
    startTime: '08:00',
    endTime: '09:00',
    cancelled_at: '2026-12-11T09:30:00.000Z',
  },
  {
    id: 15,
    roomId: 2,
    roomName: 'Phòng Trúc',
    owner: 'Hà',
    title: 'Phỏng vấn ứng viên',
    date: '2026-12-20',
    startTime: '14:30',
    endTime: '16:00',
  },
  {
    id: 16,
    roomId: 3,
    roomName: 'Phòng Mai',
    owner: 'Nam',
    title: 'Demo bị hủy',
    date: '2026-12-15',
    startTime: '14:00',
    endTime: '15:30',
    cancelled_at: '2026-12-11T10:00:00.000Z',
  },
];

function createFetchMock({rooms = MOCK_ROOMS, bookings = MOCK_BOOKINGS, roomsOk = true, bookingsOk = true} = {}) {
  return vi.fn(async (url) => {
    if (url === '/api/rooms') {
      if (!roomsOk) {
        return {ok: false, status: 500, json: async () => ({error: 'Lỗi tải phòng'})};
      }
      return {ok: true, status: 200, json: async () => rooms};
    }
    if (url === '/api/bookings') {
      if (!bookingsOk) {
        return {ok: false, status: 500, json: async () => ({error: 'Lỗi tải lịch'})};
      }
      return {ok: true, status: 200, json: async () => bookings};
    }
    throw new Error(`Unexpected fetch URL: ${url}`);
  });
}

describe('RoomSchedule screen (read-only)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loads rooms from GET /api/rooms and prompts the receptionist to choose a room', async () => {
    const fetchMock = createFetchMock();
    globalThis.fetch = fetchMock;

    render(<RoomSchedule />);

    expect(screen.getByText(/đang tải danh sách phòng/i)).toBeInTheDocument();

    const select = await screen.findByLabelText(/chọn phòng/i);
    expect(select).toBeInTheDocument();

    const options = within(select).getAllByRole('option').map((o) => o.textContent);
    expect(options).toContain('Phòng Sen');
    expect(options).toContain('Phòng Trúc');
    expect(options).toContain('Phòng Mai');
    expect(screen.getByText(/chọn phòng.*xem lịch/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/rooms');
  });

  it('shows active bookings and excludes cancelled bookings for the selected room', async () => {
    const user = userEvent.setup();
    globalThis.fetch = createFetchMock();

    render(<RoomSchedule />);
    const select = await screen.findByLabelText(/chọn phòng/i);
    await user.selectOptions(select, '1');

    expect(await screen.findByText('Họp nhóm tuần')).toBeInTheDocument();
    expect(screen.getByText('Họp giao ban trưa')).toBeInTheDocument();
    expect(screen.getByText('Họp tổng kết chiều')).toBeInTheDocument();

    expect(screen.queryByText('Lịch đã hủy (camelCase)')).not.toBeInTheDocument();
    expect(screen.queryByText('Lịch đã hủy (snake_case)')).not.toBeInTheDocument();
    expect(screen.queryByText('Phỏng vấn ứng viên')).not.toBeInTheDocument();
  });

  it('sorts bookings by date ascending, then startTime ascending', async () => {
    const user = userEvent.setup();
    globalThis.fetch = createFetchMock();

    render(<RoomSchedule />);
    const select = await screen.findByLabelText(/chọn phòng/i);
    await user.selectOptions(select, '1');

    await screen.findByText('Họp nhóm tuần');
    const titles = screen.getAllByRole('heading', {level: 2}).map((el) => el.textContent);

    expect(titles).toEqual([
      'Họp nhóm tuần',       // 2026-12-14 09:00
      'Họp giao ban trưa',   // 2026-12-14 13:30
      'Họp tổng kết chiều',  // 2026-12-16 15:00
    ]);
  });

  it('formats date and time identically to MyBookings (Vietnamese weekday, DD/MM · HH:MM–HH:MM)', async () => {
    const user = userEvent.setup();
    globalThis.fetch = createFetchMock();

    const {container} = render(<RoomSchedule />);
    const select = await screen.findByLabelText(/chọn phòng/i);
    await user.selectOptions(select, '1');

    expect(await screen.findByText('Thứ Hai, 14/12 · 09:00–10:00')).toBeInTheDocument();
    expect(screen.getByText('Thứ Hai, 14/12 · 13:30–14:30')).toBeInTheDocument();
    expect(screen.getByText('Thứ Tư, 16/12 · 15:00–16:30')).toBeInTheDocument();

    expect(container.querySelector('.booking-list')).toBeInTheDocument();
    expect(container.querySelectorAll('.booking-card')).toHaveLength(3);
    expect(container.querySelectorAll('.booking-time')).toHaveLength(3);

    // Also verify Sunday formatting ("Chủ Nhật")
    await user.selectOptions(select, '2');
    expect(await screen.findByText('Chủ Nhật, 20/12 · 14:30–16:00')).toBeInTheDocument();
  });

  it('switches displayed schedule immediately when selecting another room', async () => {
    const user = userEvent.setup();
    globalThis.fetch = createFetchMock();

    render(<RoomSchedule />);
    const select = await screen.findByLabelText(/chọn phòng/i);

    await user.selectOptions(select, '1');
    expect(await screen.findByText('Họp nhóm tuần')).toBeInTheDocument();
    expect(screen.queryByText('Phỏng vấn ứng viên')).not.toBeInTheDocument();

    await user.selectOptions(select, '2');
    expect(await screen.findByText('Phỏng vấn ứng viên')).toBeInTheDocument();
    expect(screen.queryByText('Họp nhóm tuần')).not.toBeInTheDocument();
  });

  it('displays an appropriate empty message without action buttons when a room has no active bookings', async () => {
    const user = userEvent.setup();
    globalThis.fetch = createFetchMock();

    const {container} = render(<RoomSchedule />);
    const select = await screen.findByLabelText(/chọn phòng/i);

    // Room 3 only has a cancelled booking -> 0 active bookings
    await user.selectOptions(select, '3');

    const emptyState = await waitFor(() => {
      const el = container.querySelector('.empty-state');
      expect(el).toBeInTheDocument();
      expect(el.textContent).toMatch(/chưa có lịch đặt/i);
      return el;
    });

    expect(within(emptyState).queryAllByRole('button')).toHaveLength(0);
    expect(screen.queryByText('Demo bị hủy')).not.toBeInTheDocument();
  });

  it('is strictly read-only with no edit, cancel, create, or write API actions', async () => {
    const user = userEvent.setup();
    const fetchMock = createFetchMock();
    globalThis.fetch = fetchMock;

    const {container} = render(<RoomSchedule />);
    const select = await screen.findByLabelText(/chọn phòng/i);
    await user.selectOptions(select, '1');

    await screen.findByText('Họp nhóm tuần');

    // No edit/cancel/submit buttons anywhere inside RoomSchedule
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.queryByText(/đổi giờ/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/hủy lịch/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/đặt phòng/i)).not.toBeInTheDocument();
    expect(container.querySelector('form')).toBeNull();
    expect(container.querySelector('input')).toBeNull();

    // Every fetch call is read-only GET (no second arg with write method)
    for (const call of fetchMock.mock.calls) {
      const options = call[1];
      if (options && options.method) {
        expect(options.method.toUpperCase()).toBe('GET');
      }
    }
  });

  it('handles API errors safely for both rooms and bookings', async () => {
    globalThis.fetch = createFetchMock({roomsOk: false});

    const {unmount} = render(<RoomSchedule />);
    expect(await screen.findByText(/không tải được danh sách phòng/i)).toBeInTheDocument();
    unmount();

    const user = userEvent.setup();
    globalThis.fetch = createFetchMock({bookingsOk: false});
    render(<RoomSchedule />);
    const select = await screen.findByLabelText(/chọn phòng/i);
    await user.selectOptions(select, '1');

    expect(await screen.findByText(/không tải được danh sách lịch/i)).toBeInTheDocument();
  });

  it('shows empty state when GET /api/rooms returns an empty list', async () => {
    globalThis.fetch = createFetchMock({rooms: []});

    render(<RoomSchedule />);
    expect(await screen.findByText(/chưa có phòng họp nào/i)).toBeInTheDocument();
  });

  it('ignores stale booking responses when switching rooms rapidly', async () => {
    const user = userEvent.setup();
    let resolveFirstBookings;
    let bookingCallCount = 0;

    globalThis.fetch = vi.fn((url) => {
      if (url === '/api/rooms') {
        return Promise.resolve({ok: true, status: 200, json: async () => MOCK_ROOMS});
      }
      if (url === '/api/bookings') {
        bookingCallCount += 1;
        if (bookingCallCount === 1) {
          return new Promise((resolve) => {
            resolveFirstBookings = () =>
              resolve({ok: true, status: 200, json: async () => MOCK_BOOKINGS});
          });
        }
        return Promise.resolve({ok: true, status: 200, json: async () => MOCK_BOOKINGS});
      }
      throw new Error(`Unexpected fetch URL: ${url}`);
    });

    render(<RoomSchedule />);
    const select = await screen.findByLabelText(/chọn phòng/i);

    await user.selectOptions(select, '1');
    await user.selectOptions(select, '2');

    expect(await screen.findByText('Phỏng vấn ứng viên')).toBeInTheDocument();

    // Now resolve the stale first request for Room 1
    resolveFirstBookings();
    await waitFor(() => {
      expect(screen.getByText('Phỏng vấn ứng viên')).toBeInTheDocument();
      expect(screen.queryByText('Họp nhóm tuần')).not.toBeInTheDocument();
    });
  });
});
