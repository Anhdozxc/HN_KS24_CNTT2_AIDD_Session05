import {act, render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, it, vi} from 'vitest';
import BookingForm from '../src/BookingForm.jsx';

const API_ROOMS = [
  {id: 1, name: 'Phòng Sen', capacity: 6},
  {id: 2, name: 'Phòng Trúc', capacity: 10},
  {id: 3, name: 'Phòng Mai', capacity: 20},
];

const API_BOOKINGS = [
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
];

function createApiFetchMock({rooms = API_ROOMS, bookings = API_BOOKINGS, onPostBooking} = {}) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const method = init?.method || 'GET';

    if (url === '/api/rooms' && method === 'GET') {
      return {ok: true, status: 200, json: async () => rooms};
    }
    if (url.startsWith('/api/bookings') && method === 'GET') {
      return {ok: true, status: 200, json: async () => bookings};
    }
    if (url === '/api/bookings' && method === 'POST') {
      const payload = JSON.parse(init.body);
      if (onPostBooking) onPostBooking(payload);
      return {ok: true, status: 201, json: async () => ({ok: true})};
    }
    return {ok: false, status: 404, json: async () => ({error: 'Không tìm thấy'})};
  });
}

afterEach(() => {
  document.body.innerHTML = '';
});

async function mountApp() {
  document.body.innerHTML = '<div id="root"></div>';
  vi.resetModules();
  await act(async () => {
    await import('../src/main.jsx');
  });
}

describe('App end-to-end room selection & booking flow', () => {
  it('does not include out-of-scope mockup user profile in the header', async () => {
    createApiFetchMock();
    await mountApp();

    await screen.findByText('Phòng Sen');

    expect(screen.queryByText(/Nguyễn Minh Anh/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Quản lý vận hành/i)).not.toBeInTheDocument();
    expect(screen.queryByAltText(/Ảnh đại diện/i)).not.toBeInTheDocument();
  });

  it('pre-selects the clicked room in BookingForm when booking from two different rooms', async () => {
    const postedPayloads = [];
    createApiFetchMock({
      onPostBooking: (payload) => postedPayloads.push(payload),
    });
    const user = userEvent.setup();

    await mountApp();

    // 1. Click "Đặt phòng này" on Phòng Trúc (id = 2)
    const trucCard = (await screen.findByText('Phòng Trúc')).closest('article');
    await user.click(within(trucCard).getByRole('button', {name: 'Đặt phòng này'}));

    const select1 = await screen.findByRole('combobox', {name: /Phòng/i});
    await within(select1).findByRole('option', {name: 'Phòng Trúc'});
    expect(select1).toHaveValue('2');

    // Verify options match API rooms exclusively
    const options = within(select1)
      .getAllByRole('option')
      .map((opt) => ({value: opt.value, label: opt.textContent}));
    expect(options).toEqual([
      {value: '1', label: 'Phòng Sen'},
      {value: '2', label: 'Phòng Trúc'},
      {value: '3', label: 'Phòng Mai'},
    ]);

    // 2. Go back to "Phòng họp" and click "Đặt phòng này" on Phòng Mai (id = 3)
    await user.click(screen.getByRole('button', {name: 'Phòng họp'}));
    const maiCard = (await screen.findByText('Phòng Mai')).closest('article');
    await user.click(within(maiCard).getByRole('button', {name: 'Đặt phòng này'}));

    const select2 = await screen.findByRole('combobox', {name: /Phòng/i});
    await within(select2).findByRole('option', {name: 'Phòng Mai'});
    expect(select2).toHaveValue('3');

    // Submit booking to verify selected roomId is sent to POST /api/bookings
    const form = select2.closest('form');
    await user.type(within(form).getByLabelText(/Nội dung/i), 'Review thiết kế');
    await user.click(within(form).getByRole('button', {name: 'Đặt phòng'}));

    expect(await screen.findByText('Đã đặt phòng')).toBeInTheDocument();
    expect(postedPayloads).toHaveLength(1);
    expect(postedPayloads[0].roomId).toBe('3');
    expect(postedPayloads[0].title).toBe('Review thiết kế');
  });

  it('keeps regression navigation to "Lịch của tôi" working cleanly', async () => {
    createApiFetchMock();
    const user = userEvent.setup();

    await mountApp();
    await screen.findByText('Phòng Sen');

    await user.click(screen.getByRole('button', {name: 'Lịch của tôi'}));

    expect(await screen.findByText('Họp nhóm tuần')).toBeInTheDocument();
  });
});

describe('BookingForm resilience with API states', () => {
  it('handles /api/rooms failure gracefully without crashing', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({error: 'Internal error'}),
    });

    render(<BookingForm initialRoomId={2} />);

    expect(await screen.findByText(/Không tải được danh sách phòng/i)).toBeInTheDocument();
  });

  it('handles empty room list gracefully without showing invalid options', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    });

    render(<BookingForm initialRoomId={2} />);

    expect(await screen.findByText(/Chưa có phòng họp nào/i)).toBeInTheDocument();
  });

  it('falls back to the first available API room when initialRoomId is not in the API list', async () => {
    const posted = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
      if (url === '/api/rooms') {
        return {
          ok: true,
          status: 200,
          json: async () => [
            {id: 10, name: 'Phòng Hoa', capacity: 8},
            {id: 20, name: 'Phòng Lá', capacity: 12},
          ],
        };
      }
      if (url === '/api/bookings' && init?.method === 'POST') {
        posted.push(JSON.parse(init.body));
        return {ok: true, status: 201, json: async () => ({ok: true})};
      }
      return {ok: false, status: 404, json: async () => ({error: 'Not found'})};
    });
    const user = userEvent.setup();

    render(<BookingForm initialRoomId={null} />);

    const select = await screen.findByRole('combobox', {name: /Phòng/i});
    await within(select).findByRole('option', {name: 'Phòng Hoa'});
    expect(select).toHaveValue('10');

    await user.type(screen.getByLabelText(/Nội dung/i), 'Kiểm tra fallback');
    await user.click(screen.getByRole('button', {name: 'Đặt phòng'}));

    expect(await screen.findByText('Đã đặt phòng')).toBeInTheDocument();
    expect(posted[0].roomId).toBe('10');
  });
});
