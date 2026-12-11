import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, it, vi} from 'vitest';
import MyBookings from '../src/MyBookings.jsx';

const SAMPLE_BOOKINGS = [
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
  {
    id: 3,
    roomId: 2,
    roomName: 'Phòng Trúc',
    owner: 'Nam',
    title: 'Ôn tập sprint cuối năm',
    date: '2026-12-16',
    startTime: '10:30',
    endTime: '11:30',
  },
];

function mockFetchBookings(data = SAMPLE_BOOKINGS, extraHandlers = {}) {
  const fetchMock = vi.fn(async (url, options = {}) => {
    const key = `${options.method || 'GET'} ${url}`;
    if (extraHandlers[key]) {
      return extraHandlers[key](url, options);
    }
    if (url === '/api/bookings?owner=Nam' && (!options.method || options.method === 'GET')) {
      return {
        ok: true,
        json: async () => data,
      };
    }
    return {
      ok: false,
      json: async () => ({error: 'Not mocked'}),
    };
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('MyBookings — Việc 1: Tìm kiếm theo nội dung', () => {
  it('hiển thị ô tìm kiếm theo nội dung và toàn bộ danh sách lịch ban đầu', async () => {
    mockFetchBookings();
    render(<MyBookings onBookRoom={vi.fn()} />);

    const searchInput = await screen.findByLabelText(/tìm theo nội dung/i);
    expect(searchInput).toBeInTheDocument();
    expect(searchInput).toHaveValue('');

    expect(screen.getByText('Họp nhóm tuần')).toBeInTheDocument();
    expect(screen.getByText('Demo cho khách')).toBeInTheDocument();
    expect(screen.getByText('Ôn tập sprint cuối năm')).toBeInTheDocument();
  });

  it('lọc ngay khi gõ theo trường nội dung (title) mà không cần bấm nút', async () => {
    mockFetchBookings();
    const user = userEvent.setup();
    render(<MyBookings onBookRoom={vi.fn()} />);

    const searchInput = await screen.findByLabelText(/tìm theo nội dung/i);
    await user.type(searchInput, 'Demo');

    expect(screen.getByText('Demo cho khách')).toBeInTheDocument();
    expect(screen.queryByText('Họp nhóm tuần')).not.toBeInTheDocument();
    expect(screen.queryByText('Ôn tập sprint cuối năm')).not.toBeInTheDocument();
  });

  it('tìm kiếm không phân biệt chữ hoa chữ thường (kể cả tiếng Việt có dấu)', async () => {
    mockFetchBookings();
    const user = userEvent.setup();
    render(<MyBookings onBookRoom={vi.fn()} />);

    const searchInput = await screen.findByLabelText(/tìm theo nội dung/i);

    await user.type(searchInput, 'họp nhóm');
    expect(screen.getByText('Họp nhóm tuần')).toBeInTheDocument();
    expect(screen.queryByText('Demo cho khách')).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'ÔN TẬP');
    expect(screen.getByText('Ôn tập sprint cuối năm')).toBeInTheDocument();
    expect(screen.queryByText('Họp nhóm tuần')).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'DEMO CHO KHÁCH');
    expect(screen.getByText('Demo cho khách')).toBeInTheDocument();
  });

  it("hiện đúng thông báo 'Không tìm thấy lịch phù hợp' khi không có lịch nào khớp (yêu cầu chị Linh)", async () => {
    mockFetchBookings();
    const user = userEvent.setup();
    render(<MyBookings onBookRoom={vi.fn()} />);

    const searchInput = await screen.findByLabelText(/tìm theo nội dung/i);
    await user.type(searchInput, 'Phỏng vấn ứng viên');

    expect(screen.getByText('Không tìm thấy lịch phù hợp')).toBeInTheDocument();
    expect(screen.queryByText('Bạn chưa có lịch đặt phòng nào.')).not.toBeInTheDocument();
    expect(screen.queryByText('Họp nhóm tuần')).not.toBeInTheDocument();
    expect(screen.queryByText('Demo cho khách')).not.toBeInTheDocument();
  });

  it('chỉ tìm theo nội dung (title), không lọc nhầm theo tên phòng', async () => {
    mockFetchBookings();
    const user = userEvent.setup();
    render(<MyBookings onBookRoom={vi.fn()} />);

    const searchInput = await screen.findByLabelText(/tìm theo nội dung/i);
    await user.type(searchInput, 'Phòng Sen');

    expect(screen.getByText('Không tìm thấy lịch phù hợp')).toBeInTheDocument();
    expect(screen.queryByText('Họp nhóm tuần')).not.toBeInTheDocument();
  });

  it('xóa từ khóa tìm kiếm sẽ khôi phục lại toàn bộ danh sách lịch của Nam', async () => {
    mockFetchBookings();
    const user = userEvent.setup();
    render(<MyBookings onBookRoom={vi.fn()} />);

    const searchInput = await screen.findByLabelText(/tìm theo nội dung/i);
    await user.type(searchInput, 'không khớp');
    expect(screen.getByText('Không tìm thấy lịch phù hợp')).toBeInTheDocument();

    await user.clear(searchInput);
    expect(screen.queryByText('Không tìm thấy lịch phù hợp')).not.toBeInTheDocument();
    expect(screen.getByText('Họp nhóm tuần')).toBeInTheDocument();
    expect(screen.getByText('Demo cho khách')).toBeInTheDocument();
    expect(screen.getByText('Ôn tập sprint cuối năm')).toBeInTheDocument();
  });

  it('giữ nguyên trạng thái rỗng ban đầu khi Nam chưa có lịch đặt phòng nào', async () => {
    const onBookRoom = vi.fn();
    mockFetchBookings([]);
    render(<MyBookings onBookRoom={onBookRoom} />);

    expect(await screen.findByText('Bạn chưa có lịch đặt phòng nào.')).toBeInTheDocument();
    expect(screen.queryByText('Không tìm thấy lịch phù hợp')).not.toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Đặt phòng'})).toBeInTheDocument();
  });

  it('vẫn hủy lịch và đổi giờ bình thường khi đang lọc theo nội dung', async () => {
    const rescheduled = {
      ...SAMPLE_BOOKINGS[0],
      id: 10,
      startTime: '11:00',
      endTime: '12:00',
    };
    mockFetchBookings(SAMPLE_BOOKINGS, {
      'PATCH /api/bookings/2/cancel': async () => ({
        ok: true,
        json: async () => ({ok: true}),
      }),
      'PATCH /api/bookings/1/reschedule': async () => ({
        ok: true,
        json: async () => ({ok: true, booking: rescheduled}),
      }),
    });

    const user = userEvent.setup();
    render(<MyBookings onBookRoom={vi.fn()} />);

    const searchInput = await screen.findByLabelText(/tìm theo nội dung/i);

    // 1. Lọc "demo" rồi hủy lịch khớp duy nhất -> hiện 'Không tìm thấy lịch phù hợp'
    await user.type(searchInput, 'demo');
    const demoCard = screen.getByText('Demo cho khách').closest('article');
    await user.click(within(demoCard).getByRole('button', {name: 'Hủy lịch'}));
    await user.click(within(demoCard).getByRole('button', {name: 'Chắc chắn hủy'}));

    expect(await screen.findByText('Không tìm thấy lịch phù hợp')).toBeInTheDocument();

    // 2. Đổi từ khóa sang "họp" -> vẫn thấy và đổi giờ được
    await user.clear(searchInput);
    await user.type(searchInput, 'họp');
    const hopCard = screen.getByText('Họp nhóm tuần').closest('article');
    await user.click(within(hopCard).getByRole('button', {name: 'Đổi giờ'}));

    const fromInput = within(hopCard).getByLabelText('Từ');
    const toInput = within(hopCard).getByLabelText('Đến');
    await user.clear(fromInput);
    await user.type(fromInput, '11:00');
    await user.clear(toInput);
    await user.type(toInput, '12:00');
    await user.click(within(hopCard).getByRole('button', {name: 'Lưu giờ'}));

    expect(await screen.findByText(/11:00–12:00/)).toBeInTheDocument();
  });
});
