import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import Rooms from '../src/Rooms.jsx';

const API_ROOMS = [
  {id: 1, name: 'Phòng Sen', capacity: 6},
  {id: 2, name: 'Phòng Trúc', capacity: 10},
  {id: 3, name: 'Phòng Mai', capacity: 20},
];

const MOCKUP_ROOM_NAMES = [
  'Phòng Họp Sao Mai',
  'Phòng Hội Thảo Titan',
  'Phòng Sáng Tạo',
  'Phòng Điều Hành',
  'Phòng Họp Nhanh',
  'Phòng Tập Huấn',
];

function mockFetchJson(data, {ok = true, status = 200} = {}) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok,
    status,
    json: async () => data,
  });
}

describe('Rooms screen (API-driven, scoped to room list & book action)', () => {
  it('fetches rooms from GET /api/rooms and displays real API data instead of mockup data', async () => {
    const fetchSpy = mockFetchJson(API_ROOMS);

    render(<Rooms onBookRoom={vi.fn()} />);

    expect(await screen.findByText('Phòng Sen')).toBeInTheDocument();
    expect(screen.getByText('Phòng Trúc')).toBeInTheDocument();
    expect(screen.getByText('Phòng Mai')).toBeInTheDocument();
    expect(screen.getByText('Sức chứa: 6 người')).toBeInTheDocument();
    expect(screen.getByText('Sức chứa: 10 người')).toBeInTheDocument();
    expect(screen.getByText('Sức chứa: 20 người')).toBeInTheDocument();

    expect(fetchSpy).toHaveBeenCalledWith('/api/rooms');

    for (const fakeName of MOCKUP_ROOM_NAMES) {
      expect(screen.queryByText(fakeName)).not.toBeInTheDocument();
    }
    expect(screen.queryByText(/lịch hôm nay/i)).not.toBeInTheDocument();
    expect(screen.queryAllByRole('img')).toHaveLength(0);
  });

  it('dynamically renders multiple rooms returned by the API (not hardcoded)', async () => {
    const dynamicRooms = [
      {id: 11, name: 'Phòng Đào', capacity: 4},
      {id: 12, name: 'Phòng Lan', capacity: 8},
      {id: 13, name: 'Phòng Cúc', capacity: 12},
      {id: 14, name: 'Phòng Tùng', capacity: 16},
      {id: 15, name: 'Phòng Bách', capacity: 24},
    ];
    mockFetchJson(dynamicRooms);

    render(<Rooms onBookRoom={vi.fn()} />);

    for (const room of dynamicRooms) {
      expect(await screen.findByText(room.name)).toBeInTheDocument();
      expect(screen.getByText(`Sức chứa: ${room.capacity} người`)).toBeInTheDocument();
    }
    expect(screen.getAllByRole('button', {name: 'Đặt phòng này'})).toHaveLength(5);
  });

  it('passes the exact room ID when clicking the book button on each room card', async () => {
    mockFetchJson(API_ROOMS);
    const onBookRoom = vi.fn();
    const user = userEvent.setup();

    render(<Rooms onBookRoom={onBookRoom} />);

    const trucHeading = await screen.findByText('Phòng Trúc');
    const trucCard = trucHeading.closest('article');
    await user.click(within(trucCard).getByRole('button', {name: 'Đặt phòng này'}));

    const maiHeading = screen.getByText('Phòng Mai');
    const maiCard = maiHeading.closest('article');
    await user.click(within(maiCard).getByRole('button', {name: 'Đặt phòng này'}));

    expect(onBookRoom).toHaveBeenNthCalledWith(1, 2);
    expect(onBookRoom).toHaveBeenNthCalledWith(2, 3);
  });

  it('shows a loading message while GET /api/rooms is pending', () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}));

    render(<Rooms onBookRoom={vi.fn()} />);

    expect(screen.getByText(/Đang tải danh sách phòng/i)).toBeInTheDocument();
  });

  it('renders an error state gracefully when GET /api/rooms returns an HTTP error', async () => {
    mockFetchJson({error: 'Server error'}, {ok: false, status: 500});

    render(<Rooms onBookRoom={vi.fn()} />);

    expect(await screen.findByText(/Không tải được danh sách phòng/i)).toBeInTheDocument();
    expect(screen.queryAllByRole('button', {name: 'Đặt phòng này'})).toHaveLength(0);
  });

  it('renders an error state gracefully when GET /api/rooms rejects with a network error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network down'));

    render(<Rooms onBookRoom={vi.fn()} />);

    expect(await screen.findByText(/Network down|Không tải được danh sách phòng/i)).toBeInTheDocument();
    expect(screen.queryAllByRole('button', {name: 'Đặt phòng này'})).toHaveLength(0);
  });

  it('renders an empty state gracefully when GET /api/rooms returns an empty array', async () => {
    mockFetchJson([]);

    render(<Rooms onBookRoom={vi.fn()} />);

    expect(await screen.findByText(/Chưa có phòng họp nào/i)).toBeInTheDocument();
    expect(screen.queryAllByRole('button', {name: 'Đặt phòng này'})).toHaveLength(0);
  });
});
