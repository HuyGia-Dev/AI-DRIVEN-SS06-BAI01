import {useEffect, useState} from 'react';
import {formatDate, formatTimeRange} from './utils/format.js';

export default function RoomsView({onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState('2026-12-14');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Không thể tải danh sách phòng');
        return data;
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Không thể tải danh sách phòng');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate]);

  return (
    <section>
      <h1 className="page-title">Phòng họp</h1>

      <div className="toolbar">
        <label className="date-pill">
          <span>Ngày: {formatDate(selectedDate)}</span>
          <input
            type="date"
            aria-label="Chọn ngày xem phòng"
            className="date-overlay-input"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
            onClick={(event) => {
              try {
                event.currentTarget.showPicker?.();
              } catch {
                // Trình duyệt không hỗ trợ showPicker
              }
            }}
          />
        </label>
      </div>

      {error && <p className="feedback feedback-error">{error}</p>}
      {loading && <p className="status-text">Đang tải danh sách phòng...</p>}

      {!loading && !error && rooms.length === 0 && (
        <div className="card">
          <p className="card-meta">Chưa có phòng họp nào.</p>
        </div>
      )}

      {!loading && !error && rooms.length > 0 && (
        <div className="cards-grid">
          {rooms.map((room) => (
            <article key={room.id} className="card room-card">
              <h2 className="card-title">{room.name}</h2>
              <p className="card-meta">Sức chứa: {room.capacity} người</p>

              {room.bookings && room.bookings.length > 0 ? (
                <ul className="slot-list">
                  {room.bookings.map((booking) => (
                    <li key={booking.id} className="card-meta">
                      {formatTimeRange(booking.startTime, booking.endTime)} đã đặt
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="card-meta">Còn trống cả ngày</p>
              )}

              <div className="card-footer">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onBookRoom(String(room.id), selectedDate)}
                >
                  Đặt phòng này
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
