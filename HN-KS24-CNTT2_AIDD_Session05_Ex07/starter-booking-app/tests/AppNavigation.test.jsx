import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {App} from '../src/main.jsx';

const ROOMS = [
  {id: 1, name: 'Phòng Sen', capacity: 6},
  {id: 2, name: 'Phòng Trúc', capacity: 10},
  {id: 3, name: 'Phòng Mai', capacity: 20},
];

const ALL_BOOKINGS = [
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
    roomId: 2,
    roomName: 'Phòng Trúc',
    owner: 'Hà',
    title: 'Phỏng vấn',
    date: '2026-12-14',
    startTime: '13:30',
    endTime: '14:30',
  },
  {
    id: 3,
    roomId: 3,
    roomName: 'Phòng Mai',
    owner: 'Nam',
    title: 'Demo cho khách',
    date: '2026-12-15',
    startTime: '14:00',
    endTime: '15:30',
  },
];

function mockAppFetch() {
  return vi.fn(async (url, options) => {
    if (url === '/api/rooms') {
      return {ok: true, status: 200, json: async () => ROOMS};
    }
    if (url === '/api/bookings?owner=Nam') {
      return {
        ok: true,
        status: 200,
        json: async () => ALL_BOOKINGS.filter((b) => b.owner === 'Nam'),
      };
    }
    if (url === '/api/bookings' && (!options || !options.method || options.method === 'GET')) {
      return {ok: true, status: 200, json: async () => ALL_BOOKINGS};
    }
    if (url === '/api/bookings' && options?.method === 'POST') {
      return {ok: true, status: 201, json: async () => ({ok: true})};
    }
    throw new Error(`Unexpected fetch: ${url}`);
  });
}

describe('App navigation and regression across all 4 screens', () => {
  beforeEach(() => {
    globalThis.fetch = mockAppFetch();
  });

  it('navigates to Lịch theo phòng and keeps all 3 legacy screens functional', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Existing screen: Phòng họp
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Phòng họp');
    expect(await screen.findByText('Phòng Sen')).toBeInTheDocument();
    expect(screen.getByText('Phòng Trúc')).toBeInTheDocument();
    expect(screen.getByText('Phòng Mai')).toBeInTheDocument();

    // 2. New screen: Lịch theo phòng
    const scheduleNav = screen.getByRole('button', {name: 'Lịch theo phòng'});
    await user.click(scheduleNav);
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Lịch theo phòng');
    expect(scheduleNav).toHaveClass('active');

    const select = await screen.findByLabelText(/chọn phòng/i);
    await user.selectOptions(select, '2');
    expect(await screen.findByText('Phỏng vấn')).toBeInTheDocument();
    expect(screen.getByText('Thứ Hai, 14/12 · 13:30–14:30')).toBeInTheDocument();
    expect(screen.queryByRole('button', {name: /đổi giờ|hủy lịch/i})).not.toBeInTheDocument();

    // 3. Existing screen: Lịch của tôi (still has edit/cancel controls)
    await user.click(screen.getByRole('button', {name: 'Lịch của tôi'}));
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Lịch của tôi');
    expect(await screen.findByText('Họp nhóm tuần')).toBeInTheDocument();
    expect(screen.getByText('Thứ Hai, 14/12 · 09:00–10:00')).toBeInTheDocument();
    expect(screen.getAllByRole('button', {name: 'Đổi giờ'}).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', {name: 'Hủy lịch'}).length).toBeGreaterThan(0);

    // 4. Existing screen: Rooms -> "Đặt phòng này" -> Đặt phòng họp with preselected room
    await user.click(screen.getByRole('button', {name: 'Phòng họp'}));
    await screen.findByText('Phòng Trúc');
    const bookButtons = screen.getAllByRole('button', {name: 'Đặt phòng này'});
    await user.click(bookButtons[1]); // Phòng Trúc (id=2)

    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Đặt phòng họp');
    const roomDropdown = await screen.findByLabelText(/phòng/i);
    expect(roomDropdown).toHaveValue('2');
  });
});
