import {useEffect, useState} from 'react';

const empty = {roomId: '', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId}) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({...empty, roomId: initialRoomId != null ? String(initialRoomId) : ''});
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (initialRoomId != null) {
      setForm((prev) => ({...prev, roomId: String(initialRoomId)}));
    }
  }, [initialRoomId]);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Dữ liệu danh sách phòng không hợp lệ');
        if (!active) return;
        setRooms(data);
        setForm((prev) => {
          if (data.length === 0) return {...prev, roomId: ''};
          const preferred = initialRoomId != null ? String(initialRoomId) : prev.roomId;
          const valid = data.some((room) => String(room.id) === preferred);
          return {...prev, roomId: valid ? preferred : String(data[0].id)};
        });
        setLoading(false);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Không tải được danh sách phòng');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [initialRoomId]);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json().catch(() => ({}));
      setMessage(response.ok ? 'Đã đặt phòng' : result.error || 'Không thể đặt phòng');
    } catch {
      setMessage('Không thể kết nối máy chủ');
    }
  };

  if (loading) {
    return <p className="status-text">Đang tải danh sách phòng...</p>;
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (rooms.length === 0) {
    return (
      <div className="empty-state">
        <p>Chưa có phòng họp nào.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input {...field('title')} /></label>
      <label>Ngày <input type="date" {...field('date')} /></label>
      <label>Từ <input type="time" {...field('startTime')} /></label>
      <label>Đến <input type="time" {...field('endTime')} /></label>
      <button>Đặt phòng</button>
      <p>{message}</p>
    </form>
  );
}
