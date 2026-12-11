import {useEffect, useState} from 'react';

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = WEEKDAYS[date.getDay()];
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return `${weekday}, ${dd}/${mm}`;
}

function isActiveBooking(booking) {
  return !booking.cancelledAt && !booking.cancelled_at;
}

function compareBookings(a, b) {
  return (
    a.date.localeCompare(b.date) ||
    a.startTime.localeCompare(b.startTime) ||
    a.endTime.localeCompare(b.endTime)
  );
}

export default function RoomSchedule() {
  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [roomsError, setRoomsError] = useState('');

  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingsError, setBookingsError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Không tải được danh sách phòng');
        if (active) {
          setRooms(data);
          setLoadingRooms(false);
        }
      })
      .catch((err) => {
        if (active) {
          setRoomsError(err.message);
          setLoadingRooms(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedRoomId) {
      setBookings([]);
      setBookingsError('');
      setLoadingBookings(false);
      return undefined;
    }

    let active = true;
    setLoadingBookings(true);
    setBookingsError('');

    fetch('/api/bookings')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách lịch');
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Không tải được danh sách lịch');
        if (active) {
          const roomIdNum = Number(selectedRoomId);
          const filtered = data
            .filter((item) => Number(item.roomId) === roomIdNum && isActiveBooking(item))
            .sort(compareBookings);
          setBookings(filtered);
          setLoadingBookings(false);
        }
      })
      .catch((err) => {
        if (active) {
          setBookings([]);
          setBookingsError(err.message);
          setLoadingBookings(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedRoomId]);

  if (loadingRooms) {
    return <p className="status-text">Đang tải danh sách phòng...</p>;
  }

  if (roomsError) {
    return <p className="error-text">{roomsError}</p>;
  }

  if (rooms.length === 0) {
    return (
      <div className="empty-state">
        <p>Chưa có phòng họp nào.</p>
      </div>
    );
  }

  const selectedRoom = rooms.find((room) => String(room.id) === selectedRoomId);

  return (
    <section className="room-schedule" aria-label="Lịch theo phòng">
      <div className="schedule-selector">
        <label htmlFor="room-schedule-select">
          Chọn phòng
          <select
            id="room-schedule-select"
            value={selectedRoomId}
            onChange={(event) => setSelectedRoomId(event.target.value)}
          >
            <option value="">-- Chọn phòng --</option>
            {rooms.map((room) => (
              <option key={room.id} value={String(room.id)}>
                {room.name}
              </option>
            ))}
          </select>
        </label>
        {selectedRoom && (
          <p className="schedule-room-meta">
            {selectedRoom.name} · Sức chứa: {selectedRoom.capacity} người · Chế độ chỉ xem
          </p>
        )}
      </div>

      {!selectedRoomId ? (
        <div className="empty-state">
          <p>Vui lòng chọn phòng để xem lịch đặt.</p>
        </div>
      ) : loadingBookings ? (
        <p className="status-text">Đang tải lịch đặt phòng...</p>
      ) : bookingsError ? (
        <p className="error-text">{bookingsError}</p>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <p>Phòng này hiện chưa có lịch đặt nào.</p>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <article key={booking.id} className="booking-card">
              <div className="booking-card-main">
                <div className="booking-info">
                  <h2 className="booking-title">{booking.title}</h2>
                  <p className="booking-room">Người đặt: {booking.owner}</p>
                  <p className="booking-time">
                    {formatDate(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
